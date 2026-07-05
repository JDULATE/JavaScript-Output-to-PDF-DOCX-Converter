const FormatDetector = require('./formatDetector');
const { PdfEngine } = require('../engines/pdfEngine');
const { DocxEngine } = require('../engines/docxEngine');
const logger = require('../utils/logger');

class OutputCapture {
  constructor(capturedOutput) {
    this.output = capturedOutput;
  }

  getFormat() {
    return FormatDetector.detect(this.output);
  }

  async generate(outputFormat, destPath) {
    logger.info(`Generating ${outputFormat.toUpperCase()} document...`);
    const format = this.getFormat();

    if (outputFormat === 'pdf') {
      const engine = new PdfEngine(this.output);
      return engine.generate(destPath);
    }

    if (outputFormat === 'docx') {
      const engine = new DocxEngine(this.output);
      return engine.generate(destPath);
    }

    throw new Error(`Unsupported output format: ${outputFormat}`);
  }
}

module.exports = OutputCapture;