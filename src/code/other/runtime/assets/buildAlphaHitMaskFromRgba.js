function buildAlphaHitMaskFromRgba(rgba, alphaThreshold = 128) {
  let pixelCount = Math.trunc(rgba.length / 4);
  let uint32Array = new Uint32Array(Math.ceil(pixelCount / 32));
  for (let pixelIndex = 0; pixelIndex < pixelCount; pixelIndex++)
    if ((rgba[pixelIndex * 4 + 3] ?? 255) >= alphaThreshold) {
      let bit = pixelIndex % 32;
      let wordIndex = (pixelIndex / 32) | 0;
      uint32Array[wordIndex] |= 1 << bit;
    }
  return uint32Array;
}
__name(buildAlphaHitMaskFromRgba, "buildAlphaHitMaskFromRgba");
