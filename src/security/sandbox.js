const logger = require('../utils/logger');

function createSandbox() {
  return {
    console: undefined,

    require: null,

    process: undefined,

    global: undefined,

    setTimeout: (fn, ms) => {
      if (ms > 30000) {
        throw new Error('Timeout exceeds maximum allowed (30s)');
      }
      return setTimeout(fn, ms);
    },

    setInterval: () => {
      throw new Error('setInterval is not allowed in sandbox');
    },

    setImmediate: (fn) => setImmediate(fn),

    clearTimeout: (id) => clearTimeout(id),
    clearInterval: (id) => clearInterval(id),
    clearImmediate: (id) => clearImmediate(id),

    Math,
    Date,
    JSON,
    String,
    Number,
    Boolean,
    Array,
    Object,
    Map,
    Set,
    RegExp,
    Error,
    Promise,

    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURI,
    encodeURIComponent,
    decodeURI,
    decodeURIComponent,

    Buffer: undefined,
    URL: undefined,
  };
}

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

module.exports = { createSandbox, SandboxValidator };