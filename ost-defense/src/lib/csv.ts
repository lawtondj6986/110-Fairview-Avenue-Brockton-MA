/** Minimal RFC 4180 reader: quoted fields, doubled quotes, commas and line breaks inside quotes. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^﻿/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"' && field === "") quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  rows.push(row);
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/** Column headings accepted by the inventory import, keyed by normalised heading. */
export const IMPORT_COLUMNS: Record<string, string> = {
  sku: "sku", name: "name", title: "name", manufacturer: "manufacturer", make: "manufacturer", brand: "manufacturer",
  model: "model", category: "category", type: "firearmType", firearmtype: "firearmType", price: "price",
  quantity: "quantity", qty: "quantity", onhand: "quantity", caliber: "caliber", gauge: "caliber", calibergauge: "caliber",
  action: "action", barrel: "barrelLength", barrellength: "barrelLength", capacity: "capacity", weight: "weight",
  finish: "finish", condition: "condition", summary: "summary", description: "description", upc: "upc",
};

export const IMPORT_TEMPLATE =
  "SKU,Manufacturer,Name,Model,Category,Type,Price,Quantity,Caliber,Action,Barrel length,Capacity,Weight,Finish,Condition,Summary,Description,UPC\r\n" +
  'EX-1001,Example Arms,Example Pistol,EP9,Handguns,Handgun,1299.00,1,9mm Luger,Striker-fired,4 in,10+1,24 oz,Black,New,"One-line summary shown under the title.","Longer description. Delete this example row before importing.",\r\n';
