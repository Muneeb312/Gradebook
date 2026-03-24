// src/js/spreadsheet.js

// Current selection
let currentSelection = { type: null, index: null, name: null };

$(document).ready(function() {
  loadGradesAsync().then(data => {
    parseData(data);
    renderTable();
  });
});

function renderTable() {
  const $container = $('#table-container').empty();
  const $table = $('<table>');

  // 1. Create Header Row
  const $thead = $('<thead>');
  const $headerRow = $('<tr>').append($('<th>').text('Student'));

  gradebookState.colHeaders.forEach((colName, cIndex) => {
    const $th = $('<th>').text(colName);
    // Bind jQuery click event for column selection
    $th.on('click', () => selectColumn(cIndex, colName));
    $headerRow.append($th);
  });
  
  $thead.append($headerRow);
  $table.append($thead);

  // 2. Create Data Rows
  const $tbody = $('<tbody>');
  
  gradebookState.rowHeaders.forEach((studentName, rIndex) => {
    const $tr = $('<tr>');
    
    // Row Header (Student Name)
    const $th = $('<th>').text(studentName);
    // Bind jQuery click event for row selection
    $th.on('click', () => selectRow(rIndex, studentName));
    $tr.append($th);

    // Grade Cells
    const studentGrades = getRow(rIndex);
    studentGrades.forEach((grade, cIndex) => {
      const $td = $('<td>')
        .addClass('grade-cell')
        .attr('data-row', rIndex)
        .attr('data-col', cIndex)
        .text(grade !== null ? grade : '-');
      $tr.append($td);
    });

    $tbody.append($tr);
  });

  $table.append($tbody);
  $container.append($table);
  
  // Attach editing listeners after the table is generated
  bindEditingEvents();
}

function deselectAll() {
  $('.grade-cell').removeClass('selected');
}

function selectRow(rowIndex, studentName) {
  deselectAll();
  $(`.grade-cell[data-row='${rowIndex}']`).addClass('selected');
  
  currentSelection = { type: 'row', index: rowIndex, name: studentName };
  updateSummaryPanel();
}

function selectColumn(colIndex, colName) {
  deselectAll();
  $(`.grade-cell[data-col='${colIndex}']`).addClass('selected');
  
  currentSelection = { type: 'col', index: colIndex, name: colName };
  updateSummaryPanel();
}

// --- Summary Panel & Chart Logic ---

function updateSummaryPanel() {
  if (!currentSelection.type) return;

  const data = currentSelection.type === 'row' 
    ? getRow(currentSelection.index) 
    : getColumn(currentSelection.index);
    
  const title = currentSelection.type === 'row' 
    ? `Row: ${currentSelection.name}` 
    : `Column: ${currentSelection.name}`;

  // Filter out missing/invalid values for accurate summaries
  const validGrades = data.filter(val => val !== null && !isNaN(val));

  if (validGrades.length === 0) {
    $('#summary-text').html(`<strong>${title}</strong><br>No valid numeric data.`);
    if (typeof drawChart === 'function') drawChart([]); 
    return;
  }

  // Calculate stats
  const count = validGrades.length;
  const sum = validGrades.reduce((a, b) => a + b, 0);
  const mean = (sum / count).toFixed(1);
  const min = Math.min(...validGrades);
  const max = Math.max(...validGrades);

  // Update HTML
  $('#summary-text').html(`
    <strong>${title}</strong><br>
    Count: ${count}<br>
    Mean: ${mean}<br>
    Min: ${min} | Max: ${max}
  `);

  if (typeof drawChart === 'function') {
    drawChart(data);
  }
}

// --- Editable Cells Logic ---

function bindEditingEvents() {
  $('#table-container').on('click', '.grade-cell:not(.editing)', function() {
    const $cell = $(this);
    $cell.addClass('editing');
    
    // Get current value
    const currentVal = $cell.text().trim();
    const cleanVal = currentVal === '-' ? '' : currentVal;

    // Create an input field
    const $input = $('<input type="text" class="edit-input">').val(cleanVal);
    
    $cell.empty().append($input);
    $input.trigger('focus');

    $input.on('keypress', function(e) {
      if (e.which === 13) { // 13 is the 'enter' key code
        saveCellData($cell, $(this).val());
      }
    });

    // Save if the user clicks away
    $input.on('blur', function() {
      saveCellData($cell, $(this).val());
    });
  });
}

function saveCellData($cell, newVal) {
  if (!$cell.hasClass('editing')) return;
  
  const rIndex = $cell.data('row');
  const cIndex = $cell.data('col');

  // 1. Update the underlying data array (in gradebook.js)
  updateGrade(rIndex, cIndex, newVal);

  // 2. Update the UI text
  $cell.removeClass('editing');
  const parsedVal = parseFloat(newVal);
  $cell.text(isNaN(parsedVal) ? '-' : parsedVal);

  // 3. Refresh the summary panel and chart
  updateSummaryPanel();
}