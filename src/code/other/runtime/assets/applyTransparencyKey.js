function applyTransparencyKey(data, channels, key) {
  if (channels === 1) {
    let r = data.constructor;
    let a = new r((data.length / channels) * 2);
    let s = data instanceof Uint16Array ? 65535 : 255;
    let o = key[0] ?? 0;
    let d = 0;
    let c = 0;
    for (; d < data.length;) {
      let f = data[d++] ?? 0;
      a[c++] = f;
      a[c++] = f === o ? 0 : s;
    }
    return { channels: 2, data: a };
  }
  if (channels === 3) {
    let r = data.constructor;
    let a = new r((data.length / channels) * 4);
    let s = data instanceof Uint16Array ? 65535 : 255;
    let o = 0;
    let d = 0;
    for (; o < data.length;) {
      let c = data[o++] ?? 0;
      let f = data[o++] ?? 0;
      let l = data[o++] ?? 0;
      a[d++] = c;
      a[d++] = f;
      a[d++] = l;
      a[d++] = c === (key[0] ?? 0) && f === (key[1] ?? 0) && l === (key[2] ?? 0) ? 0 : s;
    }
    return { channels: 4, data: a };
  }
  return { channels, data };
}
__name(applyTransparencyKey, "applyTransparencyKey_");
