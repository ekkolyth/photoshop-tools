export function assertNever(value: never): never {
  throw new Error("Unreachable: unexpected value " + String(value));
}

export function unreachable(message: string): never {
  throw new Error("Unreachable: " + message);
}
