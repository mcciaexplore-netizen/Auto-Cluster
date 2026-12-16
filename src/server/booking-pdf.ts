import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from 'pdf-lib'
import { site } from '@/content/site'
import type { Booking } from './bookings'
import {
  LIGHT_BLUE,
  NAVY,
  STATUS_VIEW,
  buildSections,
  documentStatus,
  formatDay,
  statusNote,
  type Block,
  type DocumentStatus,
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
 * draws it. Both columns are measured first, then spare height is shared out
 * evenly so the page is filled without ragged gaps. Content that cannot fit
 * one page is an error, never a silent overflow.
 */

const PAGE_WIDTH = 595.28 // A4
const PAGE_HEIGHT = 841.89
const MARGIN = 36
const CONTENT_WIDTH = PAGE_WIDTH - 2 * MARGIN
const COLUMN_GAP = 18
const COLUMN_WIDTH = (CONTENT_WIDTH - COLUMN_GAP) / 2
const LEFT_X = MARGIN
const RIGHT_X = MARGIN + COLUMN_WIDTH + COLUMN_GAP
const SECTION_GAP = 12
const HEADING_HEIGHT = 20
const ROW_MIN_HEIGHT = 20
const ROW_LINE_HEIGHT = 11.5
const NOTE_LINE_HEIGHT = 11.5
const NOTE_GAP = 5
const NOTES_PAD = 10
const BULLET_INDENT = 14
/** The most height one row may gain when spare page height is shared out. */
const MAX_EXTRA_PER_SLOT = 7
const LABEL_SHARE = 0.44
const CELL_PAD = 7
const BODY_SIZE = 9.5
const LABEL_SIZE = 8.5
const NOTE_SIZE = 9
/** Height of the curved footer band, the rule above the contact row, and the lowest y content may reach. */
const FOOTER_BAND_HEIGHT = 100
const CONTACT_RULE_Y = 124
const CONTENT_FLOOR = 134
const INK = rgb(0.13, 0.15, 0.18)
const GREY = rgb(0.42, 0.45, 0.5)
const RULE = rgb(0.72, 0.8, 0.87)
const ZEBRA = rgb(0.972, 0.982, 0.99)
const WHITE = rgb(1, 1, 1)
const SITE_DISPLAY = site.url.replace(/^https?:\/\//, '')

type Align = 'left' | 'center' | 'right'

/** A block with its row heights and note lines worked out, so it can be sized before it is drawn. */
type Measured = { block: Block; heights: number[]; noteLines: string[][]; notesHeight: number }

/** Control characters have no glyph, so they become spaces before drawing. */
function clean(text: string): string {
  return text.replace(/[\u0000-\u001F\u007F]/g, ' ')
}

class Pdf {
  private page!: PDFPage
  private y = 0

  constructor(
    private doc: PDFDocument,
    private regular: PDFFont,
    private bold: PDFFont,
    private rupee: PDFFont,
  ) {}

  newPage() {
    this.page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT])
    this.y = PAGE_HEIGHT - MARGIN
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

  /** A filled shape with rounded corners, given by its top-left corner as a page position (y counts up from the bottom). */
  private roundedRect(x: number, top: number, width: number, height: number, radius: number, fill: RGB) {
    const r = Math.min(radius, width / 2, height / 2)
    const path =
      `M ${r} 0 L ${width - r} 0 Q ${width} 0 ${width} ${r} L ${width} ${height - r} ` +
      `Q ${width} ${height} ${width - r} ${height} L ${r} ${height} Q 0 ${height} 0 ${height - r} ` +
      `L 0 ${r} Q 0 0 ${r} 0 Z`
    this.page.drawSvgPath(path, { x, y: top, color: fill, borderWidth: 0 })
  }

  private box(x: number, bottom: number, width: number, height: number, fill?: RGB, border = RULE) {
    this.page.drawRectangle({ x, y: bottom, width, height, color: fill, borderColor: border, borderWidth: 0.6 })
  }

  /** Logo, institute name, and the confirmation number and issue date, separated by thin navy rules. */
  header(logo: PDFImage, reference: string, issued: string) {
    const top = PAGE_HEIGHT - MARGIN
    const logoHeight = 46
    const logoWidth = (logo.width / logo.height) * logoHeight
    this.page.drawImage(logo, { x: MARGIN, y: top - logoHeight, width: logoWidth, height: logoHeight })

    const dividerX = MARGIN + logoWidth + 14
    this.page.drawLine({ start: { x: dividerX, y: top - 2 }, end: { x: dividerX, y: top - logoHeight }, thickness: 1, color: NAVY })

    const nameX = dividerX + 12
    this.text('AUTO CLUSTER DEVELOPMENT', nameX, top - 15, 12, { bold: true, color: NAVY })
    this.text('AND RESEARCH INSTITUTE', nameX, top - 30, 12, { bold: true, color: NAVY })
    this.text('Chinchwad, Pune', nameX, top - 43, 9, { color: GREY })

    const rightEdge = PAGE_WIDTH - MARGIN
    this.page.drawLine({ start: { x: rightEdge - 182, y: top - 2 }, end: { x: rightEdge - 182, y: top - logoHeight }, thickness: 1, color: NAVY })
    this.text('CONFIRMATION NO.', rightEdge, top - 9, 7, { color: GREY, align: 'right' })
    this.text(reference, rightEdge, top - 20, 10, { bold: true, align: 'right' })
    this.text('ISSUED ON', rightEdge, top - 32, 7, { color: GREY, align: 'right' })
    this.text(issued, rightEdge, top - 43, 10, { bold: true, align: 'right' })

    const ruleY = top - logoHeight - 8
    this.page.drawLine({ start: { x: MARGIN, y: ruleY }, end: { x: PAGE_WIDTH - MARGIN, y: ruleY }, thickness: 1.5, color: NAVY })
    this.y = ruleY
  }

  /** The navy title bar, the status badge beneath it, and the one-line explanation. */
  title(status: DocumentStatus, note: string) {
    const view = STATUS_VIEW[status]
    this.y -= 12
    const barWidth = 360
    this.roundedRect((PAGE_WIDTH - barWidth) / 2, this.y, barWidth, 30, 8, NAVY)
    this.text('ACDRI Hall Booking Confirmation', PAGE_WIDTH / 2, this.y - 20, 15, { bold: true, color: WHITE, align: 'center' })
    this.y -= 30 + 9

    const badgeWidth = this.width(view.label, 11, true) + 48
    this.roundedRect((PAGE_WIDTH - badgeWidth) / 2, this.y, badgeWidth, 24, 12, view.fill)
    this.text(view.label, PAGE_WIDTH / 2, this.y - 16, 11, { bold: true, color: WHITE, align: 'center' })
    this.y -= 24 + 9

    const lines = this.wrap(note, 9.5, CONTENT_WIDTH)
    lines.forEach((line, i) => this.text(line, PAGE_WIDTH / 2, this.y - 9 - i * 12, 9.5, { color: GREY, align: 'center' }))
    this.y -= lines.length * 12 + 8
  }

  private measure(block: Block): Measured {
    const valueWidth = COLUMN_WIDTH * (1 - LABEL_SHARE) - 2 * CELL_PAD
    const heights = block.rows.map((row) => {
      const lines = row.right ? 1 : this.wrap(row.value, BODY_SIZE, valueWidth, row.bold).length
      return Math.max(ROW_MIN_HEIGHT, lines * ROW_LINE_HEIGHT + 8)
    })
    const noteLines = (block.notes ?? []).map((note) =>
      this.wrap(note, NOTE_SIZE, COLUMN_WIDTH - 2 * CELL_PAD - BULLET_INDENT),
    )
    const notesHeight = noteLines.length
      ? noteLines.reduce((sum, lines) => sum + lines.length * NOTE_LINE_HEIGHT + NOTE_GAP, 0) + NOTES_PAD
      : 0
    return { block, heights, noteLines, notesHeight }
  }

  /** One section, drawn from `top` down. Returns its bottom edge. */
  private drawBlock(x: number, top: number, m: Measured): number {
    let y = top
    this.box(x, y - HEADING_HEIGHT, COLUMN_WIDTH, HEADING_HEIGHT, NAVY, NAVY)
    this.text(m.block.title.toUpperCase(), x + CELL_PAD + 1, y - HEADING_HEIGHT + 7, 9.5, { bold: true, color: WHITE })
    y -= HEADING_HEIGHT

    const labelWidth = COLUMN_WIDTH * LABEL_SHARE
    const valueWidth = COLUMN_WIDTH - labelWidth - 2 * CELL_PAD
    m.block.rows.forEach((row, i) => {
      const height = m.heights[i]
      this.box(x, y - height, COLUMN_WIDTH, height, row.fill ?? (i % 2 === 1 ? ZEBRA : undefined))
      this.page.drawLine({ start: { x: x + labelWidth, y: y - height }, end: { x: x + labelWidth, y }, thickness: 0.5, color: RULE })
      const lines = row.right ? [row.value] : this.wrap(row.value, BODY_SIZE, valueWidth, row.bold)
      const firstBaseline = y - height / 2 + ((lines.length - 1) * ROW_LINE_HEIGHT) / 2 - 3.3
      this.text(row.label, x + CELL_PAD, firstBaseline, LABEL_SIZE, { bold: true })
      lines.forEach((line, n) => {
        const baseline = firstBaseline - n * ROW_LINE_HEIGHT
        const color = row.color ?? INK
        if (row.right) this.text(line, x + COLUMN_WIDTH - CELL_PAD, baseline, BODY_SIZE, { bold: row.bold, color, align: 'right' })
        else this.text(line, x + labelWidth + CELL_PAD, baseline, BODY_SIZE, { bold: row.bold, color })
      })
      y -= height
    })

    if (m.notesHeight > 0) {
      this.box(x, y - m.notesHeight, COLUMN_WIDTH, m.notesHeight)
      let ty = y - NOTES_PAD - 6
      m.noteLines.forEach((lines) => {
        this.page.drawCircle({ x: x + CELL_PAD + 3, y: ty + 3, size: 1.7, color: NAVY })
        lines.forEach((line, n) => this.text(line, x + CELL_PAD + BULLET_INDENT, ty - n * NOTE_LINE_HEIGHT, NOTE_SIZE))
        ty -= lines.length * NOTE_LINE_HEIGHT + NOTE_GAP
      })
      y -= m.notesHeight
    }
    return y
  }

  /**
   * Flows the sections, in order, down two columns. The split that leaves the
   * columns closest in height is used, then spare height is shared out evenly
   * and both columns are drawn level with each other.
   */
  columns(sections: Block[]) {
    const top = this.y - 4
    const available = top - CONTENT_FLOOR
    const measured = sections.map((block) => this.measure(block))
    const splits = measured.slice(1).map((_, i) => i + 1)
    const fitting = splits
      .map((at) => ({ at, left: columnHeight(measured.slice(0, at)), right: columnHeight(measured.slice(at)) }))
      .filter((split) => Math.max(split.left, split.right) <= available)
    if (fitting.length === 0) {
      throw new Error('Hall booking confirmation no longer fits on one A4 page.')
    }
    const best = fitting.reduce((a, b) => (Math.abs(a.left - a.right) <= Math.abs(b.left - b.right) ? a : b))
    const leftBlocks = measured.slice(0, best.at)
    const rightBlocks = measured.slice(best.at)
    const leftHeight = best.left
    const rightHeight = best.right

    const leftGrow = Math.min(available - leftHeight, MAX_EXTRA_PER_SLOT * slotCount(leftBlocks))
    const rightGrow = Math.min(available - rightHeight, MAX_EXTRA_PER_SLOT * slotCount(rightBlocks))
    const target = Math.max(leftHeight + leftGrow, rightHeight + rightGrow)
    this.drawColumn(LEFT_X, top, stretch(leftBlocks, target - leftHeight))
    this.drawColumn(RIGHT_X, top, stretch(rightBlocks, target - rightHeight))
    this.y = top - target
  }

  private drawColumn(x: number, top: number, blocks: Measured[]) {
    let y = top
    blocks.forEach((m) => {
      y = this.drawBlock(x, y, m) - SECTION_GAP
    })
  }

  /** Curved, layered navy and light-blue band at the foot, with contact details above it. */
  footer() {
    const bandPath = (from: number, to: number, mid: number) =>
      `M 0 ${from} C 190 ${mid} 390 ${from + 14} ${PAGE_WIDTH} ${to} L ${PAGE_WIDTH} ${FOOTER_BAND_HEIGHT} L 0 ${FOOTER_BAND_HEIGHT} Z`
    this.page.drawSvgPath(bandPath(36, 14, 6), { x: 0, y: FOOTER_BAND_HEIGHT, color: LIGHT_BLUE, borderWidth: 0 })
    this.page.drawSvgPath(bandPath(64, 42, 34), { x: 0, y: FOOTER_BAND_HEIGHT, color: NAVY, borderWidth: 0 })

    const items = [
      { value: site.phone.display, x: MARGIN },
      { value: site.email.admin2, x: MARGIN + 190 },
      { value: SITE_DISPLAY, x: MARGIN + 380 },
    ]
    this.page.drawLine({ start: { x: MARGIN, y: CONTACT_RULE_Y }, end: { x: PAGE_WIDTH - MARGIN, y: CONTACT_RULE_Y }, thickness: 1, color: NAVY })
    for (const item of items) {
      if (!item.value) continue
      this.page.drawCircle({ x: item.x + 3, y: CONTACT_RULE_Y - 13, size: 3, color: NAVY })
      this.text(item.value, item.x + 12, CONTACT_RULE_Y - 16, 9, { color: INK })
    }
  }
}

function blockHeight(m: Measured): number {
  return HEADING_HEIGHT + m.heights.reduce((sum, h) => sum + h, 0) + m.notesHeight
}

function columnHeight(blocks: Measured[]): number {
  return blocks.reduce((sum, m) => sum + blockHeight(m), 0) + SECTION_GAP * Math.max(blocks.length - 1, 0)
}

/** Places that can absorb extra height: each row, or a section's notes box when it has no rows. */
function slotCount(blocks: Measured[]): number {
  return blocks.reduce((sum, m) => sum + Math.max(m.heights.length, 1), 0)
}

/**
 * Returns copies of `blocks` grown by `extra` in total. Rows each gain at most
 * MAX_EXTRA_PER_SLOT, so they never turn into tall empty cells; whatever is
 * left over goes into the last section's notes box (or its last row).
 */
function stretch(blocks: Measured[], extra: number): Measured[] {
  const perSlot = Math.min(extra / Math.max(slotCount(blocks), 1), MAX_EXTRA_PER_SLOT)
  const residual = extra - perSlot * slotCount(blocks)
  const lastIndex = blocks.length - 1
  return blocks.map((m, index) => {
    const grown = m.heights.length
      ? { ...m, heights: m.heights.map((h) => h + perSlot) }
      : { ...m, notesHeight: m.notesHeight + perSlot }
    if (index !== lastIndex) return grown
    if (grown.notesHeight > 0) return { ...grown, notesHeight: grown.notesHeight + residual }
    const heights = grown.heights.map((h, i) => (i === grown.heights.length - 1 ? h + residual : h))
    return { ...grown, heights }
  })
}

export async function renderBookingPdf(booking: Booking, generatedAt: Date = new Date()): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.registerFontkit(fontkit)
  const regular = await doc.embedFont(Buffer.from(PDF_FONT_REGULAR_B64, 'base64'), { subset: true })
  const bold = await doc.embedFont(Buffer.from(PDF_FONT_BOLD_B64, 'base64'), { subset: true })
  const rupee = await doc.embedFont(Buffer.from(PDF_FONT_RUPEE_B64, 'base64'), { subset: true })
  const logo = await doc.embedPng(Buffer.from(ACDRI_LOGO_PNG_B64, 'base64'))
  doc.setTitle(`ACDRI Hall Booking Confirmation ${booking.referenceCode}`)
  doc.setAuthor('Auto Cluster Development and Research Institute')
  doc.setCreationDate(generatedAt)

  const status = documentStatus(booking.status)
  const sections = buildSections(booking, status)
  const pdf = new Pdf(doc, regular, bold, rupee)
  pdf.newPage()
  pdf.header(logo, booking.referenceCode, formatDay(generatedAt))
  pdf.title(status, statusNote(booking, status))
  pdf.columns(sections)
  pdf.footer()

  return doc.save()
}
