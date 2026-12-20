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
    let a = "wiredfurni.params.levelup.";
    let s = [];
    let radioButtonParam = new RadioButtonParam(1, this.loc(a + "mode.1"));
    this._stepSizeInput = presetManager.createNamedNumberInput(
      new NumberInputParam(100, 1, 1e5, 35),
      this.loc(a + "step_size"),
    );
    this._maxLevel1 = presetManager.createNamedNumberInput(
      new NumberInputParam(50, 2, 1e5, 20),
      this.loc(a + "max_level"),
    );
    radioButtonParam.extra2 = presetManager.createSimpleListView(true, [this._stepSizeInput, this._maxLevel1]);
    let radioButtonParam2 = new RadioButtonParam(2, this.loc(a + "mode.2"));
    this._firstLevelXpInput = presetManager.createNamedNumberInput(
      new NumberInputParam(100, 1, 1e5, 35),
      this.loc(a + "first_level_xp"),
    );
    this._increaseFactorInput = presetManager.createNamedNumberInput(
      new NumberInputParam(20, 1, 1e5, 35),
      this.loc(a + "increase_factor"),
    );
    this._maxLevel2 = presetManager.createNamedNumberInput(
      new NumberInputParam(50, 2, 1e5, 20),
      this.loc(a + "max_level"),
    );
    radioButtonParam2.extra2 = presetManager.createSimpleListView(true, [
      this._firstLevelXpInput,
      this._increaseFactorInput,
      this._maxLevel2,
    ]);
    let radioButtonParam3 = new RadioButtonParam(0, this.loc(a + "mode.0"));
    this._interpolationTextArea = presetManager.createTextArea(
      new TextAreaParam(60, -1, -1, 30, 1e3, "", this.loc(a + "interpolation_placeholder"), "0123456789=\r"),
    );
    radioButtonParam3.extra2 = this._interpolationTextArea;
    s.push(radioButtonParam, radioButtonParam2, radioButtonParam3);
    this._modeOptionGroup = presetManager.createRadioGroup(s);
    let section = presetManager.createSection(this.loc(a + "mode"), this._modeOptionGroup, SectionParam.EXPANDED);
    this._previewPreset = presetManager.createLevelXpPreview([1, 2, 3, 5, 10, 20]);
    let section2 = presetManager.createSection(this.loc(a + "preview"), this._previewPreset, SectionParam.COLLAPSED);
    let b = [
      new SubVariableParam(0, "current_level"),
      new SubVariableParam(1, "current_xp"),
      new SubVariableParam(2, "progress"),
      new SubVariableParam(3, "progress_percentage"),
      new SubVariableParam(4, "xp_required"),
      new SubVariableParam(5, "xp_remaining"),
      new SubVariableParam(6, "is_maxed"),
      new SubVariableParam(7, "max_level"),
    ];
    this._subVariableCreator = presetManager.createSubVariableCreator(a + "subvariable.", b);
    let section3 = presetManager.createSection(
      this.loc("wiredfurni.params.create_subvariables"),
      this._subVariableCreator,
      SectionParam.EXPANDED,
    );
    wiredUIBuilder.addElements(section, section2, section3);
  }
  onEditStart(triggerable) {
    let int = triggerable.getInt(0);
    let int2 = triggerable.getInt(1);
    let int3 = triggerable.getInt(2);
    let s = triggerable.getInt(3);
    let o = triggerable.getInt(4);
    let stringParam = triggerable.stringParam;
    this._subVariableCreator.mask = int;
    this._modeOptionGroup.selected = int2;
    this._interpolationTextArea.reset();
    this._maxLevel1.reset();
    this._maxLevel2.reset();
    this._stepSizeInput.reset();
    this._firstLevelXpInput.reset();
    this._increaseFactorInput.reset();
    if (int2 === VariableLvlUpAddon.MODE_MANUAL) {
      this._interpolationTextArea.text = stringParam;
    } else {
      if (int2 === VariableLvlUpAddon.MODE_LINEAR) {
        this._stepSizeInput.value = int3;
        this._maxLevel1.value = s;
      } else {
        if (int2 === VariableLvlUpAddon.MODE_EXPONENTIAL) {
          this._firstLevelXpInput.value = int3;
          this._increaseFactorInput.value = s;
          this._maxLevel2.value = o;
        }
      }
    }
    this.roomEvents.context.registerUpdateReceiver(this, 0);
  }
  onEditEnd() {
    this.roomEvents.context.removeUpdateReceiver(this);
  }
  readIntParamsFromForm() {
    let e = [];
    e.push(this._subVariableCreator.mask);
    let selected = this._modeOptionGroup.selected;
    e.push(selected);
    if (selected === VariableLvlUpAddon.MODE_LINEAR) {
      e.push(this._stepSizeInput.value);
      e.push(this._maxLevel1.value);
    } else {
      if (selected === VariableLvlUpAddon.MODE_EXPONENTIAL) {
        e.push(this._firstLevelXpInput.value);
        e.push(this._increaseFactorInput.value);
        e.push(this._maxLevel2.value);
      }
    }
    return e;
  }
  readStringParamFromForm() {
    return this._modeOptionGroup.selected === VariableLvlUpAddon.MODE_MANUAL ? this._interpolationTextArea.text : "";
  }
  update(e) {
    if (this._previewPreset == null) return;
    let t = this.readIntParamsFromForm();
    let r = this.readStringParamFromForm();
    if (
      this._cachedIntParams == null ||
      !RoomEventsUtil.compareIntArrays(this._cachedIntParams, t) ||
      this._cachedStringParam !== r
    ) {
      let s = this.simulateLevelUpper();
      let o = [];
      if (s != null)
        for (let d of this._previewPreset.previewLevels) {
          if (d <= 0 || d > s.maxLevel) break;
          o.push(s.xpForLevel(d));
        }
      this._previewPreset.setPreviewXps(o);
    }
    this._cachedIntParams = t;
    this._cachedStringParam = r;
  }
  simulateLevelUpper() {
    let selected = this._modeOptionGroup.selected;
    if (selected === VariableLvlUpAddon.MODE_MANUAL) {
      let t = this.parseLevelToXpMap();
      return t == null ? null : new InterpolateLevelUpper(t);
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
    let e = this.readStringParamFromForm();
    let habboMap = new HabboMap();
    let r = e.split(`
`);
    let a = 1;
    let s = 0;
    for (let o of r) {
      let d = o.split("=", 2);
      if (d.length < 2) continue;
      let c = Number(d[0]);
      let f = Number(d[1]);
      if (!(!Number.isFinite(c) || !Number.isFinite(f))) {
        if (c <= a || f <= s) return null;
        habboMap.add(c, f);
        a = c;
        s = f;
      }
    }
    return habboMap;
  }
  dispose() {}
  get disposed() {
    return false;
  }
};
