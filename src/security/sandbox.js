const logger = require('../utils/logger');

/**
 * Validación estática previa (filtro rápido, NO es el aislamiento real).
 * El aislamiento lo da el proceso hijo con `node --permission` (ver executionEngine.js).
 */
class SandboxValidator {
  static validateScript(scriptContent) {
    const forbiddenPatterns = [
      { pattern: /require\s*\(/, message: 'require() is forbidden' },
      { pattern: /import\s+/, message: 'ESM import is forbidden' },
      { pattern: /\bfs\b.*\b(read|write|mkdir|rmdir|unlink|stat|open)\b/, message: 'Filesystem access is forbidden' },
      { pattern: /\bchild_process\b/, message: 'child_process is forbidden' },
      { pattern: /\bexec\s*\(/, message: 'exec() is forbidden' },
      { pattern: /\bprocess\./, message: 'process access is forbidden' },
      { pattern: /new\s+Function\s*\(/, message: 'new Function() is forbidden' },
      { pattern: /eval\s*\(/, message: 'eval() is forbidden' },
      { pattern: /\bXMLHttpRequest\b/, message: 'Network access is forbidden' },
      { pattern: /\bfetch\s*\(/, message: 'fetch() is forbidden' },
    ];

    for (const { pattern, message } of forbiddenPatterns) {
      if (pattern.test(scriptContent)) {
        logger.warn(`Security violation: ${message}`);
        throw new Error(`Security violation: ${message}`);
      }
    }

    return true;
  }
}

module.exports = { SandboxValidator };