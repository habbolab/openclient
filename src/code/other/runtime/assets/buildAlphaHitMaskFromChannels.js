function buildAlphaHitMaskFromChannels(data, channels, width, height) {
  let pixelCount = width * height;
  let uint32Array = new Uint32Array(Math.ceil(pixelCount / 32));
  let threshold = data instanceof Uint16Array ? 32768 : 128;
  let channelOffset = 0;
  for (let pixelIndex = 0; pixelIndex < pixelCount; pixelIndex++) {
    let alpha = data instanceof Uint16Array ? 65535 : 255;
    if (channels === 2 || channels >= 4) {
      alpha = data[channelOffset + (channels - 1)] ?? alpha;
    }
    if (Number(alpha) >= threshold) {
      let bit = pixelIndex % 32;
      let wordIndex = (pixelIndex / 32) | 0;
      uint32Array[wordIndex] |= 1 << bit;
    }
    channelOffset += channels;
  }
  return uint32Array;
}
__name(buildAlphaHitMaskFromChannels, "buildAlphaHitMaskFromChannels");
