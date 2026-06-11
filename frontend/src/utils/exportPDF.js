// src/utils/exportPDF.js
import html2pdf from "html2pdf.js";

/**
 * Export a DOM node to a crisp, A4 PDF with proper scaling.
 * - Forces a clean white printable surface (no glass/blur/shadows)
 * - Uses high-resolution canvas
 * - Handles long content (multi-page)
 *
 * @param {HTMLElement} node - The element to capture
 * @param {string} filename - e.g. "NeuraHire_Report.pdf"
 */
export async function exportElementToPDF(node, filename = "NeuraHire_Report.pdf") {
  if (!node) return;

  // ---- 1) Create a clean, printable clone ----
  const clone = node.cloneNode(true);

  // Create a wrapper sized to A4 width so layout is consistent
  const wrapper = document.createElement("div");
  wrapper.style.position = "absolute";
  wrapper.style.left = "-9999px";
  wrapper.style.top = "0";
  wrapper.style.width = "210mm";         // A4 width
  wrapper.style.padding = "16mm";        // inner margins so content isn't cramped
  wrapper.style.background = "#ffffff";  // white printable background
  wrapper.style.color = "#111827";       // dark text for print
  wrapper.style.fontFamily = "'Inter', sans-serif";
  wrapper.style.boxShadow = "none";
  wrapper.style.borderRadius = "0";
  wrapper.style.filter = "none";
  wrapper.style.transform = "none";
  wrapper.appendChild(clone);

  // Remove any animations / transforms that can blur captures
  clone.querySelectorAll("*").forEach((el) => {
    el.style.transform = "none";
    el.style.filter = "none";
    el.style.backdropFilter = "none";
    el.style.boxShadow = "none";
    el.style.background = el.style.background?.includes("linear-gradient")
      ? "#ffffff"
      : el.style.background || "";
    // Ensure text is visible on white
    if (getComputedStyle(el).color === "rgb(243, 244, 246)") {
      el.style.color = "#111827";
    }
  });

  // Enforce page breaks avoiding
  clone.querySelectorAll(".tc-item, .tm-item, .tc-section, .tm-section").forEach(el => {
    el.style.pageBreakInside = "avoid";
    el.style.breakInside = "avoid";
  });

  document.body.appendChild(wrapper);

  const opt = {
    margin:       10, // 10mm margins on all sides
    filename:     filename,
    image:        { type: 'jpeg', quality: 1.0 },
    html2canvas:  { scale: 3, useCORS: true, letterRendering: true, logging: false },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak:    { mode: ['css', 'legacy'] }
  };

  await html2pdf().set(opt).from(wrapper).save();

  // ---- 4) Cleanup ----
  document.body.removeChild(wrapper);
}
