var Util = class {
  static {
    __name(this, "Util");
  }
  static remove(e, t) {
    let index = e.indexOf(t);
    if (index >= 0) {
      e.splice(index, 1);
    }
  }
  static getLowestPoint(e) {
    let t = 0;
    for (let i = 0; i < e.numChildren; i++) {
      let a = e.getChildAt(i);
      if (a != null && a.visible) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  static getRightmostPoint(e) {
    let t = 0;
    for (let i = 0; i < e.numChildren; i++) {
      let a = e.getChildAt(i);
      if (a != null && a.visible) {
        t = Math.max(t, a.x + a.width);
      }
    }
    return t;
  }
  static arrayToString(e, t = ", ", r = "") {
    let a = "";
    for (let s of e) {
      if (a !== "") {
        a += t;
      }
      a += `${r}${s}${r}`;
    }
    return a;
  }
  static hideChildren(e) {
    for (let i = 0; i < e.numChildren; i++) {
      let r = e.getChildAt(i);
      if (r != null) {
        r.visible = false;
      }
    }
  }
  static getLocationRelativeTo(windowModel, t, r) {
    if (windowModel == null) return new FlashRectangle(300, 200, t, r);
    let a = windowModel.width - t;
    let s = windowModel.height - r;
    return new FlashRectangle(windowModel.x + 0.5 * a, windowModel.y + 0.5 * s, t, r);
  }
  static layoutChildrenInArea(e, t, r) {
    let a = 0;
    let s = 0;
    for (let i = 0; i < e.numChildren; i++) {
      let d = e.getChildAt(i);
      if (!(d == null || !d.visible)) {
        if (a > 0 && a + d.width > t) {
          a = 0;
          s += r;
        }
        d.x = a;
        d.y = s;
        a += d.width;
      }
    }
  }
};
