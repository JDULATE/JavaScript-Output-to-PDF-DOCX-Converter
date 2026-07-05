const path = require('path');
const logger = require('../utils/logger');

class FileSelector {
  static async select(filePath) {
    logger.info(`Selecting file: ${filePath}`);

    if (!filePath) {
      throw new Error('No file path provided');
    }

    const resolvedPath = path.resolve(filePath);

    this.validatePath(resolvedPath);

    const ext = path.extname(resolvedPath).toLowerCase();
    if (ext !== '.js') {
      throw new Error(`Invalid file type: expected .js, got ${ext || 'none'}`);
    }

    logger.info(`File validated: ${resolvedPath}`);
    return resolvedPath;
  }

  static validatePath(filePath) {
    const normalized = path.normalize(filePath);

    if (normalized.includes('..')) {
      const baseDir = process.cwd();
      const resolved = path.resolve(baseDir, normalized);
      if (!resolved.startsWith(baseDir)) {
        throw new Error(`Path traversal detected: ${filePath}`);
      }
    }

    const fs = require('fs');
    if (!fs.existsSync(normalized)) {
      throw new Error(`File not found: ${normalized}`);
    }

    const stat = fs.statSync(normalized);
    if (!stat.isFile()) {
      throw new Error(`Path is not a file: ${normalized}`);
    }

    if (stat.size > 10 * 1024 * 1024) {
      throw new Error(`File too large (max 10MB): ${normalized}`);
    }
  }
}

module.exports = FileSelector;