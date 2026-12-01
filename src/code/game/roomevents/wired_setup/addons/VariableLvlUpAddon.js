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
  buildInputs(e, t, r) {
    let a = "wiredfurni.params.levelup.";
    let s = [];
    let o = new RadioButtonParam(1, this.loc(a + "mode.1"));
    this._stepSizeInput = e.createNamedNumberInput(new NumberInputParam(100, 1, 1e5, 35), this.loc(a + "step_size"));
    this._maxLevel1 = e.createNamedNumberInput(new NumberInputParam(50, 2, 1e5, 20), this.loc(a + "max_level"));
    o.extra2 = e.createSimpleListView(true, [this._stepSizeInput, this._maxLevel1]);
    let d = new RadioButtonParam(2, this.loc(a + "mode.2"));
    this._firstLevelXpInput = e.createNamedNumberInput(
      new NumberInputParam(100, 1, 1e5, 35),
      this.loc(a + "first_level_xp"),
    );
    this._increaseFactorInput = e.createNamedNumberInput(
      new NumberInputParam(20, 1, 1e5, 35),
      this.loc(a + "increase_factor"),
    );
    this._maxLevel2 = e.createNamedNumberInput(new NumberInputParam(50, 2, 1e5, 20), this.loc(a + "max_level"));
    d.extra2 = e.createSimpleListView(true, [this._firstLevelXpInput, this._increaseFactorInput, this._maxLevel2]);
    let c = new RadioButtonParam(0, this.loc(a + "mode.0"));
    this._interpolationTextArea = e.createTextArea(
      new TextAreaParam(60, -1, -1, 30, 1e3, "", this.loc(a + "interpolation_placeholder"), "0123456789=\r"),
    );
    c.extra2 = this._interpolationTextArea;
    s.push(o, d, c);
    this._modeOptionGroup = e.createRadioGroup(s);
    let f = e.createSection(this.loc(a + "mode"), this._modeOptionGroup, SectionParam.EXPANDED);
    this._previewPreset = e.createLevelXpPreview([1, 2, 3, 5, 10, 20]);
    let l = e.createSection(this.loc(a + "preview"), this._previewPreset, SectionParam.COLLAPSED);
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
    this._subVariableCreator = e.createSubVariableCreator(a + "subvariable.", b);
    let _ = e.createSection(
      this.loc("wiredfurni.params.create_subvariables"),
      this._subVariableCreator,
      SectionParam.EXPANDED,
    );
    r.addElements(f, l, _);
  }
  onEditStart(e) {
    let t = e.getInt(0);
    let r = e.getInt(1);
    let a = e.getInt(2);
    let s = e.getInt(3);
    let o = e.getInt(4);
    let d = e.stringParam;
    this._subVariableCreator.mask = t;
    this._modeOptionGroup.selected = r;
    this._interpolationTextArea.reset();
    this._maxLevel1.reset();
    this._maxLevel2.reset();
    this._stepSizeInput.reset();
    this._firstLevelXpInput.reset();
    this._increaseFactorInput.reset();
    if (r === VariableLvlUpAddon.MODE_MANUAL) {
      this._interpolationTextArea.text = d;
    } else {
      if (r === VariableLvlUpAddon.MODE_LINEAR) {
        this._stepSizeInput.value = a;
        this._maxLevel1.value = s;
      } else {
        if (r === VariableLvlUpAddon.MODE_EXPONENTIAL) {
          this._firstLevelXpInput.value = a;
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
    let t = this._modeOptionGroup.selected;
    e.push(t);
    if (t === VariableLvlUpAddon.MODE_LINEAR) {
      e.push(this._stepSizeInput.value);
      e.push(this._maxLevel1.value);
    } else {
      if (t === VariableLvlUpAddon.MODE_EXPONENTIAL) {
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
    let e = this._modeOptionGroup.selected;
    if (e === VariableLvlUpAddon.MODE_MANUAL) {
      let t = this.parseLevelToXpMap();
      return t == null ? null : new InterpolateLevelUpper(t);
    }
    return e === VariableLvlUpAddon.MODE_LINEAR
      ? new LinearLevelUpper(this._stepSizeInput.value, this._maxLevel1.value)
      : e === VariableLvlUpAddon.MODE_EXPONENTIAL
        ? new ExponentialLevelUpper(
            this._firstLevelXpInput.value,
            this._increaseFactorInput.value,
            this._maxLevel2.value,
          )
        : null;
  }
  parseLevelToXpMap() {
    let e = this.readStringParamFromForm();
    let t = new HabboMap();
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
        t.add(c, f);
        a = c;
        s = f;
      }
    }
    return t;
  }
  dispose() {}
  get disposed() {
    return false;
  }
};
