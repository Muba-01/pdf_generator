import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export type DeliveryOrderData = {
  doNumber: string;
  date: string;
  customerName: string;
  customerAddress?: string;
  department?: string;
  items: {
    no: number;
    description: string;
    department?: string;
    unit: string;
    quantity: number;
    remarks?: string;
  }[];
  remarks?: string;
  generatedOn?: string;
};

const A4_PORTRAIT: [number, number] = [595.28, 841.89];

export async function generateDeliveryOrderPdf(
  data: DeliveryOrderData,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage(A4_PORTRAIT);
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const { width, height } = page.getSize();
  const margin = 42;
  let y = height - 54;

  const titleWidth = boldFont.widthOfTextAtSize("DELIVERY ORDER", 18);
  page.drawText("DELIVERY ORDER", {
    x: (width - titleWidth) / 2,
    y,
    size: 18,
    font: boldFont,
  });

  y -= 52;
  drawLabelValue("DO No:", data.doNumber, margin, y);
  drawLabelValue("Date:", data.date, width - 220, y);

  y -= 34;
  drawLabelValue("Customer:", data.customerName, margin, y);
  y -= 20;
  drawLabelValue("Address:", data.customerAddress ?? "-", margin, y);
  y -= 20;
  drawLabelValue("Department:", data.department ?? "-", margin, y);

  y -= 34;
  const tableX = margin;
  const tableWidth = width - margin * 2;
  const rowHeight = 26;
  const columnWidths = [30, 190, 72, 56, 66, tableWidth - 30 - 190 - 72 - 56 - 66];
  const headers = ["No", "Description", "Department", "Unit", "Quantity", "Remarks"];

  drawTableRow(tableX, y, columnWidths, rowHeight, headers, true);
  y -= rowHeight;

  for (const item of data.items) {
    drawTableRow(
      tableX,
      y,
      columnWidths,
      rowHeight,
      [
        String(item.no),
        item.description,
        item.department ?? data.department ?? "",
        item.unit,
        item.quantity.toLocaleString(),
        item.remarks ?? "",
      ],
      false,
    );
    y -= rowHeight;
  }

  const totalQuantity = data.items.reduce((sum, item) => sum + item.quantity, 0);
  y -= 20;
  drawLabelValue("Total Quantity:", totalQuantity.toLocaleString(), margin, y);

  y -= 28;
  drawLabelValue("Remarks:", data.remarks ?? "-", margin, y);

  y -= 76;
  page.drawText("Prepared By: ____________________", {
    x: margin,
    y,
    size: 10,
    font: regularFont,
  });
  page.drawText("Received By: ____________________", {
    x: width - 260,
    y,
    size: 10,
    font: regularFont,
  });

  const generatedOn = data.generatedOn ?? new Date().toLocaleString();
  page.drawText(`Generated On: ${generatedOn}`, {
    x: margin,
    y: 42,
    size: 9,
    font: regularFont,
    color: rgb(0.25, 0.25, 0.25),
  });

  return pdfDoc.save();

  function drawLabelValue(label: string, value: string, x: number, rowY: number) {
    page.drawText(label, { x, y: rowY, size: 10, font: boldFont });
    page.drawText(value, {
      x: x + boldFont.widthOfTextAtSize(label, 10) + 8,
      y: rowY,
      size: 10,
      font: regularFont,
      maxWidth: width - x - margin,
    });
  }

  function drawTableRow(
    x: number,
    rowY: number,
    widths: number[],
    height: number,
    cells: string[],
    isHeader: boolean,
  ) {
    let cellX = x;
    const font = isHeader ? boldFont : regularFont;
    const fontSize = 9;

    for (let index = 0; index < cells.length; index += 1) {
      page.drawRectangle({
        x: cellX,
        y: rowY - height,
        width: widths[index],
        height,
        borderWidth: 0.75,
        borderColor: rgb(0, 0, 0),
        color: isHeader ? rgb(0.93, 0.93, 0.93) : undefined,
      });

      const text = fitText(cells[index], widths[index] - 8, fontSize, font);
      page.drawText(text, {
        x: cellX + 4,
        y: rowY - 16,
        size: fontSize,
        font,
      });

      cellX += widths[index];
    }
  }
}

function fitText(
  text: string,
  maxWidth: number,
  fontSize: number,
  font: { widthOfTextAtSize: (text: string, size: number) => number },
) {
  if (font.widthOfTextAtSize(text, fontSize) <= maxWidth) {
    return text;
  }

  let fitted = text;
  while (fitted.length > 1 && font.widthOfTextAtSize(`${fitted}...`, fontSize) > maxWidth) {
    fitted = fitted.slice(0, -1);
  }

  return `${fitted}...`;
}
