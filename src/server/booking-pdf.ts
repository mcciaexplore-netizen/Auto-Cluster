import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from 'pdf-lib'
import type { Booking } from './bookings'
import {
  HIGHLIGHT,
  STATUS_VIEW,
  buildDocument,
  documentStatus,
  formatDay,
  type Band,
  type DocumentContent,
  type Pane,
  type Row,
  type Section,
  type SummaryItem,
} from './booking-pdf-content'
import {
  ACDRI_LOGO_PNG_B64,
  PDF_FONT_BOLD_B64,
  PDF_FONT_REGULAR_B64,
  PDF_FONT_RUPEE_B64,
} from './pdf-assets'

export { documentStatus }

/**
 * The ACDRI Hall Booking Confirmation: one A4 portrait page built from the
 * stored booking. Content comes from booking-pdf-content.ts; this file only
 * draws it. Every block is measured first, spare height is shared between the
 * blocks as even gaps, and content that cannot fit one page is an error,
 * never a silent overflow.
 */

const PAGE_WIDTH = 595.28 // A4
const PAGE_HEIGHT = 841.89
const MARGIN = 34
const CONTENT_WIDTH = PAGE_WIDTH - 2 * MARGIN
const TOP = PAGE_HEIGHT - MARGIN
/** Lowest y that content may reach; the footer lives below it. */
const CONTENT_FLOOR = 62
const MIN_GAP = 5
const MAX_GAP = 14

const HEADING_HEIGHT = 17
const BOX_PAD = 6
const BOX_PAD_BOTTOM = 3
const PANE_GUTTER = 16
const LINE_HEIGHT = 11
const CELL_PAD_Y = 4
const MIN_LINE_HEIGHT = 14
const CELL_PAD_X = 4
const COLUMN_GUTTER = 14
const BAND_GUTTER = 18
const LABEL_SHARE: Record<1 | 2 | 3, number> = { 1: 0.4, 2: 0.36, 3: 0.3 }
const BODY_SIZE = 9
const LABEL_SIZE = 8.5

const INK = rgb(0, 0, 0)
const BORDER = rgb(0.72, 0.72, 0.72)
const WHITE = rgb(1, 1, 1)
const OVERFLOW_MESSAGE = 'Hall booking confirmation no longer fits on one A4 page.'

type Align = 'left' | 'center' | 'right'

/** A piece of the page with a known height, drawn from its top edge. */
type Item = { height: number; draw: (top: number) => void }

type MeasuredCell = { row: Row; lines: string[] }
type MeasuredLine = { cells: MeasuredCell[]; height: number }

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

  /** Wraps `value` into lines that fit `maxWidth`. */
  wrap(value: string, size: number, maxWidth: number, bold = false): string[] {
    const words = clean(value).split(/\s+/).filter(Boolean)
    const lines: string[] = []
    let current = ''
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (this.width(candidate, size, bold) <= maxWidth) {
        current = candidate
      } else {
        if (current) lines.push(current)
        current = word
      }
    }
    if (current) lines.push(current)
    return lines.length ? lines : ['']
  }

  fill(x: number, top: number, width: number, height: number, color: RGB) {
    this.page.drawRectangle({ x, y: top - height, width, height, color })
  }

  border(x: number, top: number, width: number, height: number) {
    this.page.drawRectangle({ x, y: top - height, width, height, borderColor: BORDER, borderWidth: 0.6 })
  }

  line(x1: number, x2: number, y: number, thickness: number, color: RGB) {
    this.page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness, color })
  }

  dashedBox(x: number, top: number, size: number) {
    this.page.drawRectangle({
      x,
      y: top - size,
      width: size,
      height: size,
      borderColor: INK,
      borderWidth: 0.7,
      borderDashArray: [3, 2],
    })
  }

  logo(image: PDFImage, x: number, top: number, height: number): number {
    const width = (image.width / image.height) * height
    this.page.drawImage(image, { x, y: top - height, width, height })
    return width
  }
}

/** Splits a pane's rows into lines of up to `columns` cells (a wide row always gets a line of its own), and measures each. */
function measureLines(pdf: Pdf, pane: Pane, width: number): MeasuredLine[] {
  const cellWidth = (width - COLUMN_GUTTER * (pane.columns - 1)) / pane.columns
  const labelWidth = cellWidth * LABEL_SHARE[pane.columns]
  const valueWidth = (row: Row) => (row.wide ? width : cellWidth) - labelWidth - CELL_PAD_X

  const groups: Row[][] = []
  for (const row of pane.rows) {
    const open = groups.at(-1)
    const canJoin = open && !row.wide && !open[0].wide && open.length < pane.columns
    if (canJoin) open.push(row)
    else groups.push([row])
  }
  return groups.map((group) => {
    const cells = group.map((row) => ({
      row,
      lines: row.right ? [row.value] : pdf.wrap(row.value, BODY_SIZE, valueWidth(row), row.bold),
    }))
    const tallest = Math.max(...cells.map((cell) => cell.lines.length))
    return { cells, height: Math.max(MIN_LINE_HEIGHT, tallest * LINE_HEIGHT + CELL_PAD_Y) }
  })
}

