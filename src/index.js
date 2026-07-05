const path = require('path');
const fs = require('fs');
const FileSelector = require('./core/fileSelector');
const ExecutionEngine = require('./core/executionEngine');
const OutputCapture = require('./core/outputCapture');
const FormatDetector = require('./core/formatDetector');
const { SandboxValidator } = require('./security/sandbox');
const logger = require('./utils/logger');

async function convert(inputPath, outputFormat, destDir) {
  const startTime = Date.now();
  logger.info('=== js-to-doc conversion started ===');

  try {
    const resolvedPath = await FileSelector.select(inputPath);

    const scriptContent = require('fs').readFileSync(resolvedPath, 'utf-8');
    logger.info('Running security validation...');
    SandboxValidator.validateScript(scriptContent);

    const engine = new ExecutionEngine();
    logger.info('Executing script...');
    const capturedOutput = await engine.execute(resolvedPath);

    if (capturedOutput.error) {
      logger.warn('Script execution produced errors, generating document with error info');
    }

    const format = FormatDetector.detect(capturedOutput);
    logger.info(`Detected format: ${format}`);

    const resolvedDest = path.resolve(destDir);
    if (!fs.existsSync(resolvedDest)) {
      fs.mkdirSync(resolvedDest, { recursive: true });
      logger.info(`Created output directory: ${resolvedDest}`);
    }

    const baseName = path.basename(resolvedPath, '.js');
    const destPath = path.join(resolvedDest, `${baseName}_output.${outputFormat}`);

    const outputCapture = new OutputCapture(capturedOutput);
    const resultPath = await outputCapture.generate(outputFormat, destPath);

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.info(`=== Conversion completed in ${elapsed}s: ${resultPath} ===`);

    return {
      success: true,
      outputPath: resultPath,
      format,
      elapsed,
      hasErrors: !!capturedOutput.error,
      errors: capturedOutput.error ? [capturedOutput.error.message] : [],
    };
  } catch (err) {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.error(`Conversion failed after ${elapsed}s: ${err.message}`);
    return {
      success: false,
      error: err.message,
      stack: err.stack,
      elapsed,
    };
  }
}

module.exports = { convert };