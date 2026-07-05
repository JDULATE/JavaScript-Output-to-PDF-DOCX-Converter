const data = [
  { name: 'Alice', age: 30, city: 'New York' },
  { name: 'Bob', age: 25, city: 'San Francisco' },
  { name: 'Charlie', age: 35, city: 'London' },
  { name: 'Diana', age: 28, city: 'Tokyo' },
];

console.log('# Employee Report');
console.log('');
console.log('| Name    | Age | City           |');
console.log('|---------|-----|----------------|');
data.forEach(row => {
  console.log(`| ${row.name.padEnd(7)} | ${row.age.toString().padEnd(3)} | ${row.city.padEnd(14)} |`);
});

console.log('');
console.log('## Summary');
console.log(`Total employees: ${data.length}`);
console.log(`Average age: ${(data.reduce((sum, r) => sum + r.age, 0) / data.length).toFixed(1)}`);

return JSON.stringify({ total: data.length, averageAge: data.reduce((sum, r) => sum + r.age, 0) / data.length }, null, 2);