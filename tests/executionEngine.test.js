const path = require('path');
const ExecutionEngine = require('../src/core/executionEngine');

describe('ExecutionEngine', () => {
  const engine = new ExecutionEngine();

  test('should execute script and capture console.log', async () => {
    const filePath = path.join(__dirname, '..', 'examples', 'report.js');
    const result = await engine.execute(filePath);

    expect(result.consoleOutput).toBeDefined();
    expect(result.consoleOutput.length).toBeGreaterThan(0);
    expect(result.output).toContain('# Employee Report');
    expect(result.error).toBeNull();
  });

  test('should capture return value', async () => {
    const filePath = path.join(__dirname, '..', 'examples', 'report.js');
    const result = await engine.execute(filePath);

    expect(result.returnValue).toBeDefined();
    expect(typeof result.returnValue).toBe('string');
    const parsed = JSON.parse(result.returnValue);
    expect(parsed).toHaveProperty('total');
    expect(parsed).toHaveProperty('averageAge');
  });

  test('should capture HTML output', async () => {
    const filePath = path.join(__dirname, '..', 'examples', 'htmlReport.js');
    const result = await engine.execute(filePath);

    expect(result.html).toBeDefined();
    expect(result.html).toContain('<!DOCTYPE html>');
    expect(result.html).toContain('<table>');
  });

  test('should handle large scripts', async () => {
    const filePath = path.join(__dirname, '..', 'examples', 'largeDocument.js');
    const result = await engine.execute(filePath);

    expect(result.output).toBeDefined();
    expect(result.output).toContain('Chapter 1');
    expect(result.output).toContain('Chapter 20');
  });

  test('should capture execution errors', async () => {
    const fs = require('fs');
    const tempFile = path.join(__dirname, '..', 'testfiles', 'error.js');
    const dir = path.dirname(tempFile);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(tempFile, "throw new Error('Test error');", 'utf-8');

    const result = await engine.execute(tempFile);

    expect(result.error).toBeDefined();
    expect(result.error.message).toContain('Test error');

    fs.unlinkSync(tempFile);
  });
});