import fs from "fs";

export function exportJSON(data) {
  return JSON.stringify(data, null, 2);
}

export function exportCSV(data) {
  const headers = Object.keys(data[0]).join(",");
  const rows = data.map(d => Object.values(d).join(","));
  return [headers, ...rows].join("\n");
}
