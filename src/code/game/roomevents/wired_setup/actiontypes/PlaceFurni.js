var PlaceFurni = class PlaceFurni extends DefaultActionType {
  static {
    __name(this, "PlaceFurni");
  }
  static TARGET_LOCATION_SOURCE = 0;
  static TARGET_LOCATION_CUSTOM = 1;
  static TARGET_ALTITUDE_ON_TOP = 0;
  static TARGET_ALTITUDE_SOURCE = 1;
  static TARGET_ALTITUDE_CUSTOM = 2;
  static OFFSET_MIN = -64;
  static OFFSET_MAX = 64;
  _targetLocationGroup = null;
  _targetAltitudeGroup = null;
  _offsetCheckboxes = null;
  _offsetXInput = null;
  _offsetYInput = null;
  _offsetAltitudeInput = null;
  _spawnWithVariable = null;
  _spawnWithVariableSection = null;
  _spawnVariableSection = null;
  _spawnValueSection = null;
  _isUserSource = false;
  get code() {
    return ActionTypeCodes.PLACE_FURNI;
  }
  get hasStateSnapshot() {
    return true;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    let a = e.createUsageInfoSection("${wiredfurni.params.place_furni.usage_info}");
    let s = new TextParam(TextParam.MODE_MULTILINE);
    s.textColor = t.softTextColor;
    this._targetLocationGroup = e.createRadioGroup(
      [
        new RadioButtonParam(
          PlaceFurni.TARGET_LOCATION_SOURCE,
          "${wiredfurni.params.place_furni.target_location.0}",
          null,
          e.createText("${wiredfurni.params.place_furni.target_location.0.info}", s),
        ),
        new RadioButtonParam(PlaceFurni.TARGET_LOCATION_CUSTOM, "${wiredfurni.params.place_furni.target_location.1}"),
      ],
      this.onTargetLocationChange,
    );
    this._targetLocationGroup.selected = PlaceFurni.TARGET_LOCATION_SOURCE;
    let o = e.createSection(
      "${wiredfurni.params.place_furni.target_location}",
      this._targetLocationGroup,
      SectionParam.EXPANDED,
    );
    this._targetAltitudeGroup = e.createRadioGroup(
      [
        new RadioButtonParam(PlaceFurni.TARGET_ALTITUDE_ON_TOP, "${wiredfurni.params.place_furni.target_altitude.0}"),
        new RadioButtonParam(PlaceFurni.TARGET_ALTITUDE_SOURCE, "${wiredfurni.params.place_furni.target_altitude.1}"),
        new RadioButtonParam(PlaceFurni.TARGET_ALTITUDE_CUSTOM, "${wiredfurni.params.place_furni.target_altitude.2}"),
      ],
      this.onTargetAltitudeChange,
    );
    this._targetAltitudeGroup.selected = PlaceFurni.TARGET_ALTITUDE_ON_TOP;
    let d = e.createSection(
      "${wiredfurni.params.place_furni.target_altitude}",
      this._targetAltitudeGroup,
      SectionParam.EXPANDED,
    );
    this._offsetXInput = e.createNumberInput(new NumberInputParam(0, PlaceFurni.OFFSET_MIN, PlaceFurni.OFFSET_MAX));
    this._offsetYInput = e.createNumberInput(new NumberInputParam(0, PlaceFurni.OFFSET_MIN, PlaceFurni.OFFSET_MAX));
    this._offsetAltitudeInput = e.createNumberInput(new NumberInputParam(0, -8e3, 8e3));
    this._offsetCheckboxes = e.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.params.place_furni.offsets.x}", 0, this._offsetXInput),
      new CheckboxOptionParam("${wiredfurni.params.place_furni.offsets.y}", 1, this._offsetYInput),
      new CheckboxOptionParam("${wiredfurni.params.place_furni.offsets.altitude}", 2, this._offsetAltitudeInput),
    ]);
    let c = e.createSection("${wiredfurni.params.place_furni.offsets}", this._offsetCheckboxes, SectionParam.COLLAPSED);
    this._spawnVariableSection = e.createChooseVariableSection(
      -1,
      null,
      PlaceFurni.filterSpawnVariable,
      this.onSpawnVariableSelected,
    );
    this._spawnValueSection = e.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      "${wiredfurni.params.place_furni.spawn_with_value}",
      -2147483648,
      2147483647,
    );
    let f = e.createSimpleListView(true, [this._spawnVariableSection, this._spawnValueSection]);
    this._spawnWithVariable = e.createCheckboxGroup(
      [new CheckboxOptionParam("${wiredfurni.params.place_furni.spawn_with_variable}", 0, null, f)],
      this.onSpawnWithVariableChanged,
    );
    this._spawnWithVariableSection = e.createSection(
      "${wiredfurni.params.place_furni.spawn_with_variable}",
      this._spawnWithVariable,
      SectionParam.COLLAPSED,
    );
    r.addElements(a, o, d, c, this._spawnWithVariableSection);
    this.updateCustomReferenceSourceState();
    this.updateSpawnValueState();
  }
  onEditStart(e) {
    this._isUserSource = e.getBoolean(0);
    this._targetLocationGroup.selected = e.getInt(1);
    this._targetAltitudeGroup.selected = e.getInt(2);
    this.updateOffsetField(this._offsetXInput, this._offsetCheckboxes, 0, e.getInt(3));
    this.updateOffsetField(this._offsetYInput, this._offsetCheckboxes, 1, e.getInt(4));
    this.updateOffsetField(this._offsetAltitudeInput, this._offsetCheckboxes, 2, e.getInt(5));
    let t = e.variableIds.length > 0 ? e.variableIds[0] : WiredVariable.NO_VARIABLE_ID;
    let r = e.variableIds.length > 1 ? e.variableIds[1] : WiredVariable.NO_VARIABLE_ID;
    this._spawnVariableSection.init(e.wiredContext.roomVariablesList, t, WiredVariableTarget.FURNI);
    this._spawnValueSection.init(e.wiredContext.roomVariablesList, r, e.getInt(9), e.getInt(7), e.getInt(8));
    this._spawnWithVariable.get(0).selected = e.getBoolean(6);
    this.updateCustomReferenceSourceState();
    this.updateSpawnValueState();
    this._spawnWithVariableSection.updateDisabledState();
  }
  onEditInitialized() {
    this._spawnVariableSection.onEditInitialized();
    this._spawnValueSection.onEditInitialized();
  }
  readIntParamsFromForm() {
    let e = this._spawnWithVariable.get(0).selected && !this._spawnValueSection.disabled;
    let t = e ? this._spawnValueSection.option : 0;
    let r = e ? this._spawnValueSection.numberValue : 0;
    return [
      this._isUserSource ? 1 : 0,
      this._targetLocationGroup.selected,
      this._targetAltitudeGroup.selected,
      this.readOffsetValue(0, this._offsetXInput),
      this.readOffsetValue(1, this._offsetYInput),
      this.readOffsetValue(2, this._offsetAltitudeInput),
      this._spawnWithVariable.get(0).selected ? 1 : 0,
      t,
      r,
      this._spawnValueSection.target,
    ];
  }
  readVariableIdsFromForm() {
    let e = this._spawnWithVariable.get(0).selected
      ? this._spawnVariableSection.finalizeSelection
      : WiredVariable.NO_VARIABLE_ID;
    let r =
      this._spawnWithVariable.get(0).selected &&
      !this._spawnValueSection.disabled &&
      this._spawnValueSection.option === 1
        ? this._spawnValueSection.finalizeSelection
        : WiredVariable.NO_VARIABLE_ID;
    return [e, r];
  }
  get allowScrolling() {
    return true;
  }
  mergedSelections() {
    return [
      [1, 0],
      [2, 1],
    ];
  }
  setMergedType(e, t) {
    if (e === 0) {
      this._isUserSource = t === WiredInputSourcePicker.USER_SOURCE;
    } else {
      if (e === 1) {
        this._spawnValueSection.target = t;
      }
    }
  }
  getMergedType(e) {
    return e === 0
      ? this._isUserSource
        ? WiredInputSourcePicker.USER_SOURCE
        : WiredInputSourcePicker.FURNI_SOURCE
      : this._spawnValueSection.target;
  }
  isInputSourceDisabled(e, t) {
    return t !== WiredInputSourcePicker.MERGED_SOURCE
      ? false
      : e === 0
        ? !this.requiresCustomReferenceSource()
        : !this._spawnWithVariable.get(0).selected || this._spawnValueSection.disabled;
  }
  hasCustomTypePicker(e) {
    return e === 1;
  }
  getCustomSourcesForMergedType(e) {
    return e === 1 ? [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE] : [];
  }
  get widthModifier() {
    return 1.2;
  }
  furniSelectionTitle(e) {
    return "wiredfurni.params.sources.furni.title.place_furni";
  }
  mergedSelectionTitle(e) {
    return e === 0
      ? "wiredfurni.params.sources.merged.title.custom_target"
      : "wiredfurni.params.sources.merged.title.variables_reference";
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  onTargetLocationChange = __name((e) => {
    this.updateCustomReferenceSourceState();
  }, "onTargetLocationChange");
  onTargetAltitudeChange = __name((e) => {
    this.updateCustomReferenceSourceState();
  }, "onTargetAltitudeChange");
  onSpawnWithVariableChanged = __name((e, t) => {
    if (e === 0) {
      this.updateSpawnValueState();
    }
  }, "onSpawnWithVariableChanged");
  onSpawnVariableSelected = __name((e) => {
    this.updateSpawnValueState();
  }, "onSpawnVariableSelected");
  updateCustomReferenceSourceState() {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }
  updateSpawnValueState() {
    let e = this._spawnVariableSection.selected;
    let t = e != null && e.hasValue;
    let r = this._spawnWithVariable.get(0).selected;
    this._spawnValueSection.disabled = !r || !t;
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }
  requiresCustomReferenceSource() {
    return (
      this._targetLocationGroup.selected === PlaceFurni.TARGET_LOCATION_CUSTOM ||
      this._targetAltitudeGroup.selected === PlaceFurni.TARGET_ALTITUDE_CUSTOM
    );
  }
  readOffsetValue(e, t) {
    return this._offsetCheckboxes.get(e).selected ? t.value : 0;
  }
  updateOffsetField(e, t, r, a) {
    e.value = a;
    t.get(r).selected = a !== 0;
  }
  static filterSpawnVariable(e) {
    return (
      e.variableTarget === WiredVariableTarget.FURNI &&
      e.canCreateAndDelete &&
      e.variableType === WiredVariableType.VARIABLE_TYPE_CUSTOM
    );
  }
};
