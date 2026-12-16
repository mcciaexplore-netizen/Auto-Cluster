import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, degrees, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from 'pdf-lib'
import type { Booking } from './bookings'
import { qrMatrix } from './qr-matrix'
import { verificationUrl } from './booking-verification'
import { buildDocument, documentStatus, type Box, type BoxLine, type DocumentContent } from './booking-pdf-content'
import {
  ACDRI_LOGO_PNG_B64,
  PDF_FONT_BOLD_B64,
  PDF_FONT_REGULAR_B64,
  PDF_FONT_RUPEE_B64,
} from './pdf-assets'

export { documentStatus }

/**
 * The ACDRI Hall Booking document: one A4 portrait page built from the stored
 * booking, following the approved design (plain black page, thin black boxes
 * with bold titles, one status colour). Content comes from
 * booking-pdf-content.ts; this file only draws it. Everything is measured
 * first, and content that cannot fit one page is an error, never a silent
 * overflow.
 */

const PX = 0.75 // the design is drawn in CSS pixels; the page is in points
const PAGE_WIDTH = 595.28 // A4
const PAGE_HEIGHT = 841.89
const PAD_X = 40 * PX
const PAD_Y = 28 * PX
const CONTENT_WIDTH = PAGE_WIDTH - 2 * PAD_X
const FLOW_GAP = 8 * PX

const BODY = 12.5 * PX
const SMALL = 11.5 * PX
const NAME_SIZE = 14 * PX
const HEADING_SIZE = 20 * PX
const AMOUNT_SIZE = 13 * PX
const VISITOR_SIZE = 12 * PX
const LINE_RATIO = 1.35

const BOX_BORDER = 1 * PX
const BOX_PAD_X = 9 * PX
const BOX_PAD_BOTTOM = 5 * PX
const STRIP_PAD_Y = 3 * PX
/** Gap below the title strip: its 2px margin plus the 3px gap between a box's children. */
const AFTER_STRIP = 5 * PX
const LINE_GAP = 3 * PX
const RULE_SPACE = 4 * PX
const GRID_GAP = 1 * PX

const LOGO_HEIGHT = 52 * PX
const LOGO_MAX_WIDTH = 100 * PX
const HEADER_SIDE = 110 * PX + 10 * PX
/** Fits inside the header's text height, so the QR adds nothing to the page's height. */
const QR_SIZE = 58
const WATERMARK_SIZE = 96 * PX
const WATERMARK_MAX_WIDTH = 400

const INK = rgb(0, 0, 0)
const OVERFLOW_MESSAGE = 'Hall booking confirmation no longer fits on one A4 page.'

type Align = 'left' | 'center' | 'right'

/** A piece of the page with a known height, drawn from its top edge. */
type Item = { height: number; draw: (top: number) => void }

const lineHeight = (size: number) => size * LINE_RATIO
/** Distance from the top of a line box to its text baseline. */
const baselineOffset = (size: number) => (lineHeight(size) - 1.36 * size) / 2 + 1.07 * size

/** Control characters have no glyph, so they become spaces before drawing. */
function clean(text: string): string {
  return text.replace(/[\u0000-\u001F\u007F]/g, ' ')
}

class Pdf {
  private page!: PDFPage

  constructor(
    private doc: PDFDocument,
    private regular: PDFFont,
    private bold: PDFFont,
    private rupee: PDFFont,
  ) {}

