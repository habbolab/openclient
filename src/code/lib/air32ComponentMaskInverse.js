var air32ComponentMaskInverse = buildAir32ComponentMaskInverse();
function buildAir32ComponentMaskInverse() {
  let uint8Array = new Uint8Array(256);
  uint8Array[0] = 255;
  for (let i = 0; i <= 255; i++) {
    let maskedValue = i === 0 ? 255 : 255 - Math.ceil((254 * i) / 256);
    if (uint8Array[maskedValue] === 0 && maskedValue !== 255) {
      uint8Array[maskedValue] = i;
    }
  }
  return uint8Array;
}
__name(buildAir32ComponentMaskInverse, "buildAir32ComponentMaskInverse");
function clampToByteRange(value) {
  return Math.max(0, Math.min(255, value));
}
__name(clampToByteRange, "clampByte");
function normalizeColor(color) {
  if (!Array.isArray(color) && !ArrayBuffer.isView(color)) throw new TypeError("color must be an RGBA array");
  if (color.length !== 4 || [...color].some((channel) => !Number.isInteger(channel) || channel < 0 || channel > 255))
    throw new RangeError("RGBA channels must be integers from 0 through 255");
  return color;
}
__name(normalizeColor, "normalizeColor");
