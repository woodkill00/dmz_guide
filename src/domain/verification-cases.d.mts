export interface VerificationSubjectRef {
  owner: string;
  packId?: string;
  collection: string;
  recordId: string;
  mapId?: string;
  floorId?: string;
  variantId?: string;
}
export function subjectKey(ref: VerificationSubjectRef): string;
export function verificationHref(
  subject: VerificationSubjectRef | string,
  field?: string,
): string;
