var LimitedItemOverlayNumberBitmapGenerator = class LimitedItemOverlayNumberBitmapGenerator {
  static {
    __name(this, "LimitedItemOverlayNumberBitmapGenerator");
  }
  static GLYPH_ASSET_PREFIX = "unique_item_number_glyph_";
  static createBitmap(e, t, r, a) {
    let s = new BitmapData(r, a, true, 0);
    if (t < 0 || t > 999999) return s;
    let o = t % 10;
    let d = Math.floor(t / 10) % 10;
    let c = Math.floor(t / 100) % 10;
    let f = Math.floor(t / 1e3) % 10;
    let l = Math.floor(t / 1e4) % 10;
    let b = Math.floor(t / 1e5) % 10;
    let _ = [];
    let u = 0;
    let p = __name((v) => {
      let w = e.getAssetByName(`${LimitedItemOverlayNumberBitmapGenerator.GLYPH_ASSET_PREFIX}${v}`);
      if (w != null) {
        _.push(w);
        u += w.rectangle.width;
      }
    }, "glyphBitmap");
    if (b > 0) {
      p(b);
    }
    if (b > 0 || l > 0) {
      p(l);
    }
    if (b > 0 || l > 0 || f > 0) {
      p(f);
    }
    if (b > 0 || l > 0 || f > 0 || c > 0) {
      p(c);
    }
    if (b > 0 || l > 0 || f > 0 || c > 0 || d > 0) {
      p(d);
    }
    p(o);
    u -= 1;
    let m = new FlashPoint((r - u) / 2, 0);
    for (let v of _) {
      let w = v.content;
      if (w != null) {
        s.copyPixels(w, v.rectangle, m);
        m.x += v.rectangle.width;
      }
    }
    return s;
  }
};
