var CameraEffect = class CameraEffect {
  constructor(name, type, matrixArray, blendmode, achievementLevel = 0) {
    this.name = name;
    this.type = type;
    this.matrixArray = matrixArray;
    this.blendmode = blendmode;
    this.achievementLevel = achievementLevel;
    this.description = CameraEffect._localizations?.getLocalization(`camera.effect.name.${name}`, name) ?? name;
  }
  static {
    __name(this, "CameraEffect");
  }
  static DEFAULT_EFFECT_STRENGTH = 0.5;
  static TYPE_COLORMATRIX = "colormatrix";
  static TYPE_COMPOSITE = "composite";
  static TYPE_FRAME = "frame";
  static _effects = null;
  static _availableEffectNames = [];
  static _maxValue = 1;
  static _localizations = null;
  _value = 0;
  isOn = false;
  button = null;
  description;
  get value() {
    return this._value;
  }
  set value(value) {
    this._value = value | 0;
  }
  static resetAllEffects() {
    for (let cameraEffect of CameraEffect._effects?.getValues() ?? []) {
      cameraEffect.value = CameraEffect.DEFAULT_EFFECT_STRENGTH * CameraEffect._maxValue;
      cameraEffect.setChosen(false);
    }
  }
  static setMaxValue(maxValue) {
    CameraEffect._maxValue = maxValue | 0;
  }
  getEffectStrength() {
    return this.value / CameraEffect._maxValue;
  }
  allowsOnlyOneInstance() {
    return this.type === CameraEffect.TYPE_FRAME;
  }
  usesEffectStrength() {
    return this.type !== CameraEffect.TYPE_FRAME;
  }
  static getEffects(availableEffects, localizationManager) {
    if (CameraEffect._effects == null) {
      CameraEffect._availableEffectNames = [];
      if (availableEffects != null)
        for (let effectName of availableEffects.split(","))
          CameraEffect._availableEffectNames.push(StringUtil.trim(effectName));
      CameraEffect._localizations = localizationManager;
      CameraEffect.initEffects();
    }
    return CameraEffect._effects;
  }
  static initEffects() {
    CameraEffect._effects = new HabboMap();
    CameraEffect.addEffect(
      "dark_sepia",
      CameraEffect.TYPE_COLORMATRIX,
      [0.4, 0.4, 0.1, 0, 110, 0.3, 0.4, 0.1, 0, 30, 0.3, 0.2, 0.1, 0, 0, 0, 0, 0, 1, 0],
      null,
    );
    CameraEffect.addEffect(
      "increase_saturation",
      CameraEffect.TYPE_COLORMATRIX,
      [2, -0.5, -0.5, 0, 0, -0.5, 2, -0.5, 0, 0, -0.5, -0.5, 2, 0, 0, 0, 0, 0, 1, 0],
      null,
    );
    CameraEffect.addEffect(
      "increase_contrast",
      CameraEffect.TYPE_COLORMATRIX,
      [1.5, 0, 0, 0, -50, 0, 1.5, 0, 0, -50, 0, 0, 1.5, 0, -50, 0, 0, 0, 1.5, 0],
      null,
    );
    CameraEffect.addEffect("shadow_multiply_02", CameraEffect.TYPE_COMPOSITE, null, BlendMode.MULTIPLY);
    CameraEffect.addEffect(
      "color_1",
      CameraEffect.TYPE_COLORMATRIX,
      [0.393, 0.769, 0.189, 0, 0, 0.349, 0.686, 0.168, 0, 0, 0.272, 0.534, 0.131, 0, 0, 0, 0, 0, 1, 0],
      null,
      1,
    );
    CameraEffect.addEffect(
      "hue_bright_sat",
      CameraEffect.TYPE_COLORMATRIX,
      [1, 0.6, 0.2, 0, -50, 0.2, 1, 0.6, 0, -50, 0.6, 0.2, 1, 0, -50, 0, 0, 0, 1, 0],
      null,
      1,
    );
    CameraEffect.addEffect("hearts_hardlight_02", CameraEffect.TYPE_COMPOSITE, null, BlendMode.HARDLIGHT, 1);
    CameraEffect.addEffect("texture_overlay", CameraEffect.TYPE_COMPOSITE, null, BlendMode.OVERLAY, 1);
    CameraEffect.addEffect("pinky_nrm", CameraEffect.TYPE_COMPOSITE, null, BlendMode.NORMAL, 1);
    CameraEffect.addEffect(
      "color_2",
      CameraEffect.TYPE_COLORMATRIX,
      [0.333, 0.333, 0.333, 0, 0, 0.333, 0.333, 0.333, 0, 0, 0.333, 0.333, 0.333, 0, 0, 0, 0, 0, 1, 0],
      null,
      2,
    );
    CameraEffect.addEffect(
      "night_vision",
      CameraEffect.TYPE_COLORMATRIX,
      [0, 0, 0, 0, 0, 0, 1.1, 0, 0, -50, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
      null,
      2,
    );
    CameraEffect.addEffect("stars_hardlight_02", CameraEffect.TYPE_COMPOSITE, null, BlendMode.HARDLIGHT, 2);
    CameraEffect.addEffect("coffee_mpl", CameraEffect.TYPE_COMPOSITE, null, BlendMode.MULTIPLY, 2);
    CameraEffect.addEffect("security_hardlight", CameraEffect.TYPE_COMPOSITE, null, BlendMode.HARDLIGHT, 3);
    CameraEffect.addEffect("bluemood_mpl", CameraEffect.TYPE_COMPOSITE, null, BlendMode.MULTIPLY, 3);
    CameraEffect.addEffect("rusty_mpl", CameraEffect.TYPE_COMPOSITE, null, BlendMode.MULTIPLY, 3);
    CameraEffect.addEffect(
      "decr_conrast",
      CameraEffect.TYPE_COLORMATRIX,
      [0.5, 0, 0, 0, 50, 0, 0.5, 0, 0, 50, 0, 0, 0.5, 0, 50, 0, 0, 0, 1, 0],
      null,
      4,
    );
    CameraEffect.addEffect(
      "green_2",
      CameraEffect.TYPE_COLORMATRIX,
      [0.5, 0.5, 0.5, 0, 0, 0.5, 0.5, 0.5, 0, 90, 0.5, 0.5, 0.5, 0, 0, 0, 0, 0, 1, 0],
      null,
      4,
    );
    CameraEffect.addEffect("alien_hrd", CameraEffect.TYPE_COMPOSITE, null, BlendMode.HARDLIGHT, 4);
    CameraEffect.addEffect(
      "color_3",
      CameraEffect.TYPE_COLORMATRIX,
      [0.609, 0.609, 0.082, 0, 0, 0.309, 0.609, 0.082, 0, 0, 0.309, 0.609, 0.082, 0, 0, 0, 0, 0, 1, 0],
      null,
      5,
    );
    CameraEffect.addEffect(
      "color_4",
      CameraEffect.TYPE_COLORMATRIX,
      [0.8, -0.8, 1, 0, 70, 0.8, -0.8, 1, 0, 70, 0.8, -0.8, 1, 0, 70, 0, 0, 0, 1, 0],
      null,
      5,
    );
    CameraEffect.addEffect("toxic_hrd", CameraEffect.TYPE_COMPOSITE, null, BlendMode.HARDLIGHT, 5);
    CameraEffect.addEffect(
      "hypersaturated",
      CameraEffect.TYPE_COLORMATRIX,
      [2, -1, 0, 0, 0, -1, 2, 0, 0, 0, 0, -1, 2, 0, 0, 0, 0, 0, 1, 0],
      null,
      6,
    );
    CameraEffect.addEffect(
      "Yellow",
      CameraEffect.TYPE_COLORMATRIX,
      [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
      null,
      6,
    );
    CameraEffect.addEffect("misty_hrd", CameraEffect.TYPE_COMPOSITE, null, BlendMode.HARDLIGHT, 6);
    CameraEffect.addEffect(
      "x_ray",
      CameraEffect.TYPE_COLORMATRIX,
      [0, 1.2, 0, 0, -100, 0, 2, 0, 0, -120, 0, 2, 0, 0, -120, 0, 0, 0, 1, 0],
      null,
      7,
    );
    CameraEffect.addEffect(
      "decrease_saturation",
      CameraEffect.TYPE_COLORMATRIX,
      [0.7, 0.2, 0.2, 0, 0, 0.2, 0.7, 0.2, 0, 0, 0.2, 0.2, 0.7, 0, 0, 0, 0, 0, 1, 0],
      null,
      7,
    );
    CameraEffect.addEffect("drops_mpl", CameraEffect.TYPE_COMPOSITE, null, BlendMode.MULTIPLY, 8);
    CameraEffect.addEffect("shiny_hrd", CameraEffect.TYPE_COMPOSITE, null, BlendMode.HARDLIGHT, 9);
    CameraEffect.addEffect("glitter_hrd", CameraEffect.TYPE_COMPOSITE, null, BlendMode.HARDLIGHT, 10);
    CameraEffect.addEffect("frame_gold", CameraEffect.TYPE_FRAME, null, null, 999);
    CameraEffect.addEffect("frame_gray_4", CameraEffect.TYPE_FRAME, null, null, 999);
    CameraEffect.addEffect("frame_black_2", CameraEffect.TYPE_FRAME, null, null, 999);
    CameraEffect.addEffect("frame_wood_2", CameraEffect.TYPE_FRAME, null, null, 999);
    CameraEffect.addEffect("finger_nrm", CameraEffect.TYPE_FRAME, null, null, 999);
    CameraEffect.addEffect(
      "color_5",
      CameraEffect.TYPE_COLORMATRIX,
      [3.309, 0.609, 1.082, 0.2, 0, 0.309, 0.609, 0.082, 0, 0, 1.309, 0.609, 0.082, 0, 0, 0, 0, 0, 1, 0],
      null,
      999,
    );
    CameraEffect.addEffect(
      "black_white_negative",
      CameraEffect.TYPE_COLORMATRIX,
      [-0.5, -0.5, -0.5, 0, 255, -0.5, -0.5, -0.5, 0, 255, -0.5, -0.5, -0.5, 0, 255, 0, 0, 0, 1, 0],
      null,
      999,
    );
    CameraEffect.addEffect(
      "blue",
      CameraEffect.TYPE_COLORMATRIX,
      [0.5, 0.5, 0.5, 0, -255, 0.5, 0.5, 0.5, 0, -170, 0.5, 0.5, 0.5, 0, 0, 0, 0, 0, 1, 0],
      null,
      999,
    );
    CameraEffect.addEffect(
      "red",
      CameraEffect.TYPE_COLORMATRIX,
      [0.5, 0.5, 0.5, 0, 0, 0.5, 0.5, 0.5, 0, -170, 0.5, 0.5, 0.5, 0, -170, 0, 0, 0, 1, 0],
      null,
      999,
    );
    CameraEffect.addEffect(
      "green",
      CameraEffect.TYPE_COLORMATRIX,
      [0.5, 0.5, 0.5, 0, -170, 0.5, 0.5, 0.5, 0, 0, 0.5, 0.5, 0.5, 0, -170, 0, 0, 0, 1, 0],
      null,
      999,
    );
  }
  static addEffect(name, type, matrixArray, blendmode, achievementLevel = 0) {
    if (CameraEffect._availableEffectNames.indexOf(name) >= 0) {
      CameraEffect._effects?.setProperty(name, new CameraEffect(name, type, matrixArray, blendmode, achievementLevel));
    }
  }
  getColorMatrixFilter(unscaled = false) {
    if (unscaled || this.matrixArray == null) return new FlashColorMatrixFilter(this.matrixArray ?? void 0);
    let blendedMatrix = [];
    let identityMatrix = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
    for (let i = 0; i < this.matrixArray.length; i += 1)
      blendedMatrix.push(
        this.matrixArray[i] * this.getEffectStrength() + identityMatrix[i] * (1 - this.getEffectStrength()),
      );
    return new FlashColorMatrixFilter(blendedMatrix);
  }
  setChosen(chosen) {
    this.isOn = chosen;
    if (this.button != null) {
      this.setSelectionHighlight(this.isOn);
      let removeEffectButton = this.button.findChildByName("remove_effect_button");
      if (removeEffectButton != null) {
        removeEffectButton.visible = this.isOn;
      }
      if (!this.allowsOnlyOneInstance()) {
        let activeIndicator = this.button.findChildByName("active_indicator");
        if (activeIndicator != null) {
          activeIndicator.visible = this.isOn;
        }
      }
    }
  }
  setSelectionHighlight(selected) {
    let selectedIndicator = this.button?.findChildByName("selected_indicator");
    if (selectedIndicator != null) {
      selectedIndicator.visible = selected;
    }
  }
  turnOffHighlight() {
    this.setSelectionHighlight(false);
  }
};
