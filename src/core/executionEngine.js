const { VM } = require('vm2');
const { createSandbox } = require('../security/sandbox');
const logger = require('../utils/logger');

class ExecutionEngine {
  constructor() {
    this.sandbox = createSandbox();
  }

  async execute(filePath) {
    logger.info(`Executing JavaScript file: ${filePath}`);

    const fs = require('fs');
    const scriptContent = fs.readFileSync(filePath, 'utf-8');

    const capturedOutput = {
      consoleOutput: [],
      returnValue: null,
      output: '',
      error: null,
      html: null,
    };

    this.sandbox.console = {
      log: (...args) => {
        const formatted = args.map(a => {
          if (typeof a === 'object' && a !== null) {
            try { return JSON.stringify(a, null, 2); } catch { return String(a); }
          }
          return String(a);
        }).join(' ');
        capturedOutput.consoleOutput.push(formatted);
        logger.debug(`console.log: ${formatted.substring(0, 200)}`);
      },
      warn: (...args) => {
        capturedOutput.consoleOutput.push('[WARN] ' + args.map(String).join(' '));
      },
      error: (...args) => {
        capturedOutput.consoleOutput.push('[ERROR] ' + args.map(String).join(' '));
      },
      info: (...args) => {
        capturedOutput.consoleOutput.push('[INFO] ' + args.map(String).join(' '));
      },
      table: (data) => {
        capturedOutput.consoleOutput.push(JSON.stringify(data, null, 2));
      },
    };

    const vm = new VM({
      timeout: 30000,
      sandbox: this.sandbox,
      eval: false,
      wasm: false,
    });

    const wrappedContent = `(function() { ${scriptContent} })()`;

    try {
      const result = vm.run(wrappedContent);
      capturedOutput.returnValue = result;
      this.buildOutput(capturedOutput);
      logger.info('Execution completed successfully');
      return capturedOutput;
    } catch (err) {
      capturedOutput.error = {
        message: err.message,
        stack: err.stack,
      };
      this.buildOutput(capturedOutput);
      logger.error(`Execution error: ${err.message}`);
      return capturedOutput;
    }
  }

  buildOutput(capturedOutput) {
    const parts = [];

    const consoleText = capturedOutput.consoleOutput.join('\n');
    if (consoleText) parts.push(consoleText);

    if (capturedOutput.returnValue !== undefined && capturedOutput.returnValue !== null) {
      const str = typeof capturedOutput.returnValue === 'object'
        ? JSON.stringify(capturedOutput.returnValue, null, 2)
        : String(capturedOutput.returnValue);
      parts.push(str);
    }

    capturedOutput.output = parts.join('\n\n');

    const htmlMatch = capturedOutput.output.match(
      /<(!doctype\s+html|html)[\s\S]*?<\/html>/i
    );
    if (htmlMatch) {
      capturedOutput.html = htmlMatch[0];
    }
  }
}

module.exports = ExecutionEngine;