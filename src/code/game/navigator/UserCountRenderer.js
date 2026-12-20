var UserCountRenderer = class UserCountRenderer {
  constructor(navigator) {
    this._navigator = navigator;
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
    let childByName = d.findChildByName("txt");
    if (childByName != null) {
      childByName.text = `${r}`;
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
    let integer = this._navigator?.getInteger(s, a) ?? a;
    let d = (e * integer) / 100;
    return t >= d;
  }
  refreshBg(e, t) {
    let childByName = e.findChildByName("usercount_bg");
    if (!(childByName == null || childByName.tags[0] === t)) {
      childByName.tags.splice(0, childByName.tags.length);
      childByName.tags.push(t);
      childByName.bitmap = this._navigator?.getButtonImage(`usercount_fixed_${t}`) ?? null;
      childByName.disposesBitmap = false;
      childByName.invalidate();
    }
  }
};
