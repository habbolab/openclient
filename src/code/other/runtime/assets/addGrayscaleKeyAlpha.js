function addGrayscaleKeyAlpha(i, e) {
  let uint8Array = new Uint8Array(i.length * 2);
  let r = 0;
  let a = 0;
  for (; r < i.length;) {
    let s = i[r++] ?? 0;
    uint8Array[a++] = s;
    uint8Array[a++] = s === e ? 0 : 255;
  }
  return uint8Array;
}
__name(addGrayscaleKeyAlpha, "addGrayscaleKeyAlpha_");
