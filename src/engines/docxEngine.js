const {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  Table, TableRow, TableCell, AlignmentType, WidthType,
  BorderStyle, convertInchesToTwip,
} = require('docx');
const fs = require('fs');
const logger = require('../utils/logger');

class DocxEngine {
  constructor(capturedOutput) {
    this.output = capturedOutput;
  }

  async generate(destPath) {
    logger.info('Generating DOCX document');

    if (this.output.html) {
      return this.generateFromHtml(destPath);
    }
    return this.generatePlain(destPath);
  }

  generatePlain(destPath) {
    const text = this.output.output || '';
    const children = [];

    const consoleOutput = this.output.consoleOutput || [];
    const returnValue = this.output.returnValue;

    if (consoleOutput.length > 0) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          children: [new TextRun({ text: 'Console Output', bold: true, size: 28 })],
        })
      );
      children.push(
        new Paragraph({
          children: [new TextRun({ text: consoleOutput.join('\n'), size: 20 })],
          spacing: { after: 200 },
        })
      );
    }

    if (returnValue !== undefined && returnValue !== null) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          children: [new TextRun({ text: 'Return Value', bold: true, size: 28 })],
        })
      );
      children.push(
        new Paragraph({
          children: [new TextRun({
            text: typeof returnValue === 'object' ? JSON.stringify(returnValue, null, 2) : String(returnValue),
            size: 20,
          })],
        })
      );
    }

    if (!consoleOutput.length && (returnValue === undefined || returnValue === null)) {
      const lines = text.split('\n');
      const tableRows = [];
      let inTable = false;
      let headerCells = [];

      for (const line of lines) {
        if (line.startsWith('| ') && line.includes(' | ')) {
          inTable = true;
          const cells = line.split('|').filter(c => c.trim()).map(c => c.trim());
          if (/^[-:]+$/.test(cells[0])) continue; // skip separator line

          if (tableRows.length === 0 && cells.length > 1) {
            headerCells = cells;
            tableRows.push(
              new TableRow({
                tableHeader: true,
                children: cells.map(cell =>
                  new TableCell({
                    children: [new Paragraph({
                      children: [new TextRun({ text: cell, bold: true, size: 18 })],
                      alignment: AlignmentType.CENTER,
                    })],
                    borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                  })
                ),
              })
            );
            continue;
          }

          tableRows.push(
            new TableRow({
              children: cells.map(cell =>
                new TableCell({
                  children: [new Paragraph({
                    children: [new TextRun({ text: cell, size: 18 })],
                    alignment: AlignmentType.LEFT,
                  })],
                  borders: { top: { style: BorderStyle.SINGLE }, bottom: { style: BorderStyle.SINGLE }, left: { style: BorderStyle.SINGLE }, right: { style: BorderStyle.SINGLE } },
                })
              ),
            })
          );
        } else {
          if (inTable && tableRows.length > 0) {
            const colWidths = Math.floor(9020 / (headerCells.length || 2));
            children.push(
              new Table({
                rows: tableRows,
                width: { size: 100, type: WidthType.PERCENTAGE },
                columnWidths: Array(headerCells.length || 2).fill(colWidths),
              })
            );
            tableRows.length = 0;
            headerCells = [];
            inTable = false;
          }

          const trimmed = line.trim();
          if (trimmed.startsWith('# ')) {
            children.push(
              new Paragraph({
                heading: HeadingLevel.HEADING_1,
                children: [new TextRun({ text: trimmed.replace(/^# /, ''), size: 32 })],
              })
            );
          } else if (trimmed.startsWith('## ')) {
            children.push(
              new Paragraph({
                heading: HeadingLevel.HEADING_2,
                children: [new TextRun({ text: trimmed.replace(/^## /, ''), size: 26 })],
              })
            );
          } else if (trimmed.startsWith('### ')) {
            children.push(
              new Paragraph({
                heading: HeadingLevel.HEADING_3,
                children: [new TextRun({ text: trimmed.replace(/^### /, ''), size: 22 })],
              })
            );
          } else if (trimmed.length > 0) {
            children.push(
              new Paragraph({
                children: [new TextRun({ text: trimmed, size: 20 })],
                spacing: { after: 80 },
              })
            );
          }
        }
      }

      if (inTable && tableRows.length > 0) {
        const colWidths = Math.floor(9020 / (headerCells.length || 2));
        children.push(
          new Table({
            rows: tableRows,
            width: { size: 100, type: WidthType.PERCENTAGE },
            columnWidths: Array(headerCells.length || 2).fill(colWidths),
          })
        );
      }
    }

    const doc = new Document({
      sections: [{
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(0.8),
              bottom: convertInchesToTwip(0.8),
              left: convertInchesToTwip(1.0),
              right: convertInchesToTwip(1.0),
            },
          },
        },
        children,
      }],
    });

    return Packer.toBuffer(doc).then(buffer => {
      fs.writeFileSync(destPath, buffer);
      logger.info(`DOCX generated: ${destPath}`);
      return destPath;
    });
  }

  async generateFromHtml(destPath) {
    const puppeteer = require('puppeteer');
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(this.output.html, { waitUntil: 'networkidle0', timeout: 60000 });

      const htmlText = await page.evaluate(() => {
        function getText(node, indent = 0) {
          let result = [];
          if (node.nodeType === 3) {
            const text = node.textContent.trim();
            if (text) result.push(text);
            return result;
          }
          if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return result;

          const tag = node.tagName && node.tagName.toLowerCase();
          if (tag && ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) {
            result.push(`${'#'.repeat(parseInt(tag[1]))} ${node.textContent.trim()}`);
          } else if (tag === 'li') {
            result.push(`- ${node.textContent.trim()}`);
          } else if (tag === 'p') {
            result.push(node.textContent.trim());
          } else if (tag === 'table') {
            const rows = node.querySelectorAll('tr');
            rows.forEach(row => {
              const cells = row.querySelectorAll('td, th');
              const cellTexts = Array.from(cells).map(c => c.textContent.trim());
              result.push('| ' + cellTexts.join(' | ') + ' |');
            });
          } else {
            for (const child of node.childNodes) {
              result = result.concat(getText(child, indent));
            }
          }
          return result;
        }
        return getText(document.body).join('\n');
      });

      this.output.html = null;
      this.output.output = htmlText;
      return this.generatePlain(destPath);
    } finally {
      await browser.close();
    }
  }
}

module.exports = { DocxEngine };