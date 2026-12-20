var RewardTrackTheme = class RewardTrackTheme {
  constructor(key, darkColor, mediumColor, lightColor, activeColor) {
    this._key = key;
    this._darkColor = darkColor;
    this._mediumColor = mediumColor;
    this._lightColor = lightColor;
    this._activeColor = activeColor;
  }
  static {
    __name(this, "RewardTrackTheme");
  }
  static BLUE = "blue";
  static ORANGE = "orange";
  static FOREST_GREEN = "forest_green";
  static RED = "red";
  static CYAN = "cyan";
  static RECOLORABLE_LIGHT = "RECOLORABLE_LIGHT";
  static RECOLORABLE_MEDIUM = "RECOLORABLE_MEDIUM";
  static RECOLORABLE_DARK = "RECOLORABLE_DARK";
  static resolve(key) {
    switch (key) {
      case RewardTrackTheme.ORANGE:
        return new RewardTrackTheme(RewardTrackTheme.ORANGE, 13203736, 16768946, 16773078, 16764817);
      case RewardTrackTheme.FOREST_GREEN:
        return new RewardTrackTheme(RewardTrackTheme.FOREST_GREEN, 4164165, 13494987, 14808031, 12115894);
      case RewardTrackTheme.RED:
        return new RewardTrackTheme(RewardTrackTheme.RED, 12077899, 15846604, 16309725, 15186104);
      case RewardTrackTheme.CYAN:
        return new RewardTrackTheme(RewardTrackTheme.CYAN, 2072243, 13103093, 14481403, 11921905);
      default:
        return new RewardTrackTheme(RewardTrackTheme.BLUE, 3503801, 13624057, 14543865, 12441327);
    }
  }
  applyTo(windowModel) {
    this.applyColor(windowModel);
    if ("numChildren" in windowModel && typeof windowModel.getChildAt == "function") {
      let container = windowModel;
      for (let i = 0; i < container.numChildren; i++) this.applyTo(container.getChildAt(i));
    }
  }
  applyColor(windowModel) {
    if (windowModel.tags.indexOf(RewardTrackTheme.RECOLORABLE_LIGHT) >= 0) {
      windowModel.color = this._lightColor;
    } else {
      if (windowModel.tags.indexOf(RewardTrackTheme.RECOLORABLE_MEDIUM) >= 0) {
        windowModel.color = this._mediumColor;
      } else {
        if (windowModel.tags.indexOf(RewardTrackTheme.RECOLORABLE_DARK) >= 0) {
          windowModel.color = this._darkColor;
        }
      }
    }
  }
  get key() {
    return this._key;
  }
  get darkColor() {
    return this._darkColor;
  }
  get lightColor() {
    return this._lightColor;
  }
  get activeColor() {
    return this._activeColor;
  }
};
