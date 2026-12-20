var DynamicStyleManager = class {
  static {
    __name(this, "DynamicStyleManager");
  }
  static _styles = null;
  static getStyle(name) {
    if (this._styles == null) {
      this.fillStyleTable();
    }
    return this._styles?.get(name) ?? new DynamicStyle();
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
    let shadowUnderIconStyle = new DynamicStyle();
    shadowUnderIconStyle.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 1] };
    shadowUnderIconStyle.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, -1],
      offsetY: 1,
      colorTransform: [0.7, 0.7, 0.7, 1, 0, 0, 0, 0],
    };
    shadowUnderIconStyle.hoverStyles = {
      etchingColor: 1207959552,
      etchingPoint: [0, 1],
      colorTransform: [1, 1, 1, 1, 77, 77, 77, 0],
    };
    dynamicStyle3.childDynamicStyles.set("#icon", shadowUnderIconStyle);
    let shadowUnderBackgroundStyle = new DynamicStyle();
    shadowUnderBackgroundStyle.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 1] };
    shadowUnderBackgroundStyle.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, 0],
      colorTransform: [0.9, 0.9, 0.9, 1, 0, 0, 0, 0],
    };
    shadowUnderBackgroundStyle.hoverStyles = {
      etchingColor: 1207959552,
      etchingPoint: [0, 1],
      colorTransform: [1, 1, 1, 1, 77, 77, 77, 0],
    };
    shadowUnderBackgroundStyle.disabledStyles = { colorTransform: [0.5, 0.5, 0.5, 0.7, 0, 0, 0, 0] };
    dynamicStyle3.childDynamicStyles.set("#bg", shadowUnderBackgroundStyle);
    let shadowUnderGentleStyle = new DynamicStyle(DynamicStyle.BRIGHTNESS_AND_SHADOW_UNDER_GENTLE);
    shadowUnderGentleStyle.defaultStyles = {};
    let shadowUnderGentleIconStyle = new DynamicStyle();
    shadowUnderGentleIconStyle.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 1] };
    shadowUnderGentleIconStyle.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, -1],
      offsetY: 1,
      colorTransform: [0.8, 0.8, 0.8, 1, 0, 0, 0, 0],
    };
    shadowUnderGentleIconStyle.hoverStyles = {
      etchingColor: 1207959552,
      etchingPoint: [0, 1],
      colorTransform: [1.1, 1.1, 1.1, 1, 30, 30, 30, 0],
    };
    shadowUnderGentleStyle.childDynamicStyles.set("#icon", shadowUnderGentleIconStyle);
    let rewardTrackItemStyle = new DynamicStyle(DynamicStyle.REWARD_TRACK_ITEM);
    rewardTrackItemStyle.defaultStyles = {};
    let rewardTrackItemIconStyle = new DynamicStyle();
    rewardTrackItemIconStyle.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 1] };
    rewardTrackItemIconStyle.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, -1],
      offsetY: 1,
      colorTransform: [0.8, 0.8, 0.8, 1, 0, 0, 0, 0],
    };
    rewardTrackItemIconStyle.hoverStyles = {
      etchingColor: 1207959552,
      etchingPoint: [0, 1],
      colorTransform: [1.1, 1.1, 1.1, 1, 15, 15, 15, 0],
    };
    rewardTrackItemIconStyle.disabledStyles = { colorTransform: [0.75, 0.75, 0.75, 0.8, 0, 0, 0, 0] };
    rewardTrackItemStyle.childDynamicStyles.set("#icon", rewardTrackItemIconStyle);
    let buttonStyle = new DynamicStyle(DynamicStyle.BUTTON);
    buttonStyle.defaultStyles = {};
    let buttonIconStyle = new DynamicStyle();
    buttonIconStyle.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 0] };
    buttonIconStyle.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, 0],
      offsetY: 1,
      colorTransform: [0.8, 0.8, 0.8, 1, 0, 0, 0, 0],
    };
    buttonIconStyle.hoverStyles = {
      etchingColor: 1207959552,
      etchingPoint: [0, 0],
      colorTransform: [1.1, 1.1, 1.1, 1, 15, 15, 15, 0],
    };
    buttonStyle.childDynamicStyles.set("#icon", buttonIconStyle);
    this._styles.set(DynamicStyle.STYLE_LIFTED_HOVER, dynamicStyle);
    this._styles.set(DynamicStyle.BRIGHTNESS_AND_SHADOW_UNDER, dynamicStyle3);
    this._styles.set(DynamicStyle.BRIGHTNESS_AND_SHADOW_UNDER_GENTLE, shadowUnderGentleStyle);
    this._styles.set(DynamicStyle.REWARD_TRACK_ITEM, rewardTrackItemStyle);
    this._styles.set(DynamicStyle.BUTTON, buttonStyle);
    let groupButtonStyle = new DynamicStyle(DynamicStyle._rf4b379939ea5bc);
    groupButtonStyle.defaultStyles = {};
    let groupButtonIconStyle = new DynamicStyle();
    groupButtonIconStyle.defaultStyles = { etchingColor: 1207959552, etchingPoint: [0, 0] };
    groupButtonIconStyle.pressedSyles = {
      etchingColor: 2147483648,
      etchingPoint: [0, 0],
      offsetY: 1,
      colorTransform: [0.78, 0.9, 0.98, 1, 0, 0, 0, 0],
    };
    groupButtonIconStyle.hoverStyles = {
      etchingColor: 1207959552,
      etchingPoint: [0, 0],
      colorTransform: [0.89, 0.95, 0.99, 1, 0, 0, 0, 0],
    };
    groupButtonIconStyle.disabledStyles = { colorTransform: [1, 1, 1, 1, 0, 0, 0, 0] };
    groupButtonStyle.childDynamicStyles.set("#icon", groupButtonIconStyle);
    this._styles.set(DynamicStyle._rf4b379939ea5bc, groupButtonStyle);
  }
};
