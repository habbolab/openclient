var Canvas = class Canvas extends BitmapData {
  static {
    __name(this, "Canvas");
  }
  constructor(e, t, r = true, a = 0) {
    super(e, t, r, a);
  }
  drawQuad(e, t, r = 4294967295) {
    if (e.length !== 4) return;
    let a;
    let s;
    if (e[1]?.x === e[3]?.x) {
      a = e[3] ?? new FlashPoint();
      s = (e[0]?.y ?? 0) < (e[1]?.y ?? 0) ? Canvas.sampleLeftWallTexture : Canvas.sampleRightWallTexture;
    } else {
      a = e[3] ?? new FlashPoint();
      s = Canvas.sampleFloorTexture;
    }
    this.fillTriangle(e.slice(0, 3), t, a, s, r);
    this.fillTriangle(e.slice(1, 4), t, a, s, r);
  }
  fillTriangle(e, t, r, a, s) {
    if (e.length !== 3) return;
    let o = e.map((l) => l.clone());
    o.sort(Canvas.sortByVerticalPosition);
    let d = new FlashPoint((o[1]?.x ?? 0) - (o[0]?.x ?? 0), (o[1]?.y ?? 0) - (o[0]?.y ?? 0));
    let c = new FlashPoint((o[2]?.x ?? 0) - (o[0]?.x ?? 0), (o[2]?.y ?? 0) - (o[0]?.y ?? 0));
    let f = new FlashPoint((o[2]?.x ?? 0) - (o[1]?.x ?? 0), (o[2]?.y ?? 0) - (o[1]?.y ?? 0));
    if (d.y !== 0 && c.y !== 0)
      for (let l = 0; l < d.y; l++) {
        let b = (o[0]?.x ?? 0) + (d.x / d.y) * l;
        let _ = (o[0]?.x ?? 0) + (c.x / c.y) * l;
        this.drawHorizontalLine(b, _, (o[0]?.y ?? 0) + l, t, r, a, s);
      }
    if (c.y !== 0 && f.y !== 0)
      for (let l = 0; l < f.y; l++) {
        let b = (o[1]?.x ?? 0) + (f.x / f.y) * l;
        let _ = (o[0]?.x ?? 0) + (c.x / c.y) * ((d.y ?? 0) + l);
        this.drawHorizontalLine(b, _, (o[1]?.y ?? 0) + l, t, r, a, s);
      }
  }
  static colorize(e, t) {
    if (t === 4294967295) return e;
    let r = (t >> 16) & 255;
    let a = (t >> 8) & 255;
    let s = t & 255;
    r = (((e >> 16) & 255) * r) / 255;
    a = (((e >> 8) & 255) * a) / 255;
    s = ((e & 255) * s) / 255;
    return (e && 4278190080) | (r << 16) | (a << 8) | s;
  }
  static averageColor(e) {
    if (e == null) return 16777215;
    let t = 0;
    let r = 0;
    let a = 0;
    let s = 0;
    for (let o = 0; o < e.width; o++)
      for (let d = 0; d < e.height; d++) {
        let c = e.getPixel32(o, d);
        if (((c >> 24) & 255) > 0) {
          t += (c >> 16) & 255;
          r += (c >> 8) & 255;
          a += c & 255;
          s++;
        }
      }
    return s === 0 ? 16777215 : ((t /= s), (r /= s), (a /= s), (t << 16) | (r << 8) | a);
  }
  static sortByVerticalPosition(e, t) {
    return e.y > t.y ? 1 : e.y < t.y ? -1 : 0;
  }
  drawHorizontalLine(e, t, r, a, s, o, d) {
    if (e < t) for (let c = e; c < t; c++) this.setPixel32(c, r, o(a, s, c, r, d));
    else for (let c = t; c < e; c++) this.setPixel32(c, r, o(a, s, c, r, d));
  }
  static sampleLeftWallTexture(e, t, r, a, s) {
    if (e == null) return s;
    let o = r - t.x;
    let d = a - t.y;
    let c = o % e.width;
    let f = (d + o / 2) % e.height;
    let l = e.getPixel32(c, f);
    return Canvas.colorize(l, s);
  }
  static sampleRightWallTexture(e, t, r, a, s) {
    if (e == null) return s;
    let o = r - t.x;
    let d = a - t.y;
    let c = o % e.width;
    let f = (d - o / 2) % e.height;
    let l = e.getPixel32(c, f);
    return Canvas.colorize(l, s);
  }
  static sampleFloorTexture(e, t, r, a, s) {
    if (e == null) return s;
    let o = r - t.x;
    let d = a - t.y;
    let c = (d + o / 2) % e.width;
    let f = (d - o / 2) % e.height;
    let l = e.getPixel32(c, f);
    return Canvas.colorize(l, s);
  }
};
