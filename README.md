# Lab 04–06 — Gradebook

## Overview

This Gradebook is an interactive, web-based tool designed for viewing, analyzing, and editing student grades. It dynamically loads assessment data, allows users to select specific students or assignments to view live statistics, and provides a real-time visualization of the grade distribution.
### Features

- Dynamic Data Loading: Fetches and parses student data directly from a local `grades.csv` file using asynchronous JavaScript.

- Interactive Selection: Click on any student name or assessment name to highlight the data and instantly view summary statistics (Count, Mean, Min, Max).

- Inline Editing: Click on any grade cell to edit its value. 

- Data Visualization: Integrates D3.js to generate a dynamic bar chart that displays the relative frequency of letter grades (A, B, C, D, F) for the current selection.

## Directory Structure

```
lab04_06_gradebook_explorer/
├─ README.md
└─ src/
   ├─ pages/
   │  └─ spreadsheet.html
   ├─ css/
   │  └─ spreadsheet.css
   ├─ js/
   │  ├─ spreadsheet.js
   │  ├─ gradebook.js
   │  └─ chart.js
   └─ data/
      └─ grades.csv
```

## How to Run

Because this lab loads grades.csv, you must run a local web server (opening the HTML file directly with file:// will not work with fetch() in most browsers).

### Option 1 
Use the 'Live Server' extension in VSCode.

Then open this in your browser:
```
http://127.0.0.1:5500/pages/spreadsheet.html
```

### Option 2
Run this command in the terminal:
```
python -m http.server 8000
```

Then open:

```
http://localhost:8000/src/pages/spreadsheet.html
```