  newPage() {
    this.page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT])
  }

  /** Width of `text`, using the rupee font for the rupee sign and the body font for everything else. */
  width(text: string, size: number, bold = false): number {
    const base = bold ? this.bold : this.regular
    return [...clean(text)].reduce((sum, ch) => sum + this.fontFor(ch, base).widthOfTextAtSize(ch, size), 0)
  }

  private fontFor(ch: string, base: PDFFont): PDFFont {
    return ch === '₹' ? this.rupee : base
  }

  /** Draws `text` with its baseline at `y`, falling back to the rupee font for the rupee sign. */
  text(value: string, x: number, y: number, size: number, opts: { bold?: boolean; color?: RGB; align?: Align } = {}) {
    const { bold = false, color = INK, align = 'left' } = opts
    const width = this.width(value, size, bold)
    let cursor = align === 'right' ? x - width : align === 'center' ? x - width / 2 : x
    const base = bold ? this.bold : this.regular
    for (const ch of clean(value)) {
      const font = this.fontFor(ch, base)
      this.page.drawText(ch, { x: cursor, y, size, font, color })
      cursor += font.widthOfTextAtSize(ch, size)
    }
  }

  /** Wraps `value` into lines; line `n` may be at most `widthOf(n)` wide. A first line that is empty means nothing fits beside a label. */
  wrap(value: string, size: number, widthOf: (line: number) => number, bold = false): string[] {
    const words = clean(value).split(/\s+/).filter(Boolean)
    const lines: string[] = []
    let current = ''
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (this.width(candidate, size, bold) <= widthOf(lines.length)) {
        current = candidate
      } else {
        lines.push(current)
        current = word
      }
    }
    lines.push(current)
    return lines
  }

  wrapFlat(value: string, size: number, maxWidth: number, bold = false): string[] {
    return this.wrap(value, size, () => maxWidth, bold)
  }

  fill(x: number, top: number, width: number, height: number, color: RGB) {
    this.page.drawRectangle({ x, y: top - height, width, height, color })
  }

  outline(x: number, top: number, width: number, height: number, thickness: number, color: RGB = INK) {
    this.page.drawRectangle({ x, y: top - height, width, height, borderColor: color, borderWidth: thickness })
  }

  line(x1: number, x2: number, y: number, thickness: number, color: RGB = INK) {
    this.page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness, color })
  }

  logo(image: PDFImage, x: number, top: number, maxWidth: number, maxHeight: number): { width: number; height: number } {
    const scale = Math.min(maxWidth / image.width, maxHeight / image.height)
    const width = image.width * scale
    const height = image.height * scale
    this.page.drawImage(image, { x, y: top - height, width, height })
    return { width, height }
  }

  /** Large faint text, centred on a point and rotated anti-clockwise by `angle` degrees. */
  watermark(value: string, centre: { x: number; y: number }, size: number, angle: number, color: RGB, opacity: number) {
    const width = this.bold.widthOfTextAtSize(value, size)
    const rad = (angle * Math.PI) / 180
    const halfX = width / 2
    const halfY = size * 0.36
    this.page.drawText(value, {
      x: centre.x - (halfX * Math.cos(rad) - halfY * Math.sin(rad)),
      y: centre.y - (halfX * Math.sin(rad) + halfY * Math.cos(rad)),
      size,
      font: this.bold,
      color,
      opacity,
      rotate: degrees(angle),
    })
  }
}

/** One line of a box, wrapped and measured. */
type LaidLine = { line: BoxLine; lines: string[]; size: number; gap: number; height: number; labelWidth: number }
type LaidBox = { box: Box; laid: LaidLine[]; height: number }

function stripHeight(): number {
  return 2 * STRIP_PAD_Y + lineHeight(BODY)
}

function layoutLine(pdf: Pdf, line: BoxLine, index: number, inner: number): LaidLine {
  const size = line.kind === 'split' && line.large ? AMOUNT_SIZE : BODY
  const gap = index === 0 || line.kind === 'split' || line.joined ? 0 : LINE_GAP
  if (line.kind === 'text') {
    const lines = pdf.wrapFlat(line.value, size, inner)
    return { line, lines, size, gap, height: lines.length * lineHeight(size), labelWidth: 0 }
  }
  if (line.kind === 'field') {
    const labelWidth = pdf.width(`${line.label} :`, size, true) + pdf.width(' ', size)
    const lines = pdf.wrap(line.value, size, (n) => (n === 0 ? inner - labelWidth : inner))
    return { line, lines, size, gap, height: lines.length * lineHeight(size), labelWidth }
  }
  const labelWidth = pdf.width(line.label, size, line.bold)
  const lines = pdf.wrapFlat(line.value, size, inner - labelWidth - 12, line.bold)
  const rule = line.ruleAbove ? RULE_SPACE + BOX_BORDER + RULE_SPACE : 0
  return { line, lines, size, gap, height: lines.length * lineHeight(size) + rule, labelWidth }
}

function layoutBox(pdf: Pdf, box: Box, width: number): LaidBox {
  const inner = width - 2 * (BOX_BORDER + BOX_PAD_X)
  const laid = box.lines.map((line, index) => layoutLine(pdf, line, index, inner))
  const content = laid.reduce((sum, item) => sum + item.gap + item.height, 0)
  return { box, laid, height: 2 * BOX_BORDER + stripHeight() + AFTER_STRIP + content + BOX_PAD_BOTTOM }
}

