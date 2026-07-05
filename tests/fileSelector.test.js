const path = require('path');
const fs = require('fs');
const FileSelector = require('../src/core/fileSelector');

describe('FileSelector', () => {
  const testJsPath = path.join(__dirname, '..', 'examples', 'report.js');
  const tempDir = path.join(__dirname, '..', 'testfiles');
  const tempBadPath = path.join(tempDir, 'notjs.txt');

  beforeAll(() => {
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
    fs.writeFileSync(tempBadPath, 'this is not js', 'utf-8');
  });

  afterAll(() => {
    if (fs.existsSync(tempBadPath)) fs.unlinkSync(tempBadPath);
    if (fs.existsSync(tempDir)) fs.rmdirSync(tempDir);
  });

  test('should accept valid .js file', async () => {
    const result = await FileSelector.select(testJsPath);
    expect(result).toBe(path.resolve(testJsPath));
  });

  test('should reject non-.js file', async () => {
    await expect(FileSelector.select(tempBadPath)).rejects.toThrow(/Invalid file type/);
  });

  test('should reject non-existent file', async () => {
    await expect(FileSelector.select('/nonexistent/foo.js')).rejects.toThrow(/File not found/);
  });

  test('should reject empty path', async () => {
    await expect(FileSelector.select('')).rejects.toThrow(/No file path/);
    await expect(FileSelector.select(null)).rejects.toThrow(/No file path/);
  });
});