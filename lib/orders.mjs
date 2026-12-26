const products = [
  "Running shoes",
  "Water bottle",
  "Hiking poles",
  "Ski helmet",
  "Yoga mat",
];
const cities = ["Prague", "Brno", "Olomouc", "Pilsen"];
const statuses = ["Delivered", "Dispatched", "Awaiting payment"];
const dates = [19, 30, 23, 41, 27, 42, 38, 48, 32, 55, 49, 76].flatMap((n, i) =>
  Array.from({ length: Math.round(n / 2) }, () => i),
);
const rows = dates.map((period, index) => {
  const product = (index * 7 + Math.floor(index / 8)) % 5;
  const date = new Date(
    Date.UTC(
      2026,
      6 + Math.floor(period / 2),
      1 + (period % 2) * 15 + (index % 14),
    ),
  );
  return {
    id: "S-" + (1001 + index),
    date: date.toISOString().slice(0, 10),
    category: ["Running", "Cycling", "Hiking", "Winter sports", "Fitness"][
      product
    ],
    subject: products[product],
    amount: [2290, 360, 1400, 2900, 640][product] * (1 + (index % 3)),
    location: cities[(index + Math.floor(index / 7)) % cities.length],
    status: statuses[Math.min(2, Math.floor((index % 10) / 4))],
    detail: "Sample order",
  };
});
export const source = {
  orders: {
    rows,
    statuses,
    name: "Orders",
    records: "Orders",
    subject: "Product",
    statusLabel: "Status",
  },
};
export const periods = Array.from({ length: 12 }, (_, i) =>
  rows.filter((_, index) => dates[index] === i),
);

// Fictional records with a common shape for the six data widgets.
function sample(prefix, name, subject, count, labels, groups, stages, prices) {
  const rows = Array.from({ length: count }, (_, i) => {
    const j = (i * 17 + Math.floor(i / 11)) % labels.length;
    return {
      id: prefix + "-" + (1001 + i),
      date: new Date(Date.UTC(2026, 6 + (i % 6), 1 + ((i * 13) % 28)))
        .toISOString()
        .slice(0, 10),
      category: groups[j],
      subject: labels[j],
      amount: prices[j] * (1 + (i % 3)),
      location: cities[(i + Math.floor(i / 5) + Math.floor(i / 21)) % 4],
      status: stages[(i + Math.floor(i / 7)) % stages.length],
      detail: "Fictional record " + (i + 1),
    };
  });
  return {
    name,
    records: name,
    subject,
    rows,
    statuses: stages,
    statusLabel: "Status",
  };
}
export const datasets = {
  ...source,
  visits: sample(
    "V",
    "Clinic visits",
    "Procedure",
    480,
    ["Dental exam", "Vaccination", "Ultrasound", "Blood panel", "Surgery"],
    ["Dentistry", "Prevention", "Imaging", "Lab", "Surgery"],
    ["Booked", "Completed", "Cancelled"],
    [650, 480, 1300, 890, 4200],
  ),
  inspections: sample(
    "I",
    "Inspections",
    "Equipment",
    360,
    ["Lift", "Compressor", "Fire door", "Boiler", "Generator"],
    ["Lifting", "Pressure", "Fire safety", "Heating", "Electrical"],
    ["Scheduled", "Passed", "Overdue"],
    [1150, 680, 320, 1590, 920],
  ),
  receipts: sample(
    "R",
    "Receipts",
    "Supplier",
    960,
    ["Metro", "Freshbox", "Print Co", "Fuel One", "City Rail"],
    ["Office", "Food", "Office", "Fuel", "Travel"],
    ["Submitted", "Approved", "Reimbursed"],
    [720, 240, 470, 800, 195],
  ),
  assets: sample(
    "A",
    "Assets",
    "Asset",
    240,
    ["Forklift", "Monitor", "Router", "Drill", "Van"],
    ["Warehouse", "IT", "IT", "Tools", "Fleet"],
    ["Active", "In service", "Retired"],
    [64000, 4600, 2340, 1990, 190000],
  ),
};