function drawCell(pdf: Pdf, cell: MeasuredCell, x: number, top: number, cellWidth: number, labelWidth: number, height: number) {
  const { row, lines } = cell
  if (row.fill) pdf.fill(x, top, cellWidth, height, row.fill)
  const first = top - CELL_PAD_Y / 2 - 7.2
  pdf.text(row.label, x + CELL_PAD_X, first, LABEL_SIZE)
  lines.forEach((value, n) => {
    const y = first - n * LINE_HEIGHT
    const style = { bold: row.bold }
    if (row.right) pdf.text(value, x + cellWidth - CELL_PAD_X, y, BODY_SIZE, { ...style, align: 'right' })
    else pdf.text(value, x + labelWidth, y, BODY_SIZE, style)
  })
}

/** Label/value rows with no row lines: alignment and a light highlight do the work. */
function drawPane(pdf: Pdf, pane: Pane, lines: MeasuredLine[], x: number, top: number, width: number) {
  const cellWidth = (width - COLUMN_GUTTER * (pane.columns - 1)) / pane.columns
  const labelWidth = cellWidth * LABEL_SHARE[pane.columns]
  let y = top
  for (const line of lines) {
    line.cells.forEach((cell, k) => {
      const cx = x + k * (cellWidth + COLUMN_GUTTER)
      drawCell(pdf, cell, cx, y, cell.row.wide ? width : cellWidth, labelWidth, line.height)
    })
    y -= line.height
  }
}

type MeasuredSection = { section: Section; widths: number[]; lines: MeasuredLine[][]; height: number }

function measureSection(pdf: Pdf, section: Section, width: number): MeasuredSection {
  const inner = width - 2 * BOX_PAD
  const usable = inner - PANE_GUTTER * (section.panes.length - 1)
  const widths = section.weights.map((weight) => usable * weight)
  const lines = section.panes.map((pane, i) => measureLines(pdf, pane, widths[i]))
  const content = Math.max(...lines.map((paneLines) => paneLines.reduce((sum, line) => sum + line.height, 0)))
  return { section, widths, lines, height: HEADING_HEIGHT + content + BOX_PAD_BOTTOM }
}

/** A thin grey box with a light-grey heading strip. */
function drawSection(pdf: Pdf, m: MeasuredSection, x: number, top: number, width: number) {
  pdf.fill(x, top, width, HEADING_HEIGHT, HIGHLIGHT)
  pdf.border(x, top, width, m.height)
  pdf.text(m.section.title.toUpperCase(), x + BOX_PAD, top - 11.5, 9, { bold: true })
  let paneX = x + BOX_PAD
  m.section.panes.forEach((pane, i) => {
    drawPane(pdf, pane, m.lines[i], paneX, top - HEADING_HEIGHT, m.widths[i])
    paneX += m.widths[i] + PANE_GUTTER
  })
}

/** Boxes side by side; the band is as tall as its tallest box, and every box is stretched to match. */
function bandItem(pdf: Pdf, band: Band): Item {
  const usable = CONTENT_WIDTH - BAND_GUTTER * (band.sections.length - 1)
  const widths = band.weights.map((weight) => usable * weight)
  const measured = band.sections.map((section, i) => measureSection(pdf, section, widths[i]))
  const height = Math.max(...measured.map((m) => m.height))
  return {
    height,
    draw: (top) => {
      let x = MARGIN
      measured.forEach((m, i) => {
        drawSection(pdf, { ...m, height }, x, top, widths[i])
        x += widths[i] + BAND_GUTTER
      })
    },
  }
}

function headerItem(pdf: Pdf, logo: PDFImage, lines: string[]): Item {
  const logoHeight = 42
  return {
    height: logoHeight + 6,
    draw: (top) => {
      const logoWidth = pdf.logo(logo, MARGIN, top, logoHeight)
      const textX = MARGIN + logoWidth + 12
      pdf.text('AUTO CLUSTER DEVELOPMENT AND RESEARCH INSTITUTE', textX, top - 14, 12, { bold: true })
      lines.forEach((line, n) => pdf.text(line, textX, top - 27 - n * 11.5, 8.5))
      pdf.line(MARGIN, PAGE_WIDTH - MARGIN, top - logoHeight - 5, 1, INK)
    },
  }
}

const QR_SIZE = 46
const TITLE_HEIGHT = 50

