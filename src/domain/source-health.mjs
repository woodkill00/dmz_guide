export function sourceHealth(
  pack,
  log,
  { queued = 0, complete = null, error = false } = {},
) {
  const sources = pack.sources ?? [];
  return {
    sources: sources.slice(0, 20).map((source) => ({
      id: source.id,
      title: source.title,
      reviewedAt: Number.isFinite(Date.parse(source.reviewedAt))
        ? source.reviewedAt
        : null,
      capturedAt: Number.isFinite(Date.parse(source.provenance?.captureDate))
        ? source.provenance.captureDate
        : null,
    })),
    total: sources.length,
    queued,
    complete,
    reviews: error
      ? "unavailable"
      : log?.packId === pack.id
        ? `${log.entries.length} recorded decisions`
        : "unknown",
    liveCheck: "No current provider check recorded in this catalog view",
  };
}
