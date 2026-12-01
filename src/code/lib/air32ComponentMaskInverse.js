var air32ComponentMaskInverse = buildAir32ComponentMaskInverse();
function buildAir32ComponentMaskInverse() {
  let i = new Uint8Array(256);
  i[0] = 255;
  for (let e = 0; e <= 255; e++) {
    let t = e === 0 ? 255 : 255 - Math.ceil((254 * e) / 256);
    if (i[t] === 0 && t !== 255) {
      i[t] = e;
    }
  }
  return i;
}
__name(buildAir32ComponentMaskInverse, "buildAir32ComponentMaskInverse");
function clampToByteRange(i) {
  return Math.max(0, Math.min(255, i));
}
__name(clampToByteRange, "clampByte");
function normalizeColor(i) {
  if (!Array.isArray(i) && !ArrayBuffer.isView(i)) throw new TypeError("color must be an RGBA array");
  if (i.length !== 4 || [...i].some((e) => !Number.isInteger(e) || e < 0 || e > 255))
    throw new RangeError("RGBA channels must be integers from 0 through 255");
  return i;
}
__name(normalizeColor, "normalizeColor");
