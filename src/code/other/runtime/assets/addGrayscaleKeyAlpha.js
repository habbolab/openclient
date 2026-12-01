function addGrayscaleKeyAlpha(i, e) {
  let t = new Uint8Array(i.length * 2);
  let r = 0;
  let a = 0;
  for (; r < i.length;) {
    let s = i[r++] ?? 0;
    t[a++] = s;
    t[a++] = s === e ? 0 : 255;
  }
  return t;
}
__name(addGrayscaleKeyAlpha, "addGrayscaleKeyAlpha_");
