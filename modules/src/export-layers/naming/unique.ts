export function getUniqueFileName(candidate: string, seen: { [key: string]: true }): string {
  if (!seen[candidate]) {
    seen[candidate] = true;
    return candidate;
  }
  var suffix = 2;
  while (seen[candidate + "_" + suffix]) {
    suffix++;
  }
  var unique = candidate + "_" + suffix;
  seen[unique] = true;
  return unique;
}
