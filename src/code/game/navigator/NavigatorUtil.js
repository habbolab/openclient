var NavigatorUtil = class NavigatorUtil {
  static {
    __name(this, "Util");
  }
  static CUT_TO_WIDTH = new CutToWidth();
  static CUT_TO_HEIGHT = new CutToHeight();
  static remove(e, t) {
    let r = e.indexOf(t);
    if (r >= 0) {
      e.splice(r, 1);
    }
    return r;
  }
  static getLocationRelativeTo(e, t, r) {
    if (e == null) return new FlashRectangle(300, 200, t, r);
    let a = e.width - t;
    let s = e.height - r;
    return new FlashRectangle(e.x + 0.5 * a, e.y + 0.5 * s, t, r);
  }
  static getLowestPoint(e) {
    let t = 0;
    for (let r = 0; r < e.numChildren; r++) {
      let a = e.getChildAt(r);
      if (a?.visible) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  static hasVisibleChildren(e) {
    for (let t = 0; t < e.numChildren; t++) if (e.getChildAt(t)?.visible) return true;
    return false;
  }
  static hideChildren(e) {
    for (let t = 0; t < e.numChildren; t++) {
      let r = e.getChildAt(t);
      if (r != null) {
        r.visible = false;
      }
    }
  }
  static moveChildrenToRow(e, t, r, a, s) {
    for (let o of t) {
      let d = e.getChildByName(o);
      if (d?.visible) {
        d.x = r;
        d.y = a;
        r += d.width + s;
      }
    }
  }
  static moveChildrenToColumn(e, t, r, a) {
    for (let s of t) {
      let o = e.getChildByName(s);
      if (o?.visible && o.height > 0) {
        o.y = r;
        r += o.height + a;
      }
    }
  }
  static layoutChildrenInArea(e, t, r, a = 0, s = 0) {
    let o = s;
    let d = 0;
    for (let c = 0; c < e.numChildren; c++) {
      let f = e.getChildAt(c);
      if (!(f == null || !f.visible)) {
        if (o > 0 && o + f.width > t) {
          o = 0;
          d += r;
        }
        f.x = o;
        f.y = d;
        o += f.width + a;
      }
    }
  }
  static setProc(e, t, r) {
    let a = e.findChildByName(t);
    if (a != null) {
      a.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      a.procedure = r;
    }
  }
  static setProcDirectly(e, t) {
    e.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
    e.procedure = t;
  }
  static trim(e) {
    if (e == null || e.length < 1) return e;
    for (; e.charAt(0) === " ";) e = e.substring(1);
    for (; e.charAt(e.length - 1) === " ";) e = e.substring(0, e.length - 1);
    return e;
  }
  static cutTextToWidth(e, t, r) {
    e.text = t;
    !(e.textWidth <= r) &&
      (NavigatorUtil.CUT_TO_WIDTH.beforeSearch(t, e, r),
      NavigatorUtil.binarySearch(NavigatorUtil.CUT_TO_WIDTH, t.length - 1));
  }
  static cutTextToHeight(e, t, r) {
    e.text = t;
    !(e.textHeight <= r) &&
      (NavigatorUtil.CUT_TO_HEIGHT.beforeSearch(t, e, r),
      NavigatorUtil.binarySearch(NavigatorUtil.CUT_TO_HEIGHT, t.length - 1));
  }
  static binarySearch(e, t) {
    let r = 0;
    let a = 0;
    for (;;) {
      if (r >= t) {
        e.test(a);
        return;
      }
      let s = r + Math.floor((t - r) / 2);
      if (e.test(s)) {
        t = s - 1;
      } else {
        a = Math.max(a, s);
        r = s + 1;
      }
    }
  }
  static containsMouse(e) {
    let t = new FlashPoint();
    e.getRelativeMousePosition(t);
    return t.x >= 0 && t.y >= 0 && t.x < e.width && t.y < e.height;
  }
};
