# Browser PDF Generator

A small standalone TypeScript + Vite project that generates PDFs fully in the browser with [`pdf-lib`](https://pdf-lib.js.org/).

It includes two copy-friendly generator functions:

```ts
generateDeliveryOrderPdf(data): Promise<Uint8Array>
generateMonthlyLinenSummaryPdf(data): Promise<Uint8Array>
```

## Setup

```bash
npm install
npm run dev
```

Open the Vite URL in your browser, then click:

- Generate Delivery Order PDF
- Generate Monthly Summary PDF

You can also test from the browser console:

```ts
openDeliveryOrderPdf()
openMonthlySummaryPdf()
```

## Files

```txt
/src
  generateDeliveryOrderPdf.ts
  generateMonthlyLinenSummaryPdf.ts
  sampleData.ts
  main.ts

index.html
package.json
tsconfig.json
vite.config.ts
README.md
```

## Browser usage

The generator functions return raw PDF bytes as `Uint8Array`.

```ts
const pdfBytes = await generateDeliveryOrderPdf(data);
const blob = new Blob([pdfBytes], { type: "application/pdf" });
const url = URL.createObjectURL(blob);
window.open(url, "_blank");
```

No backend, HTML-to-PDF, existing templates, PDF URLs, or Node-only APIs are used.
