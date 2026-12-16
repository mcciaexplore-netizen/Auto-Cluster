/** The few parts of the `qrcode` package this project uses (no @types package is installed). */
declare module 'qrcode' {
  interface QRCodeModules {
    size: number
    get(row: number, column: number): number
  }
  interface QRCodeData {
    modules: QRCodeModules
  }
  export function create(text: string, options?: { errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H' }): QRCodeData
}
