const fs = require('fs');
const path = require('path');

// Simple CSV parser that handles quotes
function parseCSV(csvText) {
  const lines = csvText.trim().split('\n');
  const headers = parseLine(lines[0]);
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i]);
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = values[index] || '';
    });
    data.push(obj);
  }
  return data;
}

function parseLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

// Read the CSV file
const csvPath = path.join(__dirname, 'csv', 'is-factions.csv');
fs.readFile(csvPath, 'utf8', (err, data) => {
  if (err) {
    console.error('Error reading file:', err);
    return;
  }

  const parsedData = parseCSV(data);
  console.log('Parsed data length:', parsedData.length);

  // Write to JSON file
  const jsonPath = path.join(__dirname, 'json/is-factions.json');
  fs.writeFile(jsonPath, JSON.stringify(parsedData, null, 2), (err) => {
    if (err) {
      console.error('Error writing JSON file:', err);
      return;
    }
    console.log('Data saved.');
  });
});