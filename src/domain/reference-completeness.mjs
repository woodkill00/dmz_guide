export function referenceCompleteness(catalog, artwork = { records: {} }) {
  return catalog.records.map((record) => {
    const local = !!artwork.records?.[record.id]?.assetIds?.length,
      publicImage = !!record.media?.length;
    const missing = [
      !record.description ? "Description" : null,
      !local && !publicImage ? "Artwork" : null,
      record.type === "trait" && record.trait?.cost === null
        ? "Point cost"
        : null,
    ].filter(Boolean);
    const conflict =
      /conflict|contradict/i.test(record.verification || "") ||
      record.relations?.some((r) => /conflict|ambiguous/i.test(r.status || ""));
    return {
      record,
      missing,
      localImage: local,
      publicImage,
      quality: conflict
        ? "conflicting"
        : record.verification === "verified"
          ? "verified"
          : record.verification && record.verification !== "unknown"
            ? "reported"
            : "unknown",
    };
  });
}
