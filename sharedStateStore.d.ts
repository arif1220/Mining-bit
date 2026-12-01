export function getDefaultSharedState(): Record<string, unknown>;
export function readSharedState(): Record<string, unknown>;
export function writeSharedState(state: Record<string, unknown>): void;
export function mergeSharedState(payload: Record<string, unknown>): Record<string, unknown>;
