var Util = class {
  static {
    __name(this, "Util");
  }
  static remove(list, item) {
    let index = list.indexOf(item);
    if (index >= 0) {
      list.splice(index, 1);
    }
  }
  static getLowestPoint(container) {
    let lowest = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null && child.visible) {
        lowest = Math.max(lowest, child.y + child.height);
      }
    }
    return lowest;
  }
  static getRightmostPoint(container) {
    let rightmost = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null && child.visible) {
        rightmost = Math.max(rightmost, child.x + child.width);
      }
    }
    return rightmost;
  }
  static arrayToString(items, separator = ", ", quote = "") {
    let result = "";
    for (let item of items) {
      if (result !== "") {
        result += separator;
      }
      result += `${quote}${item}${quote}`;
    }
    return result;
  }
  static hideChildren(container) {
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null) {
        child.visible = false;
      }
    }
  }
  static getLocationRelativeTo(windowModel, width, height) {
    if (windowModel == null) return new FlashRectangle(300, 200, width, height);
    let extraWidth = windowModel.width - width;
    let extraHeight = windowModel.height - height;
    return new FlashRectangle(windowModel.x + 0.5 * extraWidth, windowModel.y + 0.5 * extraHeight, width, height);
  }
  static layoutChildrenInArea(container, areaWidth, rowHeight) {
    let x = 0;
    let y = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (!(child == null || !child.visible)) {
        if (x > 0 && x + child.width > areaWidth) {
          x = 0;
          y += rowHeight;
        }
        child.x = x;
        child.y = y;
        x += child.width;
      }
    }
  }
};
