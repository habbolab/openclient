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
  constructor(name = "") {
    this.name = name;
  }
  getStyleByWindowState(windowState) {
    switch (windowState) {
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
  getChildDynamicStyleByKey(key) {
    return this.childDynamicStyles.get(key) ?? new DynamicStyle();
  }
  getChildStyle(windowController) {
    for (let tag of windowController.tags) if (tag.charAt(0) === "#") return this.getChildDynamicStyleByKey(tag);
    return null;
  }
  getColorValue(windowState) {
    let colorTransform = this.getStyleByWindowState(windowState).colorTransform;
    if (!colorTransform) return null;
    let hex = "";
    for (let i = 0; i < 3; i++) {
      let channel = colorTransform[i] * 255 + colorTransform[i + 4];
      hex += Number(Math.min(255, channel)).toString(16);
    }
    return parseInt(hex, 16);
  }
  getColorTransform(windowState) {
    let styleByWindowState = this.getStyleByWindowState(windowState);
    let colorTransform = styleByWindowState.colorTransform;
    if (!colorTransform) return new ColorTransform();
    let tint = styleByWindowState.tint ?? [255, 255, 255];
    return new ColorTransform(
      (colorTransform[0] * tint[0]) / 255,
      (colorTransform[1] * tint[1]) / 255,
      (colorTransform[2] * tint[2]) / 255,
      colorTransform[3],
      colorTransform[4],
      colorTransform[5],
      colorTransform[6],
      colorTransform[7],
    );
  }
};