function drawLaidLine(pdf: Pdf, item: LaidLine, x: number, top: number, inner: number) {
  const { line, lines, size } = item
  const lh = lineHeight(size)
  if (line.kind === 'split') {
    const ruleSpace = line.ruleAbove ? RULE_SPACE + BOX_BORDER + RULE_SPACE : 0
    if (line.ruleAbove) pdf.line(x, x + inner, top - RULE_SPACE, BOX_BORDER)
    const first = top - ruleSpace - baselineOffset(size)
    pdf.text(line.label, x, first, size, { bold: line.bold })
    lines.forEach((value, n) => pdf.text(value, x + inner, first - n * lh, size, { bold: line.bold, align: 'right' }))
    return
  }
  const first = top - baselineOffset(size)
  lines.forEach((value, n) => {
    if (line.kind === 'field' && n === 0) {
      pdf.text(`${line.label} :`, x, first, size, { bold: true })
      pdf.text(value, x + item.labelWidth, first, size)
    } else {
      pdf.text(value, x, first - n * lh, size)
    }
  })
}

/** A thin black box with a bold title; stretched to `height` when it shares a row with a taller box. */
function drawBox(pdf: Pdf, laidBox: LaidBox, x: number, top: number, width: number, height: number) {
  pdf.outline(x, top, width, height, BOX_BORDER)
  const textX = x + BOX_BORDER + BOX_PAD_X
  pdf.text(laidBox.box.title, textX, top - BOX_BORDER - STRIP_PAD_Y - baselineOffset(BODY), BODY, { bold: true })

  const inner = width - 2 * (BOX_BORDER + BOX_PAD_X)
  let y = top - BOX_BORDER - stripHeight() - AFTER_STRIP
  for (const item of laidBox.laid) {
    y -= item.gap
    drawLaidLine(pdf, item, textX, y, inner)
    y -= item.height
  }
}

/** Boxes in a two-column grid; a wide box takes a whole row. Boxes in a row are as tall as the tallest. */
function gridItem(pdf: Pdf, boxes: Box[]): Item {
  const half = (CONTENT_WIDTH - GRID_GAP) / 2
  const rows: Box[][] = []
  for (const box of boxes) {
    const open = rows.at(-1)
    if (!box.wide && open && !open[0].wide && open.length < 2) open.push(box)
    else rows.push([box])
  }
  const laidRows = rows.map((row) => {
    const width = row.length === 1 ? CONTENT_WIDTH : half
    const laid = row.map((box) => layoutBox(pdf, box, width))
    return { laid, width, height: Math.max(...laid.map((item) => item.height)) }
  })
  const height = laidRows.reduce((sum, row) => sum + row.height, 0) + GRID_GAP * (laidRows.length - 1)
  return {
    height,
    draw: (top) => {
      let y = top
      for (const row of laidRows) {
        row.laid.forEach((item, i) => drawBox(pdf, item, PAD_X + i * (half + GRID_GAP), y, row.width, row.height))
        y -= row.height + GRID_GAP
      }
    },
  }
}

/** Draws the QR code as vector squares, its top-right corner at (`right`, `top`). */
function drawQr(pdf: Pdf, modules: boolean[][], right: number, top: number) {
  const cell = QR_SIZE / modules.length
  const left = right - QR_SIZE
  modules.forEach((row, r) =>
    row.forEach((dark, c) => {
      // Overlap neighbours by a hair so no seams show between squares.
      if (dark) pdf.fill(left + c * cell, top - r * cell, cell + 0.15, cell + 0.15, INK)
    }),
  )
}

