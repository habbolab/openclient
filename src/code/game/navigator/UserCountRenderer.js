var UserCountRenderer = class UserCountRenderer {
  constructor(e) {
    this._navigator = e;
  }
  static {
    __name(this, "UserCountRenderer");
  }
  static USERCOUNT_ELEMENT_NAME = "usercount";
  dispose() {
    this._navigator = null;
  }
  refreshUserCount(e, t, r, a, s, o) {
    let d = t.findChildByName(UserCountRenderer.USERCOUNT_ELEMENT_NAME);
    if (d == null) {
      d = this._navigator?.getXmlWindow("grs_usercount");
      if (d == null) return;
      d.name = UserCountRenderer.USERCOUNT_ELEMENT_NAME;
      d.x = s;
      d.y = o;
      t.addChild(d);
    }
    d.toolTipCaption = a;
    let c = d.findChildByName("txt");
    if (c != null) {
      c.text = `${r}`;
    }
    this.refreshBg(d, this.getBgColor(e, r));
    d.visible = true;
  }
  getBgColor(e, t) {
    return t === 0
      ? "b"
      : this.isOverBgColorLimit(e, t, "red", 92)
        ? "r"
        : this.isOverBgColorLimit(e, t, "orange", 80)
          ? "o"
          : this.isOverBgColorLimit(e, t, "yellow", 50)
            ? "y"
            : "g";
  }
  isOverBgColorLimit(e, t, r, a) {
    let s = `navigator.colorlimit.${r}`;
    let o = this._navigator?.getInteger(s, a) ?? a;
    let d = (e * o) / 100;
    return t >= d;
  }
  refreshBg(e, t) {
    let r = e.findChildByName("usercount_bg");
    if (!(r == null || r.tags[0] === t)) {
      r.tags.splice(0, r.tags.length);
      r.tags.push(t);
      r.bitmap = this._navigator?.getButtonImage(`usercount_fixed_${t}`) ?? null;
      r.disposesBitmap = false;
      r.invalidate();
    }
  }
};
