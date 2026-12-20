function expandPackedGrayscale(packed, width, height, bitDepth) {
  let uint8Array = new Uint8Array(width * height);
  let maxValue = (1 << bitDepth) - 1;
  let samplesPerByte = Math.floor(8 / bitDepth);
  let readIndex = 0;
  let writeIndex = 0;
  for (let i = 0; i < height; i++) {
    let l = 0;
    for (; l < width;) {
      let packedByte = packed[readIndex++] ?? 0;
      for (let _ = 0; _ < samplesPerByte && l < width; _++) {
        let shift = 8 - (_ + 1) * bitDepth;
        let sample = (packedByte >> shift) & maxValue;
        uint8Array[writeIndex++] = Math.round((sample / maxValue) * 255);
        l++;
      }
    }
  }
  return uint8Array;
}
__name(expandPackedGrayscale, "expandPackedGrayscale_");
