const { createSandbox, SandboxValidator } = require('../src/security/sandbox');

describe('Sandbox', () => {
  test('should not allow require()', () => {
    const sandbox = createSandbox();
    expect(sandbox.require).toBeNull();
  });

  test('should not allow process access', () => {
    const sandbox = createSandbox();
    expect(sandbox.process).toBeUndefined();
  });

  test('should not allow fs access', () => {
    const sandbox = createSandbox();
    expect(sandbox.Buffer).toBeUndefined();
  });

  test('should have basic globals', () => {
    const sandbox = createSandbox();
    expect(sandbox.Math).toBe(Math);
    expect(sandbox.JSON).toBe(JSON);
    expect(sandbox.Promise).toBe(Promise);
  });
});

describe('SandboxValidator', () => {
  test('should reject require()', () => {
    expect(() => SandboxValidator.validateScript("require('fs')")).toThrow(/forbidden/);
  });

  test('should reject eval()', () => {
    expect(() => SandboxValidator.validateScript('eval("console.log(1)")')).toThrow(/forbidden/);
  });

  test('should reject import statement', () => {
    expect(() => SandboxValidator.validateScript("import fs from 'fs'")).toThrow(/forbidden/);
  });

  test('should reject fetch()', () => {
    expect(() => SandboxValidator.validateScript("fetch('http://example.com')")).toThrow(/forbidden/);
  });

  test('should reject process.env', () => {
    expect(() => SandboxValidator.validateScript('process.env.HOME')).toThrow(/forbidden/);
  });

  test('should accept safe scripts', () => {
    expect(() => SandboxValidator.validateScript("console.log('hello'); return 42;")).not.toThrow();
  });

  test('should accept safe scripts using allowed globals', () => {
    expect(() => SandboxValidator.validateScript("const arr = [1,2,3]; return arr.map(x => x * 2);")).not.toThrow();
  });

  test('should reject child_process', () => {
    expect(() => SandboxValidator.validateScript("require('child_process').exec('ls')")).toThrow(/forbidden/);
  });
});