function checkBitDepth(bitDepth) {
  if (bitDepth !== 1 && bitDepth !== 2 && bitDepth !== 4 && bitDepth !== 8 && bitDepth !== 16)
    throw new Error(`invalid bit depth: ${bitDepth}`);
  return bitDepth;
}
__name(checkBitDepth, "checkBitDepth");
