import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib";

export type MonthlyLinenSummaryData = {
  reportTitle: string;
  customerName: string;
  department: string;
  fromDate: string;
  toDate: string;
  subtitle: string;
  note?: string;

  deliveryDates: string[];
  deliveryOrderNumbers: string[];

  items: {
    no: number;
    description: string;
    unit: string;
    unitPrice: number;
    quantitiesByDate: number[];
    totalQty: number;
    billableQty: number;
    totalValue: number;
  }[];

  totals: {
    totalPcsPerDay: number[];
    totalValuePerDay: number[];
    sstPercent: number;
    sstPerDay: number[];
    subtotalWithTaxPerDay: number[];
    totalQty: number;
    billableQty: number;
    totalValue: number;
    totalSst: number;
    totalWithTax: number;
  };

  generatedOn: string;
};

const A4_LANDSCAPE: [number, number] = [841.89, 595.28];

type Fonts = {
  regular: PDFFont;
  bold: PDFFont;
};

export async function generateMonthlyLinenSummaryPdf(
  data: MonthlyLinenSummaryData,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fonts: Fonts = {
    regular: await pdfDoc.embedFont(StandardFonts.Helvetica),
    bold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
  };

  const margin = 22;
  const page = pdfDoc.addPage(A4_LANDSCAPE);
  const { width, height } = page.getSize();
  const tableWidth = width - margin * 2;
  const dateColumnCount = data.deliveryDates.length;
  const fixedWidths = {
    no: 22,
    description: 138,
    unit: 34,
    unitPrice: 52,
    totalQty: 42,
    billableQty: 54,
    totalValue: 66,
  };
  const fixedWidth =
    fixedWidths.no +
    fixedWidths.description +
    fixedWidths.unit +
    fixedWidths.unitPrice +
    fixedWidths.totalQty +
    fixedWidths.billableQty +
    fixedWidths.totalValue;
  const dateWidth = (tableWidth - fixedWidth) / dateColumnCount;
  const columnWidths = [
    fixedWidths.no,
    fixedWidths.description,
    fixedWidths.unit,
    fixedWidths.unitPrice,
    ...Array.from({ length: dateColumnCount }, () => dateWidth),
    fixedWidths.totalQty,
    fixedWidths.billableQty,
    fixedWidths.totalValue,
  ];

  let y = height - 34;
  drawCentered(page, data.reportTitle, y, 14, fonts.bold);
  y -= 18;
  drawCentered(page, data.customerName, y, 10, fonts.bold);
  y -= 14;
  drawCentered(page, data.department, y, 9, fonts.regular);
  y -= 14;
  drawCentered(page, `From ${data.fromDate} To ${data.toDate}`, y, 9, fonts.regular);
  y -= 26;
  drawCentered(page, data.subtitle, y, 9, fonts.bold);
  y -= 12;
  if (data.note) {
    drawCentered(page, data.note, y, 7, fonts.regular);
    y -= 10;
  }

  const tableX = margin;
  const headerHeight = 31;
  const itemRowHeight = 20;
  const totalRowHeight = 18;

  drawHeaderRows(page, tableX, y, columnWidths, headerHeight, data, fonts);
  y -= headerHeight;

  for (const item of data.items) {
    drawTableRow(
      page,
      tableX,
      y,
      columnWidths,
      itemRowHeight,
      [
        String(item.no),
        item.description,
        item.unit,
        money(item.unitPrice),
        ...item.quantitiesByDate.map(formatQuantity),
        formatQuantity(item.totalQty),
        formatQuantity(item.billableQty),
        money(item.totalValue),
      ],
      fonts,
      { fontSize: 6.6 },
    );
    y -= itemRowHeight;
  }

  drawTableRow(
    page,
    tableX,
    y,
    columnWidths,
    totalRowHeight,
    [
      "",
      "Total Pcs Per Day",
      "",
      "",
      ...data.totals.totalPcsPerDay.map(formatQuantity),
      formatQuantity(data.totals.totalQty),
      formatQuantity(data.totals.billableQty),
      "",
    ],
    fonts,
    { fontSize: 6.4, boldFirstLabel: true, fill: rgb(0.95, 0.95, 0.95) },
  );
  y -= totalRowHeight;

  drawTableRow(
    page,
    tableX,
    y,
    columnWidths,
    totalRowHeight,
    [
      "",
      "Total Value Per Day",
      "",
      "",
      ...data.totals.totalValuePerDay.map(money),
      "",
      "",
      money(data.totals.totalValue),
    ],
    fonts,
    { fontSize: 6.2, boldFirstLabel: true, fill: rgb(0.95, 0.95, 0.95) },
  );
  y -= totalRowHeight;

  drawTableRow(
    page,
    tableX,
    y,
    columnWidths,
    totalRowHeight,
    [
      "",
      `SST ${data.totals.sstPercent}%`,
      "",
      "",
      ...data.totals.sstPerDay.map(money),
      "",
      "",
      money(data.totals.totalSst),
    ],
    fonts,
    { fontSize: 6.2, boldFirstLabel: true, fill: rgb(0.95, 0.95, 0.95) },
  );
  y -= totalRowHeight;

  drawTableRow(
    page,
    tableX,
    y,
    columnWidths,
    totalRowHeight,
    [
      "",
      "Subtotal W Tax",
      "",
      "",
      ...data.totals.subtotalWithTaxPerDay.map(money),
      "",
      "",
      money(data.totals.totalWithTax),
    ],
    fonts,
    { fontSize: 6.2, boldFirstLabel: true, fill: rgb(0.9, 0.9, 0.9) },
  );

  page.drawText(`Generated On ${data.generatedOn}`, {
    x: margin,
    y: 18,
    size: 7,
    font: fonts.regular,
    color: rgb(0.25, 0.25, 0.25),
  });

  return pdfDoc.save();
}

