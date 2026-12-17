const { spawn } = require('node:child_process');
const path = require('node:path');
const logger = require('../utils/logger');

const RUNNER = path.join(__dirname, '..', 'security', 'runner.js');
const TIMEOUT_MS = 30000;
const MAX_OUTPUT_BYTES = 10 * 1024 * 1024;

class ExecutionEngine {
  /**
   * Ejecuta el script en un proceso hijo con el modelo de permisos de Node
   * (--permission): sin escritura en disco, sin procesos hijos ni workers, con
   * lectura solo del script. Dentro corre en un contexto `vm` vacío.
   * Nota: el permiso de red de Node aún no es restringible; para scripts de
   * origen no confiable ejecute además la herramienta en un contenedor sin red.
   */
  async execute(filePath) {
    logger.info(`Executing JavaScript file: ${filePath}`);
    const script = path.resolve(filePath);

    const capturedOutput = {
      consoleOutput: [],
      returnValue: null,
      output: '',
      error: null,
      html: null,
    };

    try {
      const raw = await this.runChild(script);
      const parsed = JSON.parse(raw);
      capturedOutput.consoleOutput = parsed.consoleOutput || [];
      capturedOutput.returnValue = parsed.returnValue;
      capturedOutput.error = parsed.error;
      if (parsed.error) logger.error(`Execution error: ${parsed.error.message}`);
      else logger.info('Execution completed successfully');
    } catch (err) {
      capturedOutput.error = { message: err.message, stack: err.stack };
      logger.error(`Execution error: ${err.message}`);
    }

    this.buildOutput(capturedOutput);
    return capturedOutput;
  }

  runChild(script) {
    return new Promise((resolve, reject) => {
      const child = spawn(
        process.execPath,
        [
          '--permission',
          `--allow-fs-read=${RUNNER}`,
          `--allow-fs-read=${script}`,
          '--max-old-space-size=256',
          RUNNER,
          script,
          String(TIMEOUT_MS - 2000),
        ],
        { env: {}, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }
      );

      let stdout = '';
      let stderr = '';
      let size = 0;
      let settled = false;
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fn(value);
      };
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        finish(reject, new Error('Script timed out (30s limit)'));
      }, TIMEOUT_MS);

      child.stdout.on('data', (chunk) => {
        size += chunk.length;
        if (size > MAX_OUTPUT_BYTES) {
          child.kill('SIGKILL');
          finish(reject, new Error('Script output exceeds the 10 MB limit'));
          return;
        }
        stdout += chunk;
      });
      child.stderr.on('data', (chunk) => { stderr += chunk; });
      child.on('error', (err) => finish(reject, err));
      child.on('close', (code) => {
        if (code !== 0 || !stdout) {
          finish(reject, new Error(`Sandbox process failed (exit ${code}): ${stderr.trim().split('\n')[0] || 'no output'}`));
        } else {
          finish(resolve, stdout);
        }
      });
    });
  }

  buildOutput(capturedOutput) {
    const parts = [];

    const consoleText = capturedOutput.consoleOutput.join('\n');
    if (consoleText) parts.push(consoleText);

    if (capturedOutput.returnValue !== undefined && capturedOutput.returnValue !== null) {
      parts.push(String(capturedOutput.returnValue));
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
