var Canvas = class Canvas extends BitmapData {
  static {
    __name(this, "Canvas");
  }
  constructor(e, t, r = true, a = 0) {
    super(e, t, r, a);
  }
  drawQuad(e, bitmapData, r = 4294967295) {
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
    this.fillTriangle(e.slice(0, 3), bitmapData, a, s, r);
    this.fillTriangle(e.slice(1, 4), bitmapData, a, s, r);
  }
  fillTriangle(e, bitmapData, r, callback, s) {
    if (e.length !== 3) return;
    let o = e.map((l) => l.clone());
    o.sort(Canvas.sortByVerticalPosition);
    let flashPoint = new FlashPoint((o[1]?.x ?? 0) - (o[0]?.x ?? 0), (o[1]?.y ?? 0) - (o[0]?.y ?? 0));
    let flashPoint2 = new FlashPoint((o[2]?.x ?? 0) - (o[0]?.x ?? 0), (o[2]?.y ?? 0) - (o[0]?.y ?? 0));
    let flashPoint3 = new FlashPoint((o[2]?.x ?? 0) - (o[1]?.x ?? 0), (o[2]?.y ?? 0) - (o[1]?.y ?? 0));
    if (flashPoint.y !== 0 && flashPoint2.y !== 0)
      for (let i = 0; i < flashPoint.y; i++) {
        let b = (o[0]?.x ?? 0) + (flashPoint.x / flashPoint.y) * i;
        let _ = (o[0]?.x ?? 0) + (flashPoint2.x / flashPoint2.y) * i;
        this.drawHorizontalLine(b, _, (o[0]?.y ?? 0) + i, bitmapData, r, callback, s);
      }
    if (flashPoint2.y !== 0 && flashPoint3.y !== 0)
      for (let i = 0; i < flashPoint3.y; i++) {
        let b = (o[1]?.x ?? 0) + (flashPoint3.x / flashPoint3.y) * i;
        let _ = (o[0]?.x ?? 0) + (flashPoint2.x / flashPoint2.y) * ((flashPoint.y ?? 0) + i);
        this.drawHorizontalLine(b, _, (o[1]?.y ?? 0) + i, bitmapData, r, callback, s);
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
  static averageColor(bitmapData) {
    if (bitmapData == null) return 16777215;
    let t = 0;
    let r = 0;
    let a = 0;
    let s = 0;
    for (let i = 0; i < bitmapData.width; i++)
      for (let j = 0; j < bitmapData.height; j++) {
        let pixel32 = bitmapData.getPixel32(i, j);
        if (((pixel32 >> 24) & 255) > 0) {
          t += (pixel32 >> 16) & 255;
          r += (pixel32 >> 8) & 255;
          a += pixel32 & 255;
          s++;
        }
      }
    return s === 0 ? 16777215 : ((t /= s), (r /= s), (a /= s), (t << 16) | (r << 8) | a);
  }
  static sortByVerticalPosition(e, t) {
    return e.y > t.y ? 1 : e.y < t.y ? -1 : 0;
  }
  drawHorizontalLine(e, t, r, bitmapData, s, callback, d) {
    if (e < t) for (let i = e; i < t; i++) this.setPixel32(i, r, callback(bitmapData, s, i, r, d));
    else for (let i = t; i < e; i++) this.setPixel32(i, r, callback(bitmapData, s, i, r, d));
  }
  static sampleLeftWallTexture(bitmapData, t, r, a, s) {
    if (bitmapData == null) return s;
    let o = r - t.x;
    let d = a - t.y;
    let c = o % bitmapData.width;
    let f = (d + o / 2) % bitmapData.height;
    let pixel32 = bitmapData.getPixel32(c, f);
    return Canvas.colorize(pixel32, s);
  }
  static sampleRightWallTexture(bitmapData, t, r, a, s) {
    if (bitmapData == null) return s;
    let o = r - t.x;
    let d = a - t.y;
    let c = o % bitmapData.width;
    let f = (d - o / 2) % bitmapData.height;
    let pixel32 = bitmapData.getPixel32(c, f);
    return Canvas.colorize(pixel32, s);
  }
  static sampleFloorTexture(bitmapData, t, r, a, s) {
    if (bitmapData == null) return s;
    let o = r - t.x;
    let d = a - t.y;
    let c = (d + o / 2) % bitmapData.width;
    let f = (d - o / 2) % bitmapData.height;
    let pixel32 = bitmapData.getPixel32(c, f);
    return Canvas.colorize(pixel32, s);
  }
};
