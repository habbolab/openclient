function roundTiesEven(value) {
  if (!Number.isFinite(value)) throw new TypeError("value must be finite");
  let floor = Math.floor(value);
  let fraction = value - floor;
  return fraction < 0.5 ? floor : fraction > 0.5 ? floor + 1 : floor % 2 === 0 ? floor : floor + 1;
}
__name(roundTiesEven, "roundTiesEven");
function roundRationalTiesEven(numerator, denominator) {
  if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator) || numerator < 0 || denominator <= 0)
    throw new RangeError("roundRationalTiesEven requires safe non-negative integers");
  let quotient = Math.floor(numerator / denominator);
  let comparison = (numerator - quotient * denominator) * 2 - denominator;
  return comparison < 0 ? quotient : comparison > 0 ? quotient + 1 : quotient % 2 === 0 ? quotient : quotient + 1;
}
__name(roundRationalTiesEven, "roundRationalTiesEven");
function quantizeAir32AlphaMultiplier(alphaMultiplier) {
  if (!Number.isFinite(alphaMultiplier)) throw new TypeError("alphaMultiplier must be finite");
  let scaled = Math.max(0, Math.min(256, Math.floor(Math.max(0, Math.min(1, alphaMultiplier)) * 256)));
  return Math.max(0, scaled - 1);
}
__name(quantizeAir32AlphaMultiplier, "quantizeAir32AlphaMultiplier");
function premultiplyAir32Color(color) {
  let normalized = normalizeColor(color);
  let alpha = normalized[3];
  let alphaFactor = alpha + 1;
  return [
    Math.floor((normalized[0] * alphaFactor) / 256),
    Math.floor((normalized[1] * alphaFactor) / 256),
    Math.floor((normalized[2] * alphaFactor) / 256),
    alpha,
  ];
}
__name(premultiplyAir32Color, "premultiplyAir32Color");
function blendAir32Component(destination, foregroundPremultiplied, globalAlpha, mask) {
  for (let [label, value] of [
    ["destination", destination],
    ["foregroundPremultiplied", foregroundPremultiplied],
    ["globalAlpha", globalAlpha],
    ["mask", mask],
  ])
    if (!Number.isInteger(value) || value < 0 || value > 255)
      throw new RangeError(`${label} must be an integer from 0 through 255`);
  let scaledDestination = Math.floor((destination * globalAlpha) / 256);
  let difference = foregroundPremultiplied - scaledDestination;
  return clampToByteRange(destination + Math.floor((difference * mask) / 256));
}
__name(blendAir32Component, "blendAir32Component");
