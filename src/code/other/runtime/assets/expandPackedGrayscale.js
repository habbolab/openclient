function expandPackedGrayscale(packed, width, height, bitDepth) {
  let uint8Array = new Uint8Array(width * height);
  let maxValue = (1 << bitDepth) - 1;
  let samplesPerByte = Math.floor(8 / bitDepth);
  let readIndex = 0;
  let writeIndex = 0;
  for (let i = 0; i < height; i++) {
    let x = 0;
    for (; x < width;) {
      let packedByte = packed[readIndex++] ?? 0;
      for (let sampleIndex = 0; sampleIndex < samplesPerByte && x < width; sampleIndex++) {
        let shift = 8 - (sampleIndex + 1) * bitDepth;
        let sample = (packedByte >> shift) & maxValue;
        uint8Array[writeIndex++] = Math.round((sample / maxValue) * 255);
        x++;
      }
    }
  }
  return uint8Array;
}
__name(expandPackedGrayscale, "expandPackedGrayscale_");
