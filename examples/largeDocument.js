console.log('=== Large Document Generator ===');
console.log('This script generates content for a 100+ page document.');
console.log('');

for (let chapter = 1; chapter <= 20; chapter++) {
  console.log(`# Chapter ${chapter}: Topic Title`);
  console.log('');

  for (let section = 1; section <= 5; section++) {
    console.log(`## Section ${chapter}.${section}`);
    console.log('');

    for (let paragraph = 1; paragraph <= 4; paragraph++) {
      console.log(`Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. (Chapter ${chapter}, Section ${section}, Paragraph ${paragraph})`);
      console.log('');
    }

    console.log('| ID | Name   | Value  | Status  |');
    console.log('|----|--------|--------|---------|');
    console.log(`| ${chapter * 100 + section * 10 + 1} | Item A | ${Math.round(Math.random() * 1000)} | Active  |`);
    console.log(`| ${chapter * 100 + section * 10 + 2} | Item B | ${Math.round(Math.random() * 1000)} | Pending |`);
    console.log(`| ${chapter * 100 + section * 10 + 3} | Item C | ${Math.round(Math.random() * 1000)} | Active  |`);
    console.log('');
  }
}

console.log('## Summary');
console.log(`Total chapters: 20`);
console.log(`Total sections: 100`);
console.log(`Total paragraphs: 400`);
console.log(`Generated at: ${new Date().toISOString()}`);

return { chapters: 20, sections: 100, paragraphs: 400 };