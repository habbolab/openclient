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
  refreshUserCount(maxUsers, container, userCount, toolTip, x, y) {
    let userCountWindow = container.findChildByName(UserCountRenderer.USERCOUNT_ELEMENT_NAME);
    if (userCountWindow == null) {
      userCountWindow = this._navigator?.getXmlWindow("grs_usercount");
      if (userCountWindow == null) return;
      userCountWindow.name = UserCountRenderer.USERCOUNT_ELEMENT_NAME;
      userCountWindow.x = x;
      userCountWindow.y = y;
      container.addChild(userCountWindow);
    }
    userCountWindow.toolTipCaption = toolTip;
    let text = userCountWindow.findChildByName("txt");
    if (text != null) {
      text.text = `${userCount}`;
    }
    this.refreshBg(userCountWindow, this.getBgColor(maxUsers, userCount));
    userCountWindow.visible = true;
  }
  getBgColor(maxUsers, userCount) {
    return userCount === 0
      ? "b"
      : this.isOverBgColorLimit(maxUsers, userCount, "red", 92)
        ? "r"
        : this.isOverBgColorLimit(maxUsers, userCount, "orange", 80)
          ? "o"
          : this.isOverBgColorLimit(maxUsers, userCount, "yellow", 50)
            ? "y"
            : "g";
  }
  isOverBgColorLimit(maxUsers, userCount, color, defaultPercent) {
    let key = `navigator.colorlimit.${color}`;
    let integer = this._navigator?.getInteger(key, defaultPercent) ?? defaultPercent;
    let limit = (maxUsers * integer) / 100;
    return userCount >= limit;
  }
  refreshBg(userCountWindow, color) {
    let usercountBackground = userCountWindow.findChildByName("usercount_bg");
    if (!(usercountBackground == null || usercountBackground.tags[0] === color)) {
      usercountBackground.tags.splice(0, usercountBackground.tags.length);
      usercountBackground.tags.push(color);
      usercountBackground.bitmap = this._navigator?.getButtonImage(`usercount_fixed_${color}`) ?? null;
      usercountBackground.disposesBitmap = false;
      usercountBackground.invalidate();
    }
  }
};
