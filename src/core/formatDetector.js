const logger = require('../utils/logger');

class FormatDetector {
  static PLAIN_TEXT = 'plain';
  static HTML = 'html';
  static MIXED = 'mixed';

  static detect(capturedOutput) {
    if (!capturedOutput || !capturedOutput.output) {
      logger.warn('FormatDetector received empty output');
      return this.PLAIN_TEXT;
    }

    const { output } = capturedOutput;
    const htmlPattern = /<(!doctype|html|head|body|div|p|table)\b/i;
    const hasHtml = htmlPattern.test(output);
    const hasConsole = capturedOutput.consoleOutput && capturedOutput.consoleOutput.length > 0;
    const hasReturn = capturedOutput.returnValue !== undefined && capturedOutput.returnValue !== null;

    if (hasHtml && (hasConsole || hasReturn)) return this.MIXED;
    if (hasHtml) return this.HTML;
    return this.PLAIN_TEXT;
  }

  static needsHtmlRendering(format) {
    return format === this.HTML || format === this.MIXED;
  }
}

module.exports = FormatDetector;