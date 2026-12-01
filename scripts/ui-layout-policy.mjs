const identity = (d) =>
  JSON.stringify([d.file, d.selector, d.property, d.value]);
export function assertStylesheetBudgets(sheets, historicalMaximum, additions) {
  let historicalBytes = 0;
  let addedBytes = 0;
  for (const sheet of sheets) {
    if (Object.hasOwn(additions, sheet.file)) {
      if (sheet.bytes > additions[sheet.file])
        throw Error(`CSS feature budget exceeded: ${sheet.file}`);
      addedBytes += sheet.bytes;
    } else historicalBytes += sheet.bytes;
  }
  if (historicalBytes > historicalMaximum)
    throw Error("CSS historical source byte budget exceeded");
  return {
    historicalBytes,
    addedBytes,
    totalBytes: historicalBytes + addedBytes,
  };
}
export function unapprovedLayoutDeclarations(sheets, ledger) {
  const approved = new Set(ledger.entries.map(identity));
  return sheets
    .flatMap((s) =>
      s.rawLayoutDeclarations
        .filter(
          (d) => !(d.value.includes("calc(") && d.value.includes("var(--ui-")),
        )
        .map((d) => ({ ...d, file: s.file })),
    )
    .filter((d) => !approved.has(identity(d)));
}