function drawHeaderRows(
  page: PDFPage,
  x: number,
  y: number,
  columnWidths: number[],
  height: number,
  data: MonthlyLinenSummaryData,
  fonts: Fonts,
) {
  const headers = [
    "No",
    "Description",
    "Unit",
    "Unit Price (RM)",
    ...data.deliveryDates,
    "Total Qty",
    "Billable Qty",
    "Total Value (RM)",
  ];

  let cellX = x;
  for (let index = 0; index < headers.length; index += 1) {
    page.drawRectangle({
      x: cellX,
      y: y - height,
      width: columnWidths[index],
      height,
      borderWidth: 0.5,
      borderColor: rgb(0, 0, 0),
      color: rgb(0.9, 0.9, 0.9),
    });

    const isDateColumn = index >= 4 && index < 4 + data.deliveryDates.length;
    const dateIndex = index - 4;
    const headerText = fitText(headers[index], columnWidths[index] - 3, isDateColumn ? 5.6 : 6.4, fonts.bold);
    const headerWidth = fonts.bold.widthOfTextAtSize(headerText, isDateColumn ? 5.6 : 6.4);
    page.drawText(headerText, {
      x: cellX + Math.max(1.5, (columnWidths[index] - headerWidth) / 2),
      y: y - 12,
      size: isDateColumn ? 5.6 : 6.4,
      font: fonts.bold,
    });

    if (isDateColumn) {
      const doNumber = fitText(data.deliveryOrderNumbers[dateIndex] ?? "", columnWidths[index] - 3, 4.2, fonts.regular);
      const doWidth = fonts.regular.widthOfTextAtSize(doNumber, 4.2);
      page.drawText(doNumber, {
        x: cellX + Math.max(1.5, (columnWidths[index] - doWidth) / 2),
        y: y - 24,
        size: 4.2,
        font: fonts.regular,
      });
    }

    cellX += columnWidths[index];
  }
}

function drawTableRow(
  page: PDFPage,
  x: number,
  y: number,
  columnWidths: number[],
  height: number,
  cells: string[],
  fonts: Fonts,
  options: {
    fontSize: number;
    boldFirstLabel?: boolean;
    fill?: ReturnType<typeof rgb>;
  },
) {
  let cellX = x;

  for (let index = 0; index < cells.length; index += 1) {
    page.drawRectangle({
      x: cellX,
      y: y - height,
      width: columnWidths[index],
      height,
      borderWidth: 0.5,
      borderColor: rgb(0, 0, 0),
      color: options.fill,
    });

    const isDescription = index === 1;
    const isNumeric = index >= 3;
    const font = options.boldFirstLabel && isDescription ? fonts.bold : fonts.regular;
    const text = fitText(cells[index], columnWidths[index] - 4, options.fontSize, font);
    const textWidth = font.widthOfTextAtSize(text, options.fontSize);
    const textX = isNumeric
      ? cellX + columnWidths[index] - textWidth - 2
      : cellX + 2;

    page.drawText(text, {
      x: Math.max(cellX + 2, textX),
      y: y - 13,
      size: options.fontSize,
      font,
    });

    cellX += columnWidths[index];
  }
}

function drawCentered(
  page: PDFPage,
  text: string,
  y: number,
  size: number,
  font: PDFFont,
) {
  const width = page.getWidth();
  const textWidth = font.widthOfTextAtSize(text, size);
  page.drawText(text, {
    x: (width - textWidth) / 2,
    y,
    size,
    font,
  });
}

function formatQuantity(value: number) {
  return value === 0 ? "" : value.toLocaleString();
}

function money(value: number) {
  return value === 0
    ? ""
    : value.toLocaleString("en-MY", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
}

function fitText(text: string, maxWidth: number, fontSize: number, font: PDFFont) {
  if (font.widthOfTextAtSize(text, fontSize) <= maxWidth) {
    return text;
  }

  let fitted = text;
  while (fitted.length > 1 && font.widthOfTextAtSize(`${fitted}...`, fontSize) > maxWidth) {
    fitted = fitted.slice(0, -1);
  }

  return `${fitted}...`;
}
