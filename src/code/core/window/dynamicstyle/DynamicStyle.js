var DynamicStyle = class DynamicStyle {
  static {
    __name(this, "DynamicStyle");
  }
  static STYLE_LIFTED_HOVER = "lifted_hover";
  static _rf4b379939ea5bc = "group_button";
  static BUTTON = "button";
  static BRIGHTNESS_AND_SHADOW_UNDER = "brightness_and_shadow_under";
  static BRIGHTNESS_AND_SHADOW_UNDER_GENTLE = "brightness_and_shadow_under_gentle";
  static REWARD_TRACK_ITEM = "reward_track_item";
  name;
  hoverStyles = {};
  defaultStyles = {};
  pressedSyles = {};
  disabledStyles = { colorTransform: [1, 1, 1, 0.5, 0, 0, 0, 0] };
  childDynamicStyles = new Map();
  constructor(e = "") {
    this.name = e;
  }
  getStyleByWindowState(e) {
    switch (e) {
      case WindowState.WINDOW_STATE_PRESSED:
        return this.pressedSyles;
      case WindowState.WINDOW_STATE_HOVERING:
        return this.hoverStyles;
      case WindowState.WINDOW_STATE_DEFAULT:
        return this.defaultStyles;
      case WindowState.WINDOW_STATE_DISABLED:
        return this.disabledStyles;
      default:
        return {};
    }
  }
  getChildDynamicStyleByKey(e) {
    return this.childDynamicStyles.get(e) ?? new DynamicStyle();
  }
  getChildStyle(e) {
    for (let t of e.tags) if (t.charAt(0) === "#") return this.getChildDynamicStyleByKey(t);
    return null;
  }
  getColorValue(e) {
    let t = this.getStyleByWindowState(e).colorTransform;
    if (!t) return null;
    let r = "";
    for (let a = 0; a < 3; a++) {
      let s = t[a] * 255 + t[a + 4];
      r += Number(Math.min(255, s)).toString(16);
    }
    return parseInt(r, 16);
  }
  getColorTransform(e) {
    let t = this.getStyleByWindowState(e);
    let r = t.colorTransform;
    if (!r) return new ColorTransform();
    let a = t.tint ?? [255, 255, 255];
    return new ColorTransform(
      (r[0] * a[0]) / 255,
      (r[1] * a[1]) / 255,
      (r[2] * a[2]) / 255,
      r[3],
      r[4],
      r[5],
      r[6],
      r[7],
    );
  }
};
