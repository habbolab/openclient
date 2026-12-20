function isNearWhiteColor(i) {
  let e = toRgb24(i);
  let t = (e >>> 16) & 255;
  let r = (e >>> 8) & 255;
  let a = e & 255;
  return t > 200 && r > 200 && a > 200;
}
__name(isNearWhiteColor, "isNearWhiteColor");
function thresholdGlyphCoverage(i, e, t = {}) {
  let r = clampColorChannel(t.threshold ?? 96);
  let a = clampColorChannel(t.haloAlpha ?? Math.round(0.3 * 255));
  let s = t.cornerHalo === true;
  let o = toRgb24(e);
  let d = (o >>> 16) & 255;
  let c = (o >>> 8) & 255;
  let f = o & 255;
  let data = i.data;
  let b = Math.max(1, Math.trunc(i.width));
  let _ = Math.max(1, Math.trunc(i.height));
  let u = Math.min(b * _, Math.trunc(data.length / 4));
  let uint8Array = new Uint8Array(u);
  let uint8ClampedArray = new Uint8ClampedArray(u);
  for (let i = 0; i < u; i++)
    if (data[i * 4 + 3] >= r) {
      uint8Array[i] = 1;
      uint8ClampedArray[i] = 255;
    }
  if (s)
    for (let i = 0; i < u; i++) {
      if (uint8Array[i] === 1) continue;
      let w = i % b;
      let I = Math.trunc(i / b);
      let C = w > 0 ? i - 1 : -1;
      let W = w + 1 < b ? i + 1 : -1;
      let T = I > 0 ? i - b : -1;
      let k = I + 1 < _ ? i + b : -1;
      let S = [C, W, T, k];
      let V = C >= 0 && C < u && uint8Array[C] === 1;
      let z = W >= 0 && W < u && uint8Array[W] === 1;
      let X = T >= 0 && T < u && uint8Array[T] === 1;
      let Y = k >= 0 && k < u && uint8Array[k] === 1;
      let te = 0;
      let J = -1;
      for (let Ue of S)
        if (Ue >= 0 && Ue < u && uint8Array[Ue] === 1) {
          te++;
          J = Ue;
        }
      if (te === 0 || te >= 3 || (V && z) || (X && Y)) continue;
      if (te === 2) {
        uint8ClampedArray[i] = Math.max(uint8ClampedArray[i], a);
        continue;
      }
      let ce = false;
      if (J === C) {
        let Ue = w + 1 < b && I > 0 ? i - b + 1 : -1;
        let me = w + 1 < b && I + 1 < _ ? i + b + 1 : -1;
        ce = (Ue >= 0 && uint8Array[Ue] === 1) || (me >= 0 && uint8Array[me] === 1);
      } else if (J === W) {
        let Ue = w > 0 && I > 0 ? i - b - 1 : -1;
        let me = w > 0 && I + 1 < _ ? i + b - 1 : -1;
        ce = (Ue >= 0 && uint8Array[Ue] === 1) || (me >= 0 && uint8Array[me] === 1);
      } else if (J === T) {
        let Ue = w > 0 && I + 1 < _ ? i + b - 1 : -1;
        let me = w + 1 < b && I + 1 < _ ? i + b + 1 : -1;
        ce = (Ue >= 0 && uint8Array[Ue] === 1) || (me >= 0 && uint8Array[me] === 1);
      } else if (J === k) {
        let Ue = w > 0 && I > 0 ? i - b - 1 : -1;
        let me = w + 1 < b && I > 0 ? i - b + 1 : -1;
        ce = (Ue >= 0 && uint8Array[Ue] === 1) || (me >= 0 && uint8Array[me] === 1);
      }
      if (!ce) {
        uint8ClampedArray[i] = Math.max(uint8ClampedArray[i], a);
      }
    }
  for (let i = 0; i < u; i++) {
    let w = i * 4;
    data[w] = d;
    data[w + 1] = c;
    data[w + 2] = f;
    data[w + 3] = uint8ClampedArray[i];
  }
}
__name(thresholdGlyphCoverage, "thresholdGlyphCoverage");
