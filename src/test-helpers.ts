// Every string over the alphabet, from the empty string up to maxLen characters
export function allStrings(alphabet: string[], maxLen: number): string[] {
  let result = [""];
  let layer = [""];
  for (let i = 0; i < maxLen; i++) {
    layer = layer.flatMap((s) => alphabet.map((c) => s + c));
    result = result.concat(layer);
  }
  return result;
}