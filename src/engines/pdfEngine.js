const PDFDocument = require('pdfkit');
const fs = require('fs');
const logger = require('../utils/logger');

class PdfEngine {
  constructor(capturedOutput) {
    this.output = capturedOutput;
  }

  async generate(destPath) {
    logger.info('Generating PDF document');

    if (this.output.html) {
      return this.generateFromHtml(destPath);
    }
    return this.generatePlain(destPath);
  }

  async generateFromHtml(destPath) {
    logger.info('Using Puppeteer for HTML-to-PDF rendering');

    const puppeteer = require('puppeteer');
    const browser = await puppeteer.launch({
      headless: 'new',
      // El sandbox de Chromium queda activo; solo se desactiva si se pide (p. ej. root en Docker).
      args: process.env.JS_TO_DOC_NO_SANDBOX === '1' ? ['--no-sandbox', '--disable-setuid-sandbox'] : [],
    });

    try {
      const page = await browser.newPage();
      // El HTML proviene de un script no confiable: sin JavaScript y sin peticiones de red.
      await page.setJavaScriptEnabled(false);
      await page.setRequestInterception(true);
      page.on('request', (req) => {
        const url = req.url();
        if (url.startsWith('data:') || url === 'about:blank') req.continue();
        else req.abort();
      });
      await page.setContent(this.output.html, {
        waitUntil: 'networkidle0',
        timeout: 60000,
      });

      await page.pdf({
        path: destPath,
        format: 'A4',
        margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate: `
          <div style="font-size:8px; text-align:center; width:100%;">
            Page <span class="pageNumber"></span> of <span class="totalPages"></span>
          </div>
        `,
      });

      logger.info(`PDF generated: ${destPath}`);
      return destPath;
    } finally {
      await browser.close();
    }
  }

  generatePlain(destPath) {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 40,
        bufferPages: true,
        info: {
          Title: 'JS Output Document',
          Creator: 'js-to-doc',
        },
      });

      const stream = fs.createWriteStream(destPath);
      doc.pipe(stream);

      const text = this.output.output || '';

      const lines = text.split('\n');
      for (const line of lines) {
        if (this.isTableLine(line)) {
          this.renderTableLine(doc, line);
        } else {
          doc.text(line, { continued: false });
          doc.moveDown(0.3);
        }
      }

      doc.end();

      stream.on('finish', () => {
        logger.info(`PDF generated: ${destPath}`);
        resolve(destPath);
      });
      stream.on('error', reject);
    });
  }

  isTableLine(line) {
    return line.startsWith('| ') && line.includes(' | ') && line.length > 3;
  }

  renderTableLine(doc, line) {
    const cells = line.split('|').filter(c => c.trim().length > 0).map(c => c.trim());
    if (cells.length === 0) return;

    const isHeader = line.includes('---');
    const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const colWidth = pageWidth / cells.length;

    const startX = doc.page.margins.left;
    const currentY = doc.y;

    const allSeparators = cells.every(c => /^[-:]+$/.test(c));
    if (allSeparators) return;

    cells.forEach((cell, i) => {
      doc.font(isHeader ? 'Helvetica-Bold' : 'Helvetica');
      doc.text(cell, startX + (colWidth * i), currentY, {
        width: colWidth,
        align: i === 0 ? 'left' : 'center',
      });
    });

    const maxHeight = cells.reduce((max, cell) => {
      const h = doc.heightOfString(cell, { width: colWidth });
      return Math.max(max, h);
    }, 0);

    doc.y = currentY + maxHeight + 5;

    doc.moveTo(startX, currentY + maxHeight + 2)
       .lineTo(startX + pageWidth, currentY + maxHeight + 2)
       .stroke('#cccccc');
  }
}

module.exports = { PdfEngine };