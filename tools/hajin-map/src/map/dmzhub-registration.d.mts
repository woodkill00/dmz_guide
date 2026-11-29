export const domainVersion: string;
export const reviewedProofDigest: string;
export function reviewedDomain(text: string): {
  proof: any;
  hull: number[][];
  matrix: number[][];
  fitCount: number;
  holdoutCount: number;
  insideHoldouts: number;
  rms: number;
  maxError: number;
  supportMax: number;
};
export function project(point: number[], matrix: number[][]): number[];
export function frameDescriptor(metadata: any): any;
export function sameDescriptor(a: unknown, b: unknown): boolean;
export function containsGeometry(row: any, hull: number[][]): boolean;
export function validateDMZHubCapture(capture: any): {
  mapped: number;
  unplaced: number;
  domain: ReturnType<typeof reviewedDomain>;
};
