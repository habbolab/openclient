var CalendarSpinnerUtil = class {
  static {
    __name(this, "CalendarSpinnerUtil");
  }
  static createGradients(calendarView, itemCount) {
    let childByName = calendarView.window.findChildByName("gradient1");
    if (childByName != null) {
      let leftWidth = Math.max(
        1,
        calendarView.calculateItemListWidth(itemCount) -
          calendarView.itemList.scrollH * calendarView.itemList.maxScrollH,
      );
      childByName.bitmap = this.createGradientBitmap(leftWidth, calendarView.itemList.height, [0.6, 0.2]);
    }
    let childByName2 = calendarView.window.findChildByName("gradient2");
    if (childByName2 != null) {
      let width = childByName?.bitmap?.width ?? 0;
      let rightWidth = Math.max(
        1,
        calendarView.scrollerWidth - (width + calendarView.itemWidth + calendarView.itemGap),
      );
      childByName2.bitmap = this.createGradientBitmap(rightWidth, calendarView.itemList.height, [0.2, 0.6]);
      childByName2.x = calendarView.scrollerWidth - rightWidth;
    }
  }
  static createGradientBitmap(width, height, alphaRange) {
    let bitmapData = new BitmapData(width, height, true, 0);
    let flashRectangle = new FlashRectangle(0, 0, 1, height);
    for (let i = 0; i < width; i += 1) {
      let ratio = width <= 1 ? 0 : i / (width - 1);
      let alpha = alphaRange[0] + (alphaRange[1] - alphaRange[0]) * ratio;
      flashRectangle.x = i;
      bitmapData.fillRect(flashRectangle, ((Math.round(alpha * 255) & 255) << 24) | 987168);
    }
    return bitmapData;
  }
};
