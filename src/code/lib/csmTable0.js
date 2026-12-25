var csmTable0 = Object.freeze({
  dark: Object.freeze([
    Object.freeze({ pixelSize: 8, outside: -0.5299999713897705, inside: 0.25, gamma: 1 }),
    Object.freeze({ pixelSize: 12, outside: -0.4399999976158142, inside: 0.20000000298023224, gamma: 1 }),
    Object.freeze({
      pixelSize: 13.333333969116211,
      outside: -0.43799999356269836,
      inside: 0.23800000548362732,
      gamma: 1,
    }),
    Object.freeze({
      pixelSize: 26.666667938232422,
      outside: -0.6000000238418579,
      inside: 0.4000000059604645,
      gamma: 1,
    }),
  ]),
  light: Object.freeze([
    Object.freeze({ pixelSize: 8, outside: -0.824999988079071, inside: 0.07500000298023224, gamma: 1 }),
    Object.freeze({ pixelSize: 12, outside: -0.824999988079071, inside: 0.02500000037252903, gamma: 1 }),
    Object.freeze({ pixelSize: 16, outside: -0.8199999928474426, inside: 0.11999999731779099, gamma: 1 }),
    Object.freeze({
      pixelSize: 26.666667938232422,
      outside: -0.8600000143051147,
      inside: 0.3400000035762787,
      gamma: 1,
    }),
  ]),
});
var defaultCsmTable = csmTable0.dark;
var csmTable1 = Object.freeze({
  dark: Object.freeze([
    Object.freeze({ pixelSize: 8, outside: -0.4399999976158142, inside: 0.4359999895095825, gamma: 1 }),
    Object.freeze({
      pixelSize: 10.666666984558105,
      outside: -0.4300000071525574,
      inside: 0.49399998784065247,
      gamma: 1,
    }),
    Object.freeze({ pixelSize: 12, outside: -0.41999998688697815, inside: 0.5600000023841858, gamma: 1 }),
    Object.freeze({
      pixelSize: 17.33333396911621,
      outside: -0.41999998688697815,
      inside: 0.5600000023841858,
      gamma: 1,
    }),
    Object.freeze({
      pixelSize: 26.666667938232422,
      outside: -0.4699999988079071,
      inside: 0.6100000143051147,
      gamma: 1,
    }),
  ]),
  light: Object.freeze([
    Object.freeze({ pixelSize: 8, outside: -0.675000011920929, inside: 0.07500000298023224, gamma: 1 }),
    Object.freeze({ pixelSize: 12, outside: -0.5450000166893005, inside: 0.3050000071525574, gamma: 1 }),
    Object.freeze({ pixelSize: 16, outside: -0.5, inside: 0.4399999976158142, gamma: 1 }),
    Object.freeze({ pixelSize: 26.666667938232422, outside: -0.550000011920929, inside: 0.6499999761581421, gamma: 1 }),
  ]),
});
var csmTable2 = Object.freeze({
  dark: Object.freeze([
    Object.freeze({ pixelSize: 8, outside: -0.41999998688697815, inside: 0.5600000023841858, gamma: 1 }),
    Object.freeze({ pixelSize: 16, outside: -0.41999998688697815, inside: 0.5600000023841858, gamma: 1 }),
    Object.freeze({
      pixelSize: 26.666667938232422,
      outside: -0.4699999988079071,
      inside: 0.6100000143051147,
      gamma: 1,
    }),
  ]),
  light: Object.freeze([
    Object.freeze({ pixelSize: 8, outside: -0.574999988079071, inside: 0.17499999701976776, gamma: 1 }),
    Object.freeze({ pixelSize: 12, outside: -0.39500001072883606, inside: 0.45500001311302185, gamma: 1 }),
    Object.freeze({ pixelSize: 16, outside: -0.41999998688697815, inside: 0.5199999809265137, gamma: 1 }),
    Object.freeze({ pixelSize: 26.666667938232422, outside: -0.550000011920929, inside: 0.6499999761581421, gamma: 1 }),
  ]),
});
var csmTables = Object.freeze([csmTable0, csmTable1, csmTable2]);
function interpolateCsmTable(pixelSize, table = defaultCsmTable) {
  assertFinite("pixelSize", pixelSize);
  if (pixelSize < 0) throw new RangeError("pixelSize must be non-negative");
  if (!Array.isArray(table) || table.length === 0) throw new TypeError("CSM table must contain at least one record");
  let fround = Math.fround;
  let roundedSize = fround(pixelSize);
  if (roundedSize <= table[0].pixelSize) return { ...table[0] };
  let lastRecord = table.at(-1);
  if (roundedSize >= lastRecord.pixelSize) return { ...lastRecord };
  for (let i = 1; i < table.length; i++) {
    let upper = table[i];
    if (roundedSize <= upper.pixelSize) {
      let lower = table[i - 1];
      let ratio = fround((roundedSize - lower.pixelSize) / (upper.pixelSize - lower.pixelSize));
      return {
        pixelSize: roundedSize,
        outside: fround(lower.outside + (upper.outside - lower.outside) * ratio),
        inside: fround(lower.inside + (upper.inside - lower.inside) * ratio),
        gamma: lower.gamma,
      };
    }
  }
  return { ...lastRecord };
}
__name(interpolateCsmTable, "interpolateCsmTable");
function applyTextFieldControlsToCutoffs(base, pixelSize, thickness, sharpness) {
  assertFinite("base.outside", base.outside);
  assertFinite("base.inside", base.inside);
  assertFinite("pixelSize", pixelSize);
  assertFinite("thickness", thickness);
  assertFinite("sharpness", sharpness);
  let sharpnessShift = Math.max(-400, Math.min(400, sharpness)) / 1e4;
  let thicknessShift = Math.max(-200, Math.min(200, thickness)) / 1e4;
  return {
    outside: base.outside + pixelSize * (sharpnessShift / 2 - thicknessShift),
    inside: base.inside - pixelSize * (sharpnessShift / 2 + thicknessShift),
    gamma: base.gamma ?? 1,
  };
}
__name(applyTextFieldControlsToCutoffs, "applyTextFieldControlsToCutoffs");
function resolveAir32TextFieldCsm(pixelSize, thickness = 0, sharpness = 0, colorType = "dark", csmTableHint = 0) {
  if (!Number.isInteger(csmTableHint) || csmTableHint < 0 || csmTableHint >= csmTables.length)
    throw new RangeError("csmTableHint must be 0, 1, or 2");
  let colorTable = csmTables[csmTableHint][colorType];
  if (!colorTable) throw new RangeError("colorType must be dark or light");
  return applyTextFieldControlsToCutoffs(interpolateCsmTable(pixelSize, colorTable), pixelSize, thickness, sharpness);
}
__name(resolveAir32TextFieldCsm, "resolveAir32TextFieldCsm");
function air32DistanceToMask(distance, outside, inside) {
  assertFinite("distance", distance);
  assertFinite("outside", outside);
  assertFinite("inside", inside);
  if (outside > inside) throw new RangeError("outside cutoff must be <= inside cutoff");
  if (distance < outside) return 0;
  if (distance >= inside || outside === inside) return 255;
  let fround = Math.fround;
  let scale = fround(1 / (inside - outside));
  let offset = fround(-outside * scale);
  let scaledDistance = fround(fround(distance * scale) + offset);
  return roundTiesEvenInteger(fround(scaledDistance * 255));
}
__name(air32DistanceToMask, "air32DistanceToMask");
function normalSampleCountToDensity(coveredSamples) {
  if (!Number.isInteger(coveredSamples) || coveredSamples < 0 || coveredSamples > 16)
    throw new RangeError("coveredSamples must be an integer from 0 through 16");
  return coveredSamples === 0 ? 0 : coveredSamples * 16 - 1;
}
__name(normalSampleCountToDensity, "normalSampleCountToDensity");
function assertFinite(name, value) {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be a finite number`);
}
__name(assertFinite, "assertFinite");
function roundTiesEvenInteger(value) {
  let floor = Math.floor(value);
  let fraction = value - floor;
  return fraction < 0.5 ? floor : fraction > 0.5 ? floor + 1 : floor % 2 === 0 ? floor : floor + 1;
}
__name(roundTiesEvenInteger, "roundTiesEvenInteger");
