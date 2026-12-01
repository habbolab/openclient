var Util = class {
  static {
    __name(this, "Util");
  }
  static remove(e, t) {
    let r = e.indexOf(t);
    if (r >= 0) {
      e.splice(r, 1);
    }
  }
  static getLowestPoint(e) {
    let t = 0;
    for (let r = 0; r < e.numChildren; r++) {
      let a = e.getChildAt(r);
      if (a != null && a.visible) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  static getRightmostPoint(e) {
    let t = 0;
    for (let r = 0; r < e.numChildren; r++) {
      let a = e.getChildAt(r);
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
    for (let t = 0; t < e.numChildren; t++) {
      let r = e.getChildAt(t);
      if (r != null) {
        r.visible = false;
      }
    }
  }
  static getLocationRelativeTo(e, t, r) {
    if (e == null) return new FlashRectangle(300, 200, t, r);
    let a = e.width - t;
    let s = e.height - r;
    return new FlashRectangle(e.x + 0.5 * a, e.y + 0.5 * s, t, r);
  }
  static layoutChildrenInArea(e, t, r) {
    let a = 0;
    let s = 0;
    for (let o = 0; o < e.numChildren; o++) {
      let d = e.getChildAt(o);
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
