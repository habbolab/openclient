function checkBitDepth(i) {
  if (i !== 1 && i !== 2 && i !== 4 && i !== 8 && i !== 16) throw new Error(`invalid bit depth: ${i}`);
  return i;
}
__name(checkBitDepth, "checkBitDepth");
