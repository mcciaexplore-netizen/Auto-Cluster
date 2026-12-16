import { create } from 'qrcode'

/**
 * A QR code as rows of dark (true) and light (false) modules, so the PDF can
 * draw it as vector squares. Error correction M survives a creased or
 * lightly smudged printout.
 */
export function qrMatrix(text: string): boolean[][] {
  const { modules } = create(text, { errorCorrectionLevel: 'M' })
  return Array.from({ length: modules.size }, (_, row) =>
    Array.from({ length: modules.size }, (_, column) => modules.get(row, column) === 1),
  )
}
