export const choices = {
  group: ["category", "location", "status"],
  measure: ["amount", "count"],
  view: ["chart", "board", "table"],
  sort: ["newest", "oldest", "highest", "lowest", "name"],
  city: ["all", "Prague", "Brno", "Olomouc", "Pilsen"],
};
export const allowed = (value) =>
  Boolean(
    value &&
    typeof value === "object" &&
    Object.keys(value).length === Object.keys(choices).length &&
    Object.entries(choices).every(([key, options]) =>
      options.includes(value[key]),
    ),
  );

export function layout(plan, name = "Orders") {
  if (!allowed(plan)) throw new Error("Unsupported layout.");
  const { view, measure, sort, group, city } = plan;
  const label = measure === "amount" ? "Value" : "Count";
  const dimension = {
    category: "category",
    location: "city",
    status: "status",
  }[group];
  return [
    [
      "DataFilters",
      "Filter " + name.toLowerCase(),
      { location: city, month: "all", query: "" },
    ],
    ["DataMetrics", name + " summary", {}],
    ...(view === "board"
      ? [["DataBoard", name + " by " + dimension, { group }]]
      : view === "chart"
        ? [
            ["DataTrend", label + " by month", { measure }],
            ["DataBars", label + " by " + dimension, { group, measure }],
          ]
        : []),
    ["DataGrid", name, { pageSize: "5", sort }],
  ];
}
