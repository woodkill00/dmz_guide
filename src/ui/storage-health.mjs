export function storageHealthPanel() {
  return `<section class="panel" data-storage-health><h2>Browser storage health</h2><p role="status">Not checked. Storage persistence is separate from downloaded backups.</p><button data-storage-check type="button">Check storage</button><button data-storage-request type="button">Request persistent storage</button></section>`;
}