/** Title with the confirmation number and issue date, and a QR code placeholder at the right. */
function titleItem(pdf: Pdf, title: string, reference: string, issued: string): Item {
  return {
    height: TITLE_HEIGHT,
    draw: (top) => {
      pdf.text(title, MARGIN, top - 20, 19, { bold: true })
      pdf.text('Reference No.', MARGIN, top - 37, 8.5)
      pdf.text(reference, MARGIN + 74, top - 37, 10, { bold: true })
      pdf.text('Generated on', MARGIN, top - 49, 8.5)
      pdf.text(issued, MARGIN + 74, top - 49, 10, { bold: true })

      const qrX = PAGE_WIDTH - MARGIN - QR_SIZE
      pdf.dashedBox(qrX, top, QR_SIZE)
      pdf.text('[QR CODE]', qrX + QR_SIZE / 2, top - QR_SIZE / 2 - 2, 7, { align: 'center' })
    },
  }
}

/** Status colour block with its name, and the one-line message beside it. */
function bannerItem(pdf: Pdf, content: DocumentContent): Item {
  const view = STATUS_VIEW[content.status]
  const labelWidth = pdf.width(view.label, 10, true) + 26
  const noteLines = pdf.wrap(content.note, 9, CONTENT_WIDTH - labelWidth - 20)
  const height = Math.max(26, noteLines.length * 12 + 12)
  return {
    height,
    draw: (top) => {
      pdf.fill(MARGIN, top, CONTENT_WIDTH, height, view.tint)
      pdf.fill(MARGIN, top, labelWidth, height, view.fill)
      pdf.text(view.label, MARGIN + labelWidth / 2, top - height / 2 - 3.5, 10, { bold: true, color: WHITE, align: 'center' })
      const first = top - height / 2 + ((noteLines.length - 1) * 12) / 2 - 3.2
      noteLines.forEach((line, n) => pdf.text(line, MARGIN + labelWidth + 12, first - n * 12, 9, { color: INK }))
    },
  }
}

/** Hall, date, timing and amount due in one glance. */
function summaryItem(pdf: Pdf, items: SummaryItem[]): Item {
  const cellWidth = CONTENT_WIDTH / items.length
  const wrapped = items.map((item) => pdf.wrap(item.value, 10, cellWidth - 2 * CELL_PAD_X - 4, true))
  const height = 22 + Math.max(...wrapped.map((lines) => lines.length)) * 12
  return {
    height,
    draw: (top) => {
      pdf.fill(MARGIN, top, CONTENT_WIDTH, height, HIGHLIGHT)
      items.forEach((item, i) => {
        const x = MARGIN + i * cellWidth + CELL_PAD_X + 4
        pdf.text(item.label, x, top - 11, 7.5, { bold: true })
        wrapped[i].forEach((line, n) => pdf.text(line, x, top - 23 - n * 12, 10, { bold: true }))
      })
    },
  }
}

function footerItem(pdf: Pdf, closing: string, contact: string): Item {
  return {
    height: 0,
    draw: () => {
      pdf.text(closing, PAGE_WIDTH / 2, 50, 8, { align: 'center' })
      pdf.line(MARGIN, PAGE_WIDTH - MARGIN, 40, 0.8, INK)
      pdf.text(contact, PAGE_WIDTH / 2, 27, 8.5, { align: 'center' })
    },
  }
}

/** Places the items top to bottom with even gaps; refuses content that cannot fit. */
function flow(items: Item[]) {
  const total = items.reduce((sum, item) => sum + item.height, 0)
  const available = TOP - CONTENT_FLOOR
  const gaps = items.length - 1
  if (total + gaps * MIN_GAP > available) throw new Error(OVERFLOW_MESSAGE)
  const gap = Math.min((available - total) / gaps, MAX_GAP)
  let top = TOP
  for (const item of items) {
    item.draw(top)
    top -= item.height + gap
  }
}

export async function renderBookingPdf(booking: Booking, generatedAt: Date = new Date()): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.registerFontkit(fontkit)
  const regular = await doc.embedFont(Buffer.from(PDF_FONT_REGULAR_B64, 'base64'), { subset: true })
  const bold = await doc.embedFont(Buffer.from(PDF_FONT_BOLD_B64, 'base64'), { subset: true })
  const rupee = await doc.embedFont(Buffer.from(PDF_FONT_RUPEE_B64, 'base64'), { subset: true })
  const logo = await doc.embedPng(Buffer.from(ACDRI_LOGO_PNG_B64, 'base64'))
  doc.setAuthor('Auto Cluster Development and Research Institute')
  doc.setCreationDate(generatedAt)

  const content = buildDocument(booking, documentStatus(booking.status))
  doc.setTitle(`ACDRI ${content.title} ${booking.referenceCode}`)
  const pdf = new Pdf(doc, regular, bold, rupee)
  pdf.newPage()
  flow([
    headerItem(pdf, logo, content.headerLines),
    titleItem(pdf, content.title, booking.referenceCode, formatDay(generatedAt)),
    bannerItem(pdf, content),
    summaryItem(pdf, content.summary),
    ...content.bands.map((band) => bandItem(pdf, band)),
  ])
  footerItem(pdf, content.closing, content.footer).draw(0)

  return doc.save()
}
