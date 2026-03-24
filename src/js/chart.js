// src/js/chart.js


function getLetterGrade(grade) {
  if (grade >= 90) return 'A';
  if (grade >= 80) return 'B';
  if (grade >= 70) return 'C';
  if (grade >= 60) return 'D';
  return 'F';
}

// Compute frequencies for A, B, C, D, F 
function calculateFrequencies(numericGrades) {
  // Filter out any nulls or invalid text entries before counting
  const validGrades = numericGrades.filter(g => g !== null && !isNaN(g));
  const total = validGrades.length;
  
  const freqs = { A: 0, B: 0, C: 0, D: 0, F: 0 };

  if (total === 0) return freqs;

  // Tally up the occurrences
  validGrades.forEach(grade => {
    const letter = getLetterGrade(grade);
    freqs[letter]++;
  });

  // Normalize to a value between 0 and 1
  for (let key in freqs) {
    freqs[key] = freqs[key] / total;
  }

  return freqs;
}


function drawChart(numericGrades) {
  const container = d3.select("#chart-container");
// replace previous chart
  container.selectAll("*").remove(); 

  const validGrades = numericGrades.filter(g => g !== null && !isNaN(g));
  if (validGrades.length === 0) {
    container.append("p")
             .attr("class", "placeholder-text")
             .text("No valid data to graph.");
    return;
  }

  const freqs = calculateFrequencies(validGrades);
  
  // Convert dictionary to an array for D3 data binding
  const data = Object.keys(freqs).map(key => ({ letter: key, value: freqs[key] }));

  // D3 Chart Dimensions & Margins
  const width = container.node().getBoundingClientRect().width || 400;
  const height = 250;
  const margin = { top: 20, right: 20, bottom: 30, left: 45 };

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height);
 
  const x = d3.scaleBand()
    .domain(data.map(d => d.letter))
    .range([margin.left, width - margin.right])
    .padding(0.15);

  const y = d3.scaleLinear()
    .domain([0, 1]) // Fixed from 0 to 1
    .range([height - margin.bottom, margin.top]);

  // Draw Bars
  svg.append("g")
    .attr("fill", "#6c8ebf")
    .selectAll("rect")
    .data(data)
    .join("rect")
    .attr("x", d => x(d.letter))
    .attr("y", d => y(d.value))
    .attr("height", d => y(0) - y(d.value))
    .attr("width", x.bandwidth());

  // Add X Axis Labels
  svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x))
    .attr("font-size", "14px");

  // Add Y Axis Labels
  svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(5, "%"));
}