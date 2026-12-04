/** Bounded presentation only; route membership and source records stay with their owner. */
export function candidateWindow<T>(
  records: readonly T[],
  requestedPage: number,
  size = 40,
) {
  if (!Number.isSafeInteger(size) || size < 1 || size > 100)
    throw Error("Invalid candidate window size");
  const pages = Math.max(1, Math.ceil(records.length / size));
  const page = Math.max(
      0,
      Math.min(
        Number.isSafeInteger(requestedPage) ? requestedPage : 0,
        pages - 1,
      ),
    ),
    start = page * size;
  return {
    rows: records.slice(start, start + size),
    page,
    pages,
    start,
    total: records.length,
  };
}
