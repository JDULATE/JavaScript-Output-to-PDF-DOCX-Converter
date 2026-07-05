const fs = require('fs');
const path = require('path');

const testDir = path.join(__dirname, 'test_outputs');
if (!fs.existsSync(testDir)) {
  fs.mkdirSync(testDir, { recursive: true });
}

beforeEach(() => {
  const files = fs.readdirSync(testDir);
  files.forEach(f => fs.unlinkSync(path.join(testDir, f)));
});

afterAll(() => {
  if (fs.existsSync(testDir)) {
    const files = fs.readdirSync(testDir);
    files.forEach(f => fs.unlinkSync(path.join(testDir, f)));
    fs.rmdirSync(testDir);
  }
});

module.exports = { testDir };