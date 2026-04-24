import type { DeliveryOrderData } from "./generateDeliveryOrderPdf";
import type { MonthlyLinenSummaryData } from "./generateMonthlyLinenSummaryPdf";

export const sampleDeliveryOrderData: DeliveryOrderData = {
  doNumber: "DO-2026-0302",
  date: "02-Mar-2026",
  customerName: "The RuMa Hotel and Residences",
  customerAddress: "7 Jalan Kia Peng, Kuala Lumpur, Malaysia",
  department: "IRD",
  items: [
    {
      no: 1,
      description: "RUMA-IRD-NW-COASTER",
      department: "IRD",
      unit: "PCS",
      quantity: 120,
      remarks: "Clean",
    },
    {
      no: 2,
      description: "RUMA-IRD-NW-COCKTAIL NAPKIN",
      department: "IRD",
      unit: "PCS",
      quantity: 180,
      remarks: "Clean",
    },
    {
      no: 3,
      description: "RUMA-IRD-NW-GLASS CLOTH",
      department: "IRD",
      unit: "PCS",
      quantity: 95,
      remarks: "Clean",
    },
    {
      no: 4,
      description: "RUMA-IRD-NW-TABLE CLOTH",
      department: "IRD",
      unit: "PCS",
      quantity: 35,
      remarks: "Clean",
    },
  ],
  remarks: "Delivered quantity includes regular linen supply for IRD.",
  generatedOn: "8/4/2026 3:51:58 PM",
};

const deliveryDates = [
  "02-Mar",
  "04-Mar",
  "07-Mar",
  "08-Mar",
  "10-Mar",
  "11-Mar",
  "14-Mar",
  "16-Mar",
  "17-Mar",
  "18-Mar",
  "20-Mar",
  "23-Mar",
  "25-Mar",
  "28-Mar",
  "30-Mar",
];

const deliveryOrderNumbers = [
  "DO-260302",
  "DO-260304",
  "DO-260307",
  "DO-260308",
  "DO-260310",
  "DO-260311",
  "DO-260314",
  "DO-260316",
  "DO-260317",
  "DO-260318",
  "DO-260320",
  "DO-260323",
  "DO-260325",
  "DO-260328",
  "DO-260330",
];

const rawMonthlyItems = [
  {
    no: 1,
    description: "RUMA-IRD-NW-COASTER",
    unit: "PCS",
    unitPrice: 0.2,
    quantitiesByDate: [120, 100, 90, 110, 100, 130, 115, 90, 105, 125, 100, 110, 120, 95, 105],
  },
  {
    no: 2,
    description: "RUMA-IRD-NW-COCKTAIL NAPKIN",
    unit: "PCS",
    unitPrice: 0.35,
    quantitiesByDate: [180, 160, 150, 170, 165, 190, 175, 155, 160, 180, 150, 165, 170, 155, 160],
  },
  {
    no: 3,
    description: "RUMA-IRD-NW-GLASS CLOTH",
    unit: "PCS",
    unitPrice: 0.45,
    quantitiesByDate: [95, 90, 85, 88, 92, 100, 96, 84, 90, 98, 87, 92, 94, 86, 91],
  },
  {
    no: 4,
    description: "RUMA-IRD-NW-NAPKIN",
    unit: "PCS",
    unitPrice: 0.5,
    quantitiesByDate: [220, 210, 190, 205, 215, 230, 225, 200, 210, 235, 195, 205, 215, 198, 208],
  },
  {
    no: 5,
    description: "RUMA-IRD-NW-PLACE MAT",
    unit: "PCS",
    unitPrice: 0.4,
    quantitiesByDate: [140, 130, 125, 135, 138, 145, 142, 128, 132, 144, 126, 136, 139, 130, 134],
  },
  {
    no: 6,
    description: "RUMA-IRD-NW-SERVICE CLOTH",
    unit: "PCS",
    unitPrice: 0.55,
    quantitiesByDate: [70, 65, 60, 68, 66, 75, 72, 64, 67, 74, 63, 69, 71, 62, 68],
  },
  {
    no: 7,
    description: "RUMA-IRD-NW-TABLE CLOTH",
    unit: "PCS",
    unitPrice: 1.2,
    quantitiesByDate: [35, 30, 28, 32, 34, 38, 36, 31, 33, 37, 29, 32, 35, 30, 33],
  },
  {
    no: 8,
    description: "RUMA-IRD-NW-WIPING CLOTH",
    unit: "PCS",
    unitPrice: 0.3,
    quantitiesByDate: [90, 85, 80, 88, 86, 95, 92, 82, 87, 94, 81, 89, 91, 83, 88],
  },
];

const items = rawMonthlyItems.map((item) => {
  const totalQty = item.quantitiesByDate.reduce((sum, quantity) => sum + quantity, 0);
  const billableQty = totalQty;
  const totalValue = billableQty * item.unitPrice;

  return {
    ...item,
    totalQty,
    billableQty,
    totalValue,
  };
});

const totalPcsPerDay = deliveryDates.map((_, dateIndex) =>
  items.reduce((sum, item) => sum + item.quantitiesByDate[dateIndex], 0),
);

const totalValuePerDay = deliveryDates.map((_, dateIndex) =>
  items.reduce(
    (sum, item) => sum + item.quantitiesByDate[dateIndex] * item.unitPrice,
    0,
  ),
);

const sstPercent = 8;
const sstPerDay = totalValuePerDay.map((value) => value * (sstPercent / 100));
const subtotalWithTaxPerDay = totalValuePerDay.map(
  (value, index) => value + sstPerDay[index],
);
const totalQty = items.reduce((sum, item) => sum + item.totalQty, 0);
const billableQty = items.reduce((sum, item) => sum + item.billableQty, 0);
const totalValue = items.reduce((sum, item) => sum + item.totalValue, 0);
const totalSst = totalValue * (sstPercent / 100);

export const sampleMonthlySummaryData: MonthlyLinenSummaryData = {
  reportTitle: "Linen Summary Report",
  customerName: "The RuMa Hotel and Residences",
  department: "IRD",
  fromDate: "1/3/2026",
  toDate: "31/3/2026",
  subtitle: "Delivered Quantity",
  note: "(Including rewash)",
  deliveryDates,
  deliveryOrderNumbers,
  items,
  totals: {
    totalPcsPerDay,
    totalValuePerDay,
    sstPercent,
    sstPerDay,
    subtotalWithTaxPerDay,
    totalQty,
    billableQty,
    totalValue,
    totalSst,
    totalWithTax: totalValue + totalSst,
  },
  generatedOn: "8/4/2026 3:51:58 PM",
};
