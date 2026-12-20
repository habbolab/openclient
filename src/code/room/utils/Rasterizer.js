var Rasterizer = class {
  static {
    __name(this, "Rasterizer");
  }
  static line(e, t, r, a) {
    let s = r.x - t.x;
    let o = r.y - t.y;
    let d = s > 0 ? 1 : -1;
    let c = o > 0 ? 1 : -1;
    let f = 0;
    let l = t.x;
    let b = t.y;
    s = Math.abs(s);
    o = Math.abs(o);
    e.lock();
    e.setPixel32(l, b, a);
    if (!(s === 0 && o === 0)) {
      if (s > o)
        for (let i = s - 1; i >= 0; i--) {
          f += o;
          l += d;
          if (f >= s / 2) {
            f -= s;
            b += c;
          }
          e.setPixel32(l, b, a);
        }
      else
        for (let i = o - 1; i >= 0; i--) {
          f += s;
          b += c;
          if (f >= o / 2) {
            f -= o;
            l += d;
          }
          e.setPixel32(l, b, a);
        }
      e.setPixel32(r.x, r.y, a);
      e.unlock();
    }
  }
  static getFlipHBitmapData(e) {
    if (e == null) return null;
    let bitmapData = new BitmapData(e.width, e.height, true, 16777215);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(-1, 1);
    flashMatrix.translate(e.width, 0);
    bitmapData.draw(e, flashMatrix);
    return bitmapData;
  }
  static getFlipVBitmapData(e) {
    if (e == null) return null;
    let bitmapData = new BitmapData(e.width, e.height, true, 16777215);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(1, -1);
    flashMatrix.translate(0, e.height);
    bitmapData.draw(e, flashMatrix);
    return bitmapData;
  }
  static getFlipHVBitmapData(e) {
    if (e == null) return null;
    let bitmapData = new BitmapData(e.width, e.height, true, 16777215);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(-1, -1);
    flashMatrix.translate(e.width, e.height);
    bitmapData.draw(e, flashMatrix);
    return bitmapData;
  }
};
