function applyTransparencyKey(i, e, t) {
  if (e === 1) {
    let r = i.constructor;
    let a = new r((i.length / e) * 2);
    let s = i instanceof Uint16Array ? 65535 : 255;
    let o = t[0] ?? 0;
    let d = 0;
    let c = 0;
    for (; d < i.length;) {
      let f = i[d++] ?? 0;
      a[c++] = f;
      a[c++] = f === o ? 0 : s;
    }
    return { channels: 2, data: a };
  }
  if (e === 3) {
    let r = i.constructor;
    let a = new r((i.length / e) * 4);
    let s = i instanceof Uint16Array ? 65535 : 255;
    let o = 0;
    let d = 0;
    for (; o < i.length;) {
      let c = i[o++] ?? 0;
      let f = i[o++] ?? 0;
      let l = i[o++] ?? 0;
      a[d++] = c;
      a[d++] = f;
      a[d++] = l;
      a[d++] = c === (t[0] ?? 0) && f === (t[1] ?? 0) && l === (t[2] ?? 0) ? 0 : s;
    }
    return { channels: 4, data: a };
  }
  return { channels: e, data: i };
}
__name(applyTransparencyKey, "applyTransparencyKey_");