/** Logo at the left, QR code at the right; institute name, address, GSTIN and the document heading centred. */
function headerItem(pdf: Pdf, logo: PDFImage, content: DocumentContent, modules: boolean[][] | null): Item {
  const centreWidth = CONTENT_WIDTH - 2 * HEADER_SIDE
  const detail = content.headerLines.flatMap((line) => pdf.wrapFlat(line, SMALL, centreWidth))
  const headingGap = 6 * PX
  const textHeight = lineHeight(NAME_SIZE) + detail.length * lineHeight(SMALL) + headingGap + lineHeight(HEADING_SIZE)
  const qrHeight = modules ? QR_SIZE : 0
  const height = Math.max(textHeight, LOGO_HEIGHT, qrHeight)
  return {
    height,
    draw: (top) => {
      pdf.logo(logo, PAD_X, top - (height - LOGO_HEIGHT) / 2, LOGO_MAX_WIDTH, LOGO_HEIGHT)
      if (modules) drawQr(pdf, modules, PAGE_WIDTH - PAD_X, top - (height - qrHeight) / 2)
      const centre = PAGE_WIDTH / 2
      let y = top - (height - textHeight) / 2
      pdf.text('AUTO CLUSTER DEVELOPMENT AND RESEARCH INSTITUTE', centre, y - baselineOffset(NAME_SIZE), NAME_SIZE, { bold: true, align: 'center' })
      y -= lineHeight(NAME_SIZE)
      for (const line of detail) {
        pdf.text(line, centre, y - baselineOffset(SMALL), SMALL, { align: 'center' })
        y -= lineHeight(SMALL)
      }
      y -= headingGap
      pdf.text(content.heading.toUpperCase(), centre, y - baselineOffset(HEADING_SIZE), HEADING_SIZE, { bold: true, align: 'center' })
    },
  }
}

const RIGHT_BLOCK_GAP = 5 * PX
const BADGE_BORDER = 2 * PX
const BADGE_PAD_X = 12 * PX
const BADGE_PAD_Y = 3 * PX

/** Reference number, status badge and the amount and deadline that matter, right-aligned. */
function statusItem(pdf: Pdf, content: DocumentContent): Item {
  const right = PAGE_WIDTH - PAD_X
  const badgeText = content.statusLabel.toUpperCase()
  const badgeWidth = pdf.width(badgeText, BODY, true) + 2 * (BADGE_PAD_X + BADGE_BORDER)
  const badgeHeight = lineHeight(BODY) + 2 * (BADGE_PAD_Y + BADGE_BORDER)
  const rows = [lineHeight(NAME_SIZE), badgeHeight, lineHeight(AMOUNT_SIZE), ...(content.deadline ? [lineHeight(AMOUNT_SIZE)] : [])]
  const height = rows.reduce((sum, h) => sum + h, 0) + RIGHT_BLOCK_GAP * (rows.length - 1)
  return {
    height,
    draw: (top) => {
      let y = top
      pdf.text(content.reference, right, y - baselineOffset(NAME_SIZE), NAME_SIZE, { bold: true, align: 'right' })
      y -= lineHeight(NAME_SIZE) + RIGHT_BLOCK_GAP

      pdf.outline(right - badgeWidth + BADGE_BORDER / 2, y - BADGE_BORDER / 2, badgeWidth - BADGE_BORDER, badgeHeight - BADGE_BORDER, BADGE_BORDER, content.color)
      pdf.text(badgeText, right - badgeWidth / 2, y - BADGE_BORDER - BADGE_PAD_Y - baselineOffset(BODY), BODY, { bold: true, color: content.color, align: 'center' })
      y -= badgeHeight + RIGHT_BLOCK_GAP

      const amountY = y - baselineOffset(AMOUNT_SIZE)
      pdf.text(content.due.value, right, amountY, AMOUNT_SIZE, { bold: true, align: 'right' })
      pdf.text(`${content.due.label}: `, right - pdf.width(content.due.value, AMOUNT_SIZE, true), amountY, AMOUNT_SIZE, { align: 'right' })
      y -= lineHeight(AMOUNT_SIZE) + RIGHT_BLOCK_GAP

      if (content.deadline) {
        const text = `${content.deadline.label}: ${content.deadline.value}`
        pdf.text(text, right, y - baselineOffset(AMOUNT_SIZE), AMOUNT_SIZE, { bold: true, align: 'right' })
      }
    },
  }
}

/** Generated date at the left, revision note in the middle, confirmation date at the right. */
function metaItem(pdf: Pdf, content: DocumentContent): Item {
  const spans = [
    `Generated on : ${content.generatedOn}`,
    content.revision,
    content.confirmedOn ? `Confirmed on : ${content.confirmedOn}` : '',
  ]
  const widths = spans.map((span) => pdf.width(span, BODY))
  const space = (CONTENT_WIDTH - widths.reduce((sum, w) => sum + w, 0)) / (spans.length - 1)
  return {
    height: lineHeight(BODY),
    draw: (top) => {
      let x = PAD_X
      spans.forEach((span, i) => {
        if (span) pdf.text(span, x, top - baselineOffset(BODY), BODY)
        x += widths[i] + space
      })
    },
  }
}

const VISITOR_PAD_Y = 6 * PX

