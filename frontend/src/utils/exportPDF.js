// src/utils/exportPDF.js
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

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

  document.body.appendChild(wrapper);

  // ---- 2) Render to a high-res canvas ----
  const canvas = await html2canvas(wrapper, {
    scale: 3,            // crisp text
    useCORS: true,
    backgroundColor: "#ffffff",
    scrollY: 0,
    logging: false,
    windowWidth: wrapper.scrollWidth,
  });

  // ---- 3) Paginate to A4 ----
  const imgData = canvas.toDataURL("image/jpeg", 1.0);
  const pdf = new jsPDF("p", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();     // ~210
  const pageHeight = pdf.internal.pageSize.getHeight();   // ~297

  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  // If content fits one page
  if (imgHeight <= pageHeight) {
    pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, imgHeight, undefined, "FAST");
  } else {
    // Multi-page: draw slices of the tall image
    let remaining = imgHeight;
    let yOffsetPx = 0; // how far down the source image we are (in px)
    const pxPerMm = canvas.height / imgHeight; // convert mm back to px

    while (remaining > 0) {
      // Create a page-sized slice canvas
      const sliceCanvas = document.createElement("canvas");
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = Math.min(
        Math.round(pageHeight * pxPerMm),
        canvas.height - yOffsetPx
      );
      const ctx = sliceCanvas.getContext("2d");
      ctx.drawImage(
        canvas,
        0,
        yOffsetPx,
        sliceCanvas.width,
        sliceCanvas.height,
        0,
        0,
        sliceCanvas.width,
        sliceCanvas.height
      );

      const sliceData = sliceCanvas.toDataURL("image/jpeg", 1.0);
      if (yOffsetPx === 0) {
        pdf.addImage(sliceData, "JPEG", 0, 0, imgWidth, (sliceCanvas.height / pxPerMm), undefined, "FAST");
      } else {
        pdf.addPage();
        pdf.addImage(sliceData, "JPEG", 0, 0, imgWidth, (sliceCanvas.height / pxPerMm), undefined, "FAST");
      }

      yOffsetPx += sliceCanvas.height;
      remaining -= (sliceCanvas.height / pxPerMm);
    }
  }

  pdf.save(filename);

  // ---- 4) Cleanup ----
  document.body.removeChild(wrapper);
}
