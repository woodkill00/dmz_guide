// Independent candidate files only. Drain the current batch before rollback can begin.
export async function buildBatch(values, action) {
  for (let offset = 0; offset < values.length; offset += 8) {
    const results = await Promise.allSettled(
      values
        .slice(offset, offset + 8)
        .map((value) => Promise.resolve().then(() => action(value))),
    );
    const failed = results.find((result) => result.status === "rejected");
    if (failed) throw failed.reason;
  }
}
