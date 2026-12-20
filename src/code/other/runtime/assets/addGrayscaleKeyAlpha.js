function addGrayscaleKeyAlpha(gray, keyValue) {
  let uint8Array = new Uint8Array(gray.length * 2);
  let readIndex = 0;
  let writeIndex = 0;
  for (; readIndex < gray.length;) {
    let value = gray[readIndex++] ?? 0;
    uint8Array[writeIndex++] = value;
    uint8Array[writeIndex++] = value === keyValue ? 0 : 255;
  }
  return uint8Array;
}
__name(addGrayscaleKeyAlpha, "addGrayscaleKeyAlpha_");
