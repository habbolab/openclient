function roundTiesEven(i) {
  if (!Number.isFinite(i)) throw new TypeError("value must be finite");
  let e = Math.floor(i);
  let t = i - e;
  return t < 0.5 ? e : t > 0.5 ? e + 1 : e % 2 === 0 ? e : e + 1;
}
__name(roundTiesEven, "roundTiesEven");
function roundRationalTiesEven(i, e) {
  if (!Number.isSafeInteger(i) || !Number.isSafeInteger(e) || i < 0 || e <= 0)
    throw new RangeError("roundRationalTiesEven requires safe non-negative integers");
  let t = Math.floor(i / e);
  let a = (i - t * e) * 2 - e;
  return a < 0 ? t : a > 0 ? t + 1 : t % 2 === 0 ? t : t + 1;
}
__name(roundRationalTiesEven, "roundRationalTiesEven");
function quantizeAir32AlphaMultiplier(i) {
  if (!Number.isFinite(i)) throw new TypeError("alphaMultiplier must be finite");
  let e = Math.max(0, Math.min(256, Math.floor(Math.max(0, Math.min(1, i)) * 256)));
  return Math.max(0, e - 1);
}
__name(quantizeAir32AlphaMultiplier, "quantizeAir32AlphaMultiplier");
function premultiplyAir32Color(i) {
  let e = normalizeColor(i);
  let t = e[3];
  let r = t + 1;
  return [Math.floor((e[0] * r) / 256), Math.floor((e[1] * r) / 256), Math.floor((e[2] * r) / 256), t];
}
__name(premultiplyAir32Color, "premultiplyAir32Color");
function blendAir32Component(i, e, t, r) {
  for (let [o, d] of [
    ["destination", i],
    ["foregroundPremultiplied", e],
    ["globalAlpha", t],
    ["mask", r],
  ])
    if (!Number.isInteger(d) || d < 0 || d > 255) throw new RangeError(`${o} must be an integer from 0 through 255`);
  let a = Math.floor((i * t) / 256);
  let s = e - a;
  return clampToByteRange(i + Math.floor((s * r) / 256));
}
__name(blendAir32Component, "blendAir32Component");
