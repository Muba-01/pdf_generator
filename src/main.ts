import { generateDeliveryOrderPdf } from "./generateDeliveryOrderPdf";
import { generateMonthlyLinenSummaryPdf } from "./generateMonthlyLinenSummaryPdf";
import {
  sampleDeliveryOrderData,
  sampleMonthlySummaryData,
} from "./sampleData";

function openPdfBytes(pdfBytes: Uint8Array) {
  const blob = new Blob([pdfBytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
}

function downloadPdfBytes(pdfBytes: Uint8Array, filename: string) {
  const blob = new Blob([pdfBytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();

  URL.revokeObjectURL(url);
}

async function openDeliveryOrderPdf() {
  const pdfBytes = await generateDeliveryOrderPdf(sampleDeliveryOrderData);
  openPdfBytes(pdfBytes);
}

async function openMonthlySummaryPdf() {
  const pdfBytes = await generateMonthlyLinenSummaryPdf(sampleMonthlySummaryData);
  openPdfBytes(pdfBytes);
}

async function downloadDeliveryOrderPdf() {
  const pdfBytes = await generateDeliveryOrderPdf(sampleDeliveryOrderData);
  downloadPdfBytes(pdfBytes, "delivery-order.pdf");
}

async function downloadMonthlySummaryPdf() {
  const pdfBytes = await generateMonthlyLinenSummaryPdf(sampleMonthlySummaryData);
  downloadPdfBytes(pdfBytes, "monthly-linen-summary.pdf");
}

const app = document.querySelector<HTMLDivElement>("#app");

if (app) {
  app.innerHTML = `
    <section class="page">
      <h1>Browser PDF Generator</h1>
      <p>Generate sample PDFs from structured TypeScript data using pdf-lib.</p>

      <div class="actions">
        <button id="open-delivery-order">Generate Delivery Order PDF</button>
        <button id="open-monthly-summary">Generate Monthly Summary PDF</button>
      </div>

      <div class="actions secondary">
        <button id="download-delivery-order">Download Delivery Order PDF</button>
        <button id="download-monthly-summary">Download Monthly Summary PDF</button>
      </div>
    </section>
  `;

  document
    .querySelector<HTMLButtonElement>("#open-delivery-order")
    ?.addEventListener("click", openDeliveryOrderPdf);
  document
    .querySelector<HTMLButtonElement>("#open-monthly-summary")
    ?.addEventListener("click", openMonthlySummaryPdf);
  document
    .querySelector<HTMLButtonElement>("#download-delivery-order")
    ?.addEventListener("click", downloadDeliveryOrderPdf);
  document
    .querySelector<HTMLButtonElement>("#download-monthly-summary")
    ?.addEventListener("click", downloadMonthlySummaryPdf);
}

(window as any).generateDeliveryOrderPdf = generateDeliveryOrderPdf;
(window as any).generateMonthlyLinenSummaryPdf = generateMonthlyLinenSummaryPdf;
(window as any).sampleDeliveryOrderData = sampleDeliveryOrderData;
(window as any).sampleMonthlySummaryData = sampleMonthlySummaryData;
(window as any).openPdfBytes = openPdfBytes;
(window as any).downloadPdfBytes = downloadPdfBytes;
(window as any).openDeliveryOrderPdf = openDeliveryOrderPdf;
(window as any).openMonthlySummaryPdf = openMonthlySummaryPdf;

const style = document.createElement("style");
style.textContent = `
  body {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    color: #1f2933;
    background: #f4f6f8;
  }

  .page {
    max-width: 760px;
    margin: 56px auto;
    padding: 32px;
    background: #ffffff;
    border: 1px solid #d8dee4;
    border-radius: 8px;
  }

  h1 {
    margin: 0 0 8px;
    font-size: 28px;
  }

  p {
    margin: 0 0 24px;
    color: #52616f;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 12px;
  }

  button {
    border: 1px solid #1f5eff;
    border-radius: 6px;
    background: #1f5eff;
    color: white;
    padding: 10px 14px;
    font-size: 14px;
    cursor: pointer;
  }

  .secondary button {
    background: white;
    color: #1f5eff;
  }
`;
document.head.appendChild(style);
