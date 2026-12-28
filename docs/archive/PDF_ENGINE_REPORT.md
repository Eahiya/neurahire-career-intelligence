# PDF Engine Upgrade Report

## The Challenge
The legacy PDF export relied on `html2canvas` generating a massive image that was manually sliced. This resulted in horrible visual clipping right through the middle of text lines on multi-page resumes.

## The Solution
Upgraded `exportPDF.js` to utilize the modern `html2pdf.js` library.
* **Intelligent CSS Parsing**: The library respects `page-break-inside: avoid;`, ensuring that sections (`.tc-section`, `.tm-item`) are shifted cleanly to the next A4 sheet rather than being sawed in half.
* **Quality Scaling**: Leveraged high-scale configuration (`scale: 3`) mapped directly to standard JS PDF rendering limits for pristine vector-like text clarity without SVG overhead.

This guarantees that "What the user sees in the Preview Pane is exactly what prints."
