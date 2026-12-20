function boxBlurPass(source, target, length, lineCount, step, lineStride, blurSize) {
  let halfSize = (blurSize - 1) / 2;
  let radius = Math.ceil(halfSize);
  let edgeWeight = Math.floor((halfSize - radius + 1) * 255) / 255;
  for (let lineIndex = 0; lineIndex < lineCount; lineIndex++)
    for (let j = 0; j < 4; j++) {
      let lineOffset = lineIndex * lineStride + j;
      let sample = __name((offset) => source[lineOffset + Math.max(0, Math.min(length - 1, offset)) * step], "sample");
      let sum = 0;
      for (let k = 1 - radius; k < radius; k++) sum += sample(k);
      for (let k = 0; k < length; k++) {
        let nextSample = sample(k + radius);
        let total = sum + edgeWeight * (sample(k - radius) + nextSample);
        target[lineOffset + k * step] = Math.floor(total / blurSize + 1e-5);
        sum += nextSample - sample(k - radius + 1);
      }
    }
}
__name(boxBlurPass, "boxBlurPass");
