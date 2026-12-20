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
var ___4r = Object.freeze({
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
var csmTables = Object.freeze([csmTable0, csmTable1, ___4r]);
function interpolateCsmTable(i, e = defaultCsmTable) {
  assertFinite("pixelSize", i);
  if (i < 0) throw new RangeError("pixelSize must be non-negative");
  if (!Array.isArray(e) || e.length === 0) throw new TypeError("CSM table must contain at least one record");
  let fround = Math.fround;
  let r = fround(i);
  if (r <= e[0].pixelSize) return { ...e[0] };
  let a = e.at(-1);
  if (r >= a.pixelSize) return { ...a };
  for (let i = 1; i < e.length; i++) {
    let o = e[i];
    if (r <= o.pixelSize) {
      let d = e[i - 1];
      let c = fround((r - d.pixelSize) / (o.pixelSize - d.pixelSize));
      return {
        pixelSize: r,
        outside: fround(d.outside + (o.outside - d.outside) * c),
        inside: fround(d.inside + (o.inside - d.inside) * c),
        gamma: d.gamma,
      };
    }
  }
  return { ...a };
}
__name(interpolateCsmTable, "interpolateCsmTable");
function applyTextFieldControlsToCutoffs(i, e, t, r) {
  assertFinite("base.outside", i.outside);
  assertFinite("base.inside", i.inside);
  assertFinite("pixelSize", e);
  assertFinite("thickness", t);
  assertFinite("sharpness", r);
  let a = Math.max(-400, Math.min(400, r)) / 1e4;
  let s = Math.max(-200, Math.min(200, t)) / 1e4;
  return { outside: i.outside + e * (a / 2 - s), inside: i.inside - e * (a / 2 + s), gamma: i.gamma ?? 1 };
}
__name(applyTextFieldControlsToCutoffs, "applyTextFieldControlsToCutoffs");
function resolveAir32TextFieldCsm(i, e = 0, t = 0, r = "dark", a = 0) {
  if (!Number.isInteger(a) || a < 0 || a >= csmTables.length) throw new RangeError("csmTableHint must be 0, 1, or 2");
  let s = csmTables[a][r];
  if (!s) throw new RangeError("colorType must be dark or light");
  return applyTextFieldControlsToCutoffs(interpolateCsmTable(i, s), i, e, t);
}
__name(resolveAir32TextFieldCsm, "resolveAir32TextFieldCsm");
function air32DistanceToMask(i, e, t) {
  assertFinite("distance", i);
  assertFinite("outside", e);
  assertFinite("inside", t);
  if (e > t) throw new RangeError("outside cutoff must be <= inside cutoff");
  if (i < e) return 0;
  if (i >= t || e === t) return 255;
  let fround = Math.fround;
  let a = fround(1 / (t - e));
  let s = fround(-e * a);
  let o = fround(fround(i * a) + s);
  return roundTiesEvenInteger(fround(o * 255));
}
__name(air32DistanceToMask, "air32DistanceToMask");
function normalSampleCountToDensity(i) {
  if (!Number.isInteger(i) || i < 0 || i > 16)
    throw new RangeError("coveredSamples must be an integer from 0 through 16");
  return i === 0 ? 0 : i * 16 - 1;
}
__name(normalSampleCountToDensity, "normalSampleCountToDensity");
function assertFinite(i, e) {
  if (!Number.isFinite(e)) throw new TypeError(`${i} must be a finite number`);
}
__name(assertFinite, "assertFinite");
function roundTiesEvenInteger(i) {
  let e = Math.floor(i);
  let t = i - e;
  return t < 0.5 ? e : t > 0.5 ? e + 1 : e % 2 === 0 ? e : e + 1;
}
__name(roundTiesEvenInteger, "roundTiesEvenInteger");
