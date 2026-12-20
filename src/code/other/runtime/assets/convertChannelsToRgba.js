function convertChannelsToRgba(pixels, channelCount, width, height) {
  if (pixels instanceof Uint16Array) return null;
  if (channelCount === 4) return pixels;
  let pixelCount = width * height;
  let uint8Array = new Uint8Array(pixelCount * 4);
  let readIndex = 0;
  let writeIndex = 0;
  for (let i = 0; i < pixelCount; i++)
    switch (channelCount) {
      case 1: {
        let gray = pixels[readIndex++] ?? 0;
        uint8Array[writeIndex++] = gray;
        uint8Array[writeIndex++] = gray;
        uint8Array[writeIndex++] = gray;
        uint8Array[writeIndex++] = 255;
        break;
      }
      case 2: {
        let gray = pixels[readIndex++] ?? 0;
        uint8Array[writeIndex++] = gray;
        uint8Array[writeIndex++] = gray;
        uint8Array[writeIndex++] = gray;
        uint8Array[writeIndex++] = pixels[readIndex++] ?? 255;
        break;
      }
      case 3: {
        uint8Array[writeIndex++] = pixels[readIndex++] ?? 0;
        uint8Array[writeIndex++] = pixels[readIndex++] ?? 0;
        uint8Array[writeIndex++] = pixels[readIndex++] ?? 0;
        uint8Array[writeIndex++] = 255;
        break;
      }
      default:
        return null;
    }
  return uint8Array;
}
__name(convertChannelsToRgba, "convertChannelsToRgba");
