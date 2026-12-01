var CalendarSpinnerUtil = class {
  static {
    __name(this, "CalendarSpinnerUtil");
  }
  static createGradients(e, t) {
    let r = e.window.findChildByName("gradient1");
    if (r != null) {
      let s = Math.max(1, e.calculateItemListWidth(t) - e.itemList.scrollH * e.itemList.maxScrollH);
      r.bitmap = this.createGradientBitmap(s, e.itemList.height, [0.6, 0.2]);
    }
    let a = e.window.findChildByName("gradient2");
    if (a != null) {
      let s = r?.bitmap?.width ?? 0;
      let o = Math.max(1, e.scrollerWidth - (s + e.itemWidth + e.itemGap));
      a.bitmap = this.createGradientBitmap(o, e.itemList.height, [0.2, 0.6]);
      a.x = e.scrollerWidth - o;
    }
  }
  static createGradientBitmap(e, t, r) {
    let a = new BitmapData(e, t, true, 0);
    let s = new FlashRectangle(0, 0, 1, t);
    for (let o = 0; o < e; o += 1) {
      let d = e <= 1 ? 0 : o / (e - 1);
      let c = r[0] + (r[1] - r[0]) * d;
      s.x = o;
      a.fillRect(s, ((Math.round(c * 255) & 255) << 24) | 987168);
    }
    return a;
  }
};