/** The visitor information box at the foot of the page. */
function visitorItem(pdf: Pdf, content: DocumentContent): Item {
  const x0 = PAD_X + BOX_BORDER + BOX_PAD_X
  const inner = CONTENT_WIDTH - 2 * (BOX_BORDER + BOX_PAD_X)
  const label = `${content.visitor.label} :`
  const labelWidth = pdf.width(label, VISITOR_SIZE, true) + pdf.width(' ', VISITOR_SIZE)
  const lines = pdf.wrap(content.visitor.value, VISITOR_SIZE, (n) => (n === 0 ? inner - labelWidth : inner))
  const lh = lineHeight(VISITOR_SIZE)
  const height = 2 * (BOX_BORDER + VISITOR_PAD_Y) + lines.length * lh
  return {
    height,
    draw: (top) => {
      pdf.outline(PAD_X, top, CONTENT_WIDTH, height, BOX_BORDER)
      const first = top - BOX_BORDER - VISITOR_PAD_Y - baselineOffset(VISITOR_SIZE)
      pdf.text(label, x0, first, VISITOR_SIZE, { bold: true })
      lines.forEach((line, n) => pdf.text(line, n === 0 ? x0 + labelWidth : x0, first - n * lh, VISITOR_SIZE))
    },
  }
}

function footerItem(pdf: Pdf, content: DocumentContent): Item {
  return {
    height: lineHeight(SMALL),
    draw: (top) => pdf.text(content.footer, PAGE_WIDTH / 2, top - baselineOffset(SMALL), SMALL, { align: 'center' }),
  }
}

/**
 * The top items are placed from the top edge with even gaps; the visitor box and
 * footer sit at the bottom, and any spare height opens up between the two.
 * Refuses content that cannot fit.
 */
function flow(topItems: Item[], bottomItems: Item[]) {
  const all = [...topItems, ...bottomItems]
  const total = all.reduce((sum, item) => sum + item.height, 0) + FLOW_GAP * (all.length - 1)
  if (total > PAGE_HEIGHT - 2 * PAD_Y) throw new Error(OVERFLOW_MESSAGE)

  let y = PAGE_HEIGHT - PAD_Y
  for (const item of topItems) {
    item.draw(y)
    y -= item.height + FLOW_GAP
  }
  const bottomHeight = bottomItems.reduce((sum, item) => sum + item.height, 0) + FLOW_GAP * (bottomItems.length - 1)
  y = PAD_Y + bottomHeight
  for (const item of bottomItems) {
    item.draw(y)
    y -= item.height + FLOW_GAP
  }
}

export async function renderBookingPdf(booking: Booking, generatedAt: Date = new Date()): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.registerFontkit(fontkit)
  const regular = await doc.embedFont(Buffer.from(PDF_FONT_REGULAR_B64, 'base64'), { subset: true })
  const bold = await doc.embedFont(Buffer.from(PDF_FONT_BOLD_B64, 'base64'), { subset: true })
  const rupee = await doc.embedFont(Buffer.from(PDF_FONT_RUPEE_B64, 'base64'), { subset: true })
  const logo = await doc.embedPng(Buffer.from(ACDRI_LOGO_PNG_B64, 'base64'))

  const content = buildDocument(booking, documentStatus(booking.status), generatedAt)
  doc.setTitle(`ACDRI ${content.heading} ${booking.referenceCode}`)
  doc.setAuthor('Auto Cluster Development and Research Institute')
  doc.setCreationDate(generatedAt)

  const pdf = new Pdf(doc, regular, bold, rupee)
  pdf.newPage()
  // A faint status mark behind everything, sized so even "AWAITING PAYMENT" stays on the page.
  const mark = content.statusLabel.toUpperCase()
  const markSize = Math.min(WATERMARK_SIZE, (WATERMARK_MAX_WIDTH / pdf.width(mark, WATERMARK_SIZE, true)) * WATERMARK_SIZE)
  pdf.watermark(mark, { x: PAGE_WIDTH / 2, y: PAGE_HEIGHT - 564.8 * PX }, markSize, 30, content.color, 0.12)
  flow(
    [headerItem(pdf, logo, content, booking.accessToken ? qrMatrix(verificationUrl(booking.accessToken)) : null), statusItem(pdf, content), metaItem(pdf, content), gridItem(pdf, content.boxes)],
    [visitorItem(pdf, content), footerItem(pdf, content)],
  )

  return doc.save()
}
