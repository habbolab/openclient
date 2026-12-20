var NavigatorUtil = class NavigatorUtil {
  static {
    __name(this, "Util");
  }
  static CUT_TO_WIDTH = new CutToWidth();
  static CUT_TO_HEIGHT = new CutToHeight();
  static remove(list, item) {
    let index = list.indexOf(item);
    if (index >= 0) {
      list.splice(index, 1);
    }
    return index;
  }
  static getLocationRelativeTo(parent, width, height) {
    if (parent == null) return new FlashRectangle(300, 200, width, height);
    let widthDiff = parent.width - width;
    let heightDiff = parent.height - height;
    return new FlashRectangle(parent.x + 0.5 * widthDiff, parent.y + 0.5 * heightDiff, width, height);
  }
  static getLowestPoint(container) {
    let lowest = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child?.visible) {
        lowest = Math.max(lowest, child.y + child.height);
      }
    }
    return lowest;
  }
  static hasVisibleChildren(container) {
    for (let i = 0; i < container.numChildren; i++) if (container.getChildAt(i)?.visible) return true;
    return false;
  }
  static hideChildren(container) {
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null) {
        child.visible = false;
      }
    }
  }
  static moveChildrenToRow(container, names, x, y, gap) {
    for (let name of names) {
      let childByName = container.getChildByName(name);
      if (childByName?.visible) {
        childByName.x = x;
        childByName.y = y;
        x += childByName.width + gap;
      }
    }
  }
  static moveChildrenToColumn(container, names, y, gap) {
    for (let name of names) {
      let childByName = container.getChildByName(name);
      if (childByName?.visible && childByName.height > 0) {
        childByName.y = y;
        y += childByName.height + gap;
      }
    }
  }
  static layoutChildrenInArea(container, maxWidth, rowHeight, gap = 0, startX = 0) {
    let x = startX;
    let y = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (!(child == null || !child.visible)) {
        if (x > 0 && x + child.width > maxWidth) {
          x = 0;
          y += rowHeight;
        }
        child.x = x;
        child.y = y;
        x += child.width + gap;
      }
    }
  }
  static setProc(container, name, procedure) {
    let childByName = container.findChildByName(name);
    if (childByName != null) {
      childByName.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      childByName.procedure = procedure;
    }
  }
  static setProcDirectly(window, procedure) {
    window.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
    window.procedure = procedure;
  }
  static trim(text) {
    if (text == null || text.length < 1) return text;
    for (; text.charAt(0) === " ";) text = text.substring(1);
    for (; text.charAt(text.length - 1) === " ";) text = text.substring(0, text.length - 1);
    return text;
  }
  static cutTextToWidth(textField, text, maxWidth) {
    textField.text = text;
    !(textField.textWidth <= maxWidth) &&
      (NavigatorUtil.CUT_TO_WIDTH.beforeSearch(text, textField, maxWidth),
      NavigatorUtil.binarySearch(NavigatorUtil.CUT_TO_WIDTH, text.length - 1));
  }
  static cutTextToHeight(textField, text, maxHeight) {
    textField.text = text;
    !(textField.textHeight <= maxHeight) &&
      (NavigatorUtil.CUT_TO_HEIGHT.beforeSearch(text, textField, maxHeight),
      NavigatorUtil.binarySearch(NavigatorUtil.CUT_TO_HEIGHT, text.length - 1));
  }
  static binarySearch(search, high) {
    let low = 0;
    let best = 0;
    for (;;) {
      if (low >= high) {
        search.test(best);
        return;
      }
      let mid = low + Math.floor((high - low) / 2);
      if (search.test(mid)) {
        high = mid - 1;
      } else {
        best = Math.max(best, mid);
        low = mid + 1;
      }
    }
  }
  static containsMouse(window) {
    let flashPoint = new FlashPoint();
    window.getRelativeMousePosition(flashPoint);
    return flashPoint.x >= 0 && flashPoint.y >= 0 && flashPoint.x < window.width && flashPoint.y < window.height;
  }
};
