var CinematicEffectSettingsPreset = class CinematicEffectSettingsPreset extends WiredUIPreset {
  static {
    __name(this, "CinematicEffectSettingsPreset");
  }
  static POISON = 1;
  static DIZZY = 2;
  static FLASH = 3;
  static SHOCK = 5;
  static LOW_HEALTH = 6;
  static CLEAR = 8;
  static BLUR = 9;
  static DURATION_OPTION_TIMED = 0;
  static DURATION_OPTION_STAY_ACTIVE = 1;
  static MIN_DURATION_MS = 1e3;
  _effect;
  _cameraControlWarning;
  _duration;
  _durationModeGroup;
  _strength;
  _shakeOption;
  _content;
  setupPreset() {
    let presetManager = this._presetManager;
    let presetClass = CinematicEffectSettingsPreset;
    let effectIds = [
      0,
      presetClass.POISON,
      presetClass.DIZZY,
      presetClass.FLASH,
      4,
      presetClass.SHOCK,
      presetClass.LOW_HEALTH,
      presetClass.CLEAR,
      presetClass.BLUR,
    ].map((effectId) => new ExpandableDropdownOption(effectId, `\${wiredfurni.params.cinematic.fx.${effectId}}`));
    this._effect = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.cinematic.fx.type}", effectIds, () => this.updateEffectControls()),
    );
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.warningTextColor;
    this._cameraControlWarning = presetManager.createText(
      "${wiredfurni.params.cinematic.fx.camera_control_warning}",
      textParam,
    );
    this._cameraControlWarning.visible = false;
    this._duration = presetManager.createNumberInput(new NumberInputParam(1e3, presetClass.MIN_DURATION_MS, 6e4));
    this._durationModeGroup = presetManager.createRadioGroup([
      new RadioButtonParam(
        presetClass.DURATION_OPTION_TIMED,
        "${wiredfurni.params.cinematic.duration}",
        this._duration,
      ),
      new RadioButtonParam(
        presetClass.DURATION_OPTION_STAY_ACTIVE,
        "${wiredfurni.params.cinematic.fx.duration.stay_active}",
      ),
    ]);
    this._strength = presetManager.createNamedNumberInput(
      new NumberInputParam(50, 0, 100),
      "${wiredfurni.params.cinematic.fx.strength}",
    );
    this._shakeOption = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.params.cinematic.fx.shake}"),
    );
    this._content = presetManager.createSimpleListView(true, [
      presetManager.createSection(
        "${wiredfurni.params.cinematic.fx.type}",
        presetManager.createSimpleListView(true, [this._effect, this._cameraControlWarning]),
      ),
      presetManager.createSection(
        "${wiredfurni.params.cinematic.fx.settings}",
        presetManager.createSimpleListView(true, [this._durationModeGroup, this._strength, this._shakeOption]),
      ),
    ]);
  }
  load(event) {
    this._effect.selectedId = event.getInt(0);
    let int = event.getInt(1);
    this._duration.reset();
    if (int > 0) {
      this._duration.value = Math.max(CinematicEffectSettingsPreset.MIN_DURATION_MS, int);
    } else {
      if (!this.canStayActive) {
        this._duration.value = CinematicEffectSettingsPreset.MIN_DURATION_MS;
      }
    }
    this._durationModeGroup.selected = CinematicEffectSettingsPreset.DURATION_OPTION_TIMED;
    this._strength.value = event.getInt(2);
    this._shakeOption.selected = event.getBoolean(3);
    this.updateEffectControls();
    if (int === 0 && this.canStayActive) {
      this._durationModeGroup.selected = CinematicEffectSettingsPreset.DURATION_OPTION_STAY_ACTIVE;
    }
  }
  get intParams() {
    let duration =
      this._durationModeGroup.selected === CinematicEffectSettingsPreset.DURATION_OPTION_TIMED
        ? this._duration.value
        : 0;
    return [this._effect.selectedId, duration, this._strength.value, Number(this._shakeOption.selected)];
  }
  updateEffectControls() {
    let presetClass = CinematicEffectSettingsPreset;
    let selectedId = this._effect.selectedId;
    this._cameraControlWarning.visible =
      selectedId === presetClass.DIZZY || selectedId === presetClass.FLASH || selectedId === presetClass.BLUR;
    this._strength.visible = selectedId !== presetClass.CLEAR;
    this._shakeOption.visible = selectedId === presetClass.SHOCK;
    if (this._durationModeGroup.selected === presetClass.DURATION_OPTION_STAY_ACTIVE && !this.canStayActive) {
      this._durationModeGroup.selected = presetClass.DURATION_OPTION_TIMED;
    }
    this._durationModeGroup.setOptionDisabled(presetClass.DURATION_OPTION_STAY_ACTIVE, !this.canStayActive);
  }
  get canStayActive() {
    let presetClass = CinematicEffectSettingsPreset;
    let selectedId = this._effect.selectedId;
    return (
      selectedId === presetClass.POISON ||
      selectedId === presetClass.DIZZY ||
      selectedId === presetClass.LOW_HEALTH ||
      selectedId === presetClass.BLUR
    );
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._content.resizeToWidth(width);
  }
};
