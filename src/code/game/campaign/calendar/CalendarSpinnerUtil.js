var CalendarSpinnerUtil = class {
  static {
    __name(this, "CalendarSpinnerUtil");
  }
  static createGradients(calendarView, t) {
    let childByName = calendarView.window.findChildByName("gradient1");
    if (childByName != null) {
      let s = Math.max(
        1,
        calendarView.calculateItemListWidth(t) - calendarView.itemList.scrollH * calendarView.itemList.maxScrollH,
      );
      childByName.bitmap = this.createGradientBitmap(s, calendarView.itemList.height, [0.6, 0.2]);
    }
    let childByName2 = calendarView.window.findChildByName("gradient2");
    if (childByName2 != null) {
      let width = childByName?.bitmap?.width ?? 0;
      let o = Math.max(1, calendarView.scrollerWidth - (width + calendarView.itemWidth + calendarView.itemGap));
      childByName2.bitmap = this.createGradientBitmap(o, calendarView.itemList.height, [0.2, 0.6]);
      childByName2.x = calendarView.scrollerWidth - o;
    }
  }
  static createGradientBitmap(e, t, r) {
    let bitmapData = new BitmapData(e, t, true, 0);
    let flashRectangle = new FlashRectangle(0, 0, 1, t);
    for (let i = 0; i < e; i += 1) {
      let d = e <= 1 ? 0 : i / (e - 1);
      let c = r[0] + (r[1] - r[0]) * d;
      flashRectangle.x = i;
      bitmapData.fillRect(flashRectangle, ((Math.round(c * 255) & 255) << 24) | 987168);
    }
    return bitmapData;
  }
};
