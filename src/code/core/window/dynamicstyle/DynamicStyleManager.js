var DynamicStyleManager = class {
  static {
    __name(this, "DynamicStyleManager");
  }
  static _styles = null;
  static getStyle(e) {
    if (this._styles == null) {
      this.fillStyleTable();
    }
    return this._styles?.get(e) ?? new DynamicStyle();
  }
  static fillStyleTable() {
    this._styles = new Map();
    let dynamicStyle = new DynamicStyle(DynamicStyle.STYLE_LIFTED_HOVER);
    dynamicStyle.defaultStyles = {};
    dynamicStyle.pressedSyles = { offsetX: 1, colorTransform: [1, 0.7, 0.7, 0.7, 0, 0, 0, 0] };
    dynamicStyle.hoverStyles = { offsetY: -1, offsetX: -1 };
    let dynamicStyle2 = new DynamicStyle();
    dynamicStyle2.defaultStyles = { etchingColor: 1207959552, etchingPoint: [1, 1] };
    dynamicStyle2.hoverStyles = { etchingColor: 2147483648, etchingPoint: [2, 2] };
    dynamicStyle2.pressedSyles = { etchingColor: 1207959552, etchingPoint: [-1, -1] };
    dynamicStyle.childDynamicStyles.set("#icon", dynamicStyle2);
    let dynamicStyle3 = new DynamicStyle(DynamicStyle.BRIGHTNESS_AND_SHADOW_UNDER);
    dynamicStyle3.defaultStyles = {};
    let a = new DynamicStyle();
    a.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 1] };
    a.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, -1],
      offsetY: 1,
      colorTransform: [0.7, 0.7, 0.7, 1, 0, 0, 0, 0],
    };
    a.hoverStyles = { etchingColor: 1207959552, etchingPoint: [0, 1], colorTransform: [1, 1, 1, 1, 77, 77, 77, 0] };
    dynamicStyle3.childDynamicStyles.set("#icon", a);
    let s = new DynamicStyle();
    s.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 1] };
    s.pressedSyles = { etchingColor: 2147483648, etchingPoint: [0, 0], colorTransform: [0.9, 0.9, 0.9, 1, 0, 0, 0, 0] };
    s.hoverStyles = { etchingColor: 1207959552, etchingPoint: [0, 1], colorTransform: [1, 1, 1, 1, 77, 77, 77, 0] };
    s.disabledStyles = { colorTransform: [0.5, 0.5, 0.5, 0.7, 0, 0, 0, 0] };
    dynamicStyle3.childDynamicStyles.set("#bg", s);
    let o = new DynamicStyle(DynamicStyle.BRIGHTNESS_AND_SHADOW_UNDER_GENTLE);
    o.defaultStyles = {};
    let d = new DynamicStyle();
    d.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 1] };
    d.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, -1],
      offsetY: 1,
      colorTransform: [0.8, 0.8, 0.8, 1, 0, 0, 0, 0],
    };
    d.hoverStyles = {
      etchingColor: 1207959552,
      etchingPoint: [0, 1],
      colorTransform: [1.1, 1.1, 1.1, 1, 30, 30, 30, 0],
    };
    o.childDynamicStyles.set("#icon", d);
    let c = new DynamicStyle(DynamicStyle.REWARD_TRACK_ITEM);
    c.defaultStyles = {};
    let f = new DynamicStyle();
    f.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 1] };
    f.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, -1],
      offsetY: 1,
      colorTransform: [0.8, 0.8, 0.8, 1, 0, 0, 0, 0],
    };
    f.hoverStyles = {
      etchingColor: 1207959552,
      etchingPoint: [0, 1],
      colorTransform: [1.1, 1.1, 1.1, 1, 15, 15, 15, 0],
    };
    f.disabledStyles = { colorTransform: [0.75, 0.75, 0.75, 0.8, 0, 0, 0, 0] };
    c.childDynamicStyles.set("#icon", f);
    let l = new DynamicStyle(DynamicStyle.BUTTON);
    l.defaultStyles = {};
    let b = new DynamicStyle();
    b.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 0] };
    b.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, 0],
      offsetY: 1,
      colorTransform: [0.8, 0.8, 0.8, 1, 0, 0, 0, 0],
    };
    b.hoverStyles = {
      etchingColor: 1207959552,
      etchingPoint: [0, 0],
      colorTransform: [1.1, 1.1, 1.1, 1, 15, 15, 15, 0],
    };
    l.childDynamicStyles.set("#icon", b);
    this._styles.set(DynamicStyle.STYLE_LIFTED_HOVER, dynamicStyle);
    this._styles.set(DynamicStyle.BRIGHTNESS_AND_SHADOW_UNDER, dynamicStyle3);
    this._styles.set(DynamicStyle.BRIGHTNESS_AND_SHADOW_UNDER_GENTLE, o);
    this._styles.set(DynamicStyle.REWARD_TRACK_ITEM, c);
    this._styles.set(DynamicStyle.BUTTON, l);
    let _ = new DynamicStyle(DynamicStyle._rf4b379939ea5bc);
    _.defaultStyles = {};
    let u = new DynamicStyle();
    u.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 0] };
    u.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, 0],
      offsetY: 1,
      colorTransform: [0.78, 0.9, 0.98, 1, 0, 0, 0, 0],
    };
    u.hoverStyles = {
      etchingColor: 1207959552,
      etchingPoint: [0, 0],
      colorTransform: [0.89, 0.95, 0.99, 1, 0, 0, 0, 0],
    };
    u.disabledStyles = { colorTransform: [1, 1, 1, 1, 0, 0, 0, 0] };
    _.childDynamicStyles.set("#icon", u);
    this._styles.set(DynamicStyle._rf4b379939ea5bc, _);
  }
};
