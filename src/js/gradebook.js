// src/js/gradebook.js

const sampleData = [
  { Student: "Ava", "Lab 1": 92, "Lab 2": 85, "Midterm": 79 },
  { Student: "Noah", "Lab 1": 76, "Lab 2": "", "Midterm": 69 },
  { Student: "Mia", "Lab 1": 88, "Lab 2": 90, "Midterm": 93 }
];

const gradebookState = {
  rowHeaders: [],
  colHeaders: [],
  grades: []
};

function parseData(rawData) {
  if (!rawData || rawData.length === 0) return;

  const keys = Object.keys(rawData[0]);
  gradebookState.colHeaders = keys.slice(1);
  gradebookState.rowHeaders = [];
  gradebookState.grades = [];

  rawData.forEach(row => {
    gradebookState.rowHeaders.push(row[keys[0]]);
    const numericRow = [];
    for (let i = 1; i < keys.length; i++) {
      const parsedVal = parseFloat(row[keys[i]]);
      numericRow.push(isNaN(parsedVal) ? null : parsedVal);
    }
    gradebookState.grades.push(numericRow);
  });
}

function getRow(rIndex) {
  return gradebookState.grades[rIndex] || [];
}

function getColumn(cIndex) {
  return gradebookState.grades.map(row => row[cIndex]);
}

function updateGrade(rIndex, cIndex, newValue) {
  const parsedVal = parseFloat(newValue);
  gradebookState.grades[rIndex][cIndex] = isNaN(parsedVal) ? null : parsedVal;
}

function loadGradesAsync() {
  return new Promise((resolve) => {
    setTimeout(() => { resolve(sampleData); }, 200);
  });
}

function loadGradesAsync() {
  return fetch('../data/grades.csv') 
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      return response.text();
    })
    .then(csvText => {
      return parseCSV(csvText);
    })
    .catch(error => {
      console.error("Failed to load grades.csv:", error);
      return []; 
    });
}

// Helper to manually parse CSV text into the array-of-objects format parseData expects
function parseCSV(csvText) {
  const lines = csvText.trim().split('\n');
  if (lines.length === 0) return [];

  const headers = lines[0].split(',').map(h => h.trim());
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(',').map(c => c.trim());
    if (row.length === headers.length) {
      const obj = {};
      headers.forEach((h, index) => {
        obj[h] = row[index];
      });
      data.push(obj);
    }
  }
  
  return data;
}