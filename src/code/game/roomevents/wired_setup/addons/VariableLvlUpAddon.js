var VariableLvlUpAddon = class VariableLvlUpAddon extends DefaultAddonType {
  static {
    __name(this, "VariableLvlUpAddon");
  }
  static MODE_MANUAL = 0;
  static MODE_LINEAR = 1;
  static MODE_EXPONENTIAL = 2;
  _modeOptionGroup = null;
  _interpolationTextArea = null;
  _stepSizeInput = null;
  _maxLevel1 = null;
  _firstLevelXpInput = null;
  _increaseFactorInput = null;
  _maxLevel2 = null;
  _previewPreset = null;
  _subVariableCreator = null;
  _cachedIntParams = null;
  _cachedStringParam = null;
  get code() {
    return AddonCodes.VARIABLE_LEVEL_UP;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let keyPrefix = "wiredfurni.params.levelup.";
    let radioButtonParams = [];
    let radioButtonParam = new RadioButtonParam(1, this.loc(keyPrefix + "mode.1"));
    this._stepSizeInput = presetManager.createNamedNumberInput(
      new NumberInputParam(100, 1, 1e5, 35),
      this.loc(keyPrefix + "step_size"),
    );
    this._maxLevel1 = presetManager.createNamedNumberInput(
      new NumberInputParam(50, 2, 1e5, 20),
      this.loc(keyPrefix + "max_level"),
    );
    radioButtonParam.extra2 = presetManager.createSimpleListView(true, [this._stepSizeInput, this._maxLevel1]);
    let exponentialModeParam = new RadioButtonParam(2, this.loc(keyPrefix + "mode.2"));
    this._firstLevelXpInput = presetManager.createNamedNumberInput(
      new NumberInputParam(100, 1, 1e5, 35),
      this.loc(keyPrefix + "first_level_xp"),
    );
    this._increaseFactorInput = presetManager.createNamedNumberInput(
      new NumberInputParam(20, 1, 1e5, 35),
      this.loc(keyPrefix + "increase_factor"),
    );
    this._maxLevel2 = presetManager.createNamedNumberInput(
      new NumberInputParam(50, 2, 1e5, 20),
      this.loc(keyPrefix + "max_level"),
    );
    exponentialModeParam.extra2 = presetManager.createSimpleListView(true, [
      this._firstLevelXpInput,
      this._increaseFactorInput,
      this._maxLevel2,
    ]);
    let manualModeParam = new RadioButtonParam(0, this.loc(keyPrefix + "mode.0"));
    this._interpolationTextArea = presetManager.createTextArea(
      new TextAreaParam(60, -1, -1, 30, 1e3, "", this.loc(keyPrefix + "interpolation_placeholder"), "0123456789=\r"),
    );
    manualModeParam.extra2 = this._interpolationTextArea;
    radioButtonParams.push(radioButtonParam, exponentialModeParam, manualModeParam);
    this._modeOptionGroup = presetManager.createRadioGroup(radioButtonParams);
    let section = presetManager.createSection(
      this.loc(keyPrefix + "mode"),
      this._modeOptionGroup,
      SectionParam.EXPANDED,
    );
    this._previewPreset = presetManager.createLevelXpPreview([1, 2, 3, 5, 10, 20]);
    let previewSection = presetManager.createSection(
      this.loc(keyPrefix + "preview"),
      this._previewPreset,
      SectionParam.COLLAPSED,
    );
    let subVariableParams = [
      new SubVariableParam(0, "current_level"),
      new SubVariableParam(1, "current_xp"),
      new SubVariableParam(2, "progress"),
      new SubVariableParam(3, "progress_percentage"),
      new SubVariableParam(4, "xp_required"),
      new SubVariableParam(5, "xp_remaining"),
      new SubVariableParam(6, "is_maxed"),
      new SubVariableParam(7, "max_level"),
    ];
    this._subVariableCreator = presetManager.createSubVariableCreator(keyPrefix + "subvariable.", subVariableParams);
    let subVariableSection = presetManager.createSection(
      this.loc("wiredfurni.params.create_subvariables"),
      this._subVariableCreator,
      SectionParam.EXPANDED,
    );
    wiredUIBuilder.addElements(section, previewSection, subVariableSection);
  }
  onEditStart(triggerable) {
    let int = triggerable.getInt(0);
    let mode = triggerable.getInt(1);
    let int3 = triggerable.getInt(2);
    let int4 = triggerable.getInt(3);
    let int5 = triggerable.getInt(4);
    let stringParam = triggerable.stringParam;
    this._subVariableCreator.mask = int;
    this._modeOptionGroup.selected = mode;
    this._interpolationTextArea.reset();
    this._maxLevel1.reset();
    this._maxLevel2.reset();
    this._stepSizeInput.reset();
    this._firstLevelXpInput.reset();
    this._increaseFactorInput.reset();
    if (mode === VariableLvlUpAddon.MODE_MANUAL) {
      this._interpolationTextArea.text = stringParam;
    } else {
      if (mode === VariableLvlUpAddon.MODE_LINEAR) {
        this._stepSizeInput.value = int3;
        this._maxLevel1.value = int4;
      } else {
        if (mode === VariableLvlUpAddon.MODE_EXPONENTIAL) {
          this._firstLevelXpInput.value = int3;
          this._increaseFactorInput.value = int4;
          this._maxLevel2.value = int5;
        }
      }
    }
    this.roomEvents.context.registerUpdateReceiver(this, 0);
  }
  onEditEnd() {
    this.roomEvents.context.removeUpdateReceiver(this);
  }
  readIntParamsFromForm() {
    let intParams = [];
    intParams.push(this._subVariableCreator.mask);
    let selected = this._modeOptionGroup.selected;
    intParams.push(selected);
    if (selected === VariableLvlUpAddon.MODE_LINEAR) {
      intParams.push(this._stepSizeInput.value);
      intParams.push(this._maxLevel1.value);
    } else {
      if (selected === VariableLvlUpAddon.MODE_EXPONENTIAL) {
        intParams.push(this._firstLevelXpInput.value);
        intParams.push(this._increaseFactorInput.value);
        intParams.push(this._maxLevel2.value);
      }
    }
    return intParams;
  }
  readStringParamFromForm() {
    return this._modeOptionGroup.selected === VariableLvlUpAddon.MODE_MANUAL ? this._interpolationTextArea.text : "";
  }
  update(elapsed) {
    if (this._previewPreset == null) return;
    let intParams = this.readIntParamsFromForm();
    let stringParam = this.readStringParamFromForm();
    if (
      this._cachedIntParams == null ||
      !RoomEventsUtil.compareIntArrays(this._cachedIntParams, intParams) ||
      this._cachedStringParam !== stringParam
    ) {
      let levelUpper = this.simulateLevelUpper();
      let previewXps = [];
      if (levelUpper != null)
        for (let level of this._previewPreset.previewLevels) {
          if (level <= 0 || level > levelUpper.maxLevel) break;
          previewXps.push(levelUpper.xpForLevel(level));
        }
      this._previewPreset.setPreviewXps(previewXps);
    }
    this._cachedIntParams = intParams;
    this._cachedStringParam = stringParam;
  }
  simulateLevelUpper() {
    let selected = this._modeOptionGroup.selected;
    if (selected === VariableLvlUpAddon.MODE_MANUAL) {
      let levelToXpMap = this.parseLevelToXpMap();
      return levelToXpMap == null ? null : new InterpolateLevelUpper(levelToXpMap);
    }
    return selected === VariableLvlUpAddon.MODE_LINEAR
      ? new LinearLevelUpper(this._stepSizeInput.value, this._maxLevel1.value)
      : selected === VariableLvlUpAddon.MODE_EXPONENTIAL
        ? new ExponentialLevelUpper(
            this._firstLevelXpInput.value,
            this._increaseFactorInput.value,
            this._maxLevel2.value,
          )
        : null;
  }
  parseLevelToXpMap() {
    let stringParam = this.readStringParamFromForm();
    let habboMap = new HabboMap();
    let lines = stringParam.split(`
`);
    let previousLevel = 1;
    let previousXp = 0;
    for (let line of lines) {
      let parts = line.split("=", 2);
      if (parts.length < 2) continue;
      let level = Number(parts[0]);
      let xp = Number(parts[1]);
      if (!(!Number.isFinite(level) || !Number.isFinite(xp))) {
        if (level <= previousLevel || xp <= previousXp) return null;
        habboMap.add(level, xp);
        previousLevel = level;
        previousXp = xp;
      }
    }
    return habboMap;
  }
  dispose() {}
  get disposed() {
    return false;
  }
};
