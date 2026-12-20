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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageInfoSection = presetManager.createUsageInfoSection("${wiredfurni.params.place_furni.usage_info}");
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    this._targetLocationGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(
          PlaceFurni.TARGET_LOCATION_SOURCE,
          "${wiredfurni.params.place_furni.target_location.0}",
          null,
          presetManager.createText("${wiredfurni.params.place_furni.target_location.0.info}", textParam),
        ),
        new RadioButtonParam(PlaceFurni.TARGET_LOCATION_CUSTOM, "${wiredfurni.params.place_furni.target_location.1}"),
      ],
      this.onTargetLocationChange,
    );
    this._targetLocationGroup.selected = PlaceFurni.TARGET_LOCATION_SOURCE;
    let section = presetManager.createSection(
      "${wiredfurni.params.place_furni.target_location}",
      this._targetLocationGroup,
      SectionParam.EXPANDED,
    );
    this._targetAltitudeGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(PlaceFurni.TARGET_ALTITUDE_ON_TOP, "${wiredfurni.params.place_furni.target_altitude.0}"),
        new RadioButtonParam(PlaceFurni.TARGET_ALTITUDE_SOURCE, "${wiredfurni.params.place_furni.target_altitude.1}"),
        new RadioButtonParam(PlaceFurni.TARGET_ALTITUDE_CUSTOM, "${wiredfurni.params.place_furni.target_altitude.2}"),
      ],
      this.onTargetAltitudeChange,
    );
    this._targetAltitudeGroup.selected = PlaceFurni.TARGET_ALTITUDE_ON_TOP;
    let altitudeSection = presetManager.createSection(
      "${wiredfurni.params.place_furni.target_altitude}",
      this._targetAltitudeGroup,
      SectionParam.EXPANDED,
    );
    this._offsetXInput = presetManager.createNumberInput(
      new NumberInputParam(0, PlaceFurni.OFFSET_MIN, PlaceFurni.OFFSET_MAX),
    );
    this._offsetYInput = presetManager.createNumberInput(
      new NumberInputParam(0, PlaceFurni.OFFSET_MIN, PlaceFurni.OFFSET_MAX),
    );
    this._offsetAltitudeInput = presetManager.createNumberInput(new NumberInputParam(0, -8e3, 8e3));
    this._offsetCheckboxes = presetManager.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.params.place_furni.offsets.x}", 0, this._offsetXInput),
      new CheckboxOptionParam("${wiredfurni.params.place_furni.offsets.y}", 1, this._offsetYInput),
      new CheckboxOptionParam("${wiredfurni.params.place_furni.offsets.altitude}", 2, this._offsetAltitudeInput),
    ]);
    let offsetsSection = presetManager.createSection(
      "${wiredfurni.params.place_furni.offsets}",
      this._offsetCheckboxes,
      SectionParam.COLLAPSED,
    );
    this._spawnVariableSection = presetManager.createChooseVariableSection(
      -1,
      null,
      PlaceFurni.filterSpawnVariable,
      this.onSpawnVariableSelected,
    );
    this._spawnValueSection = presetManager.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      "${wiredfurni.params.place_furni.spawn_with_value}",
      -2147483648,
      2147483647,
    );
    let simpleListView = presetManager.createSimpleListView(true, [
      this._spawnVariableSection,
      this._spawnValueSection,
    ]);
    this._spawnWithVariable = presetManager.createCheckboxGroup(
      [new CheckboxOptionParam("${wiredfurni.params.place_furni.spawn_with_variable}", 0, null, simpleListView)],
      this.onSpawnWithVariableChanged,
    );
    this._spawnWithVariableSection = presetManager.createSection(
      "${wiredfurni.params.place_furni.spawn_with_variable}",
      this._spawnWithVariable,
      SectionParam.COLLAPSED,
    );
    wiredUIBuilder.addElements(
      usageInfoSection,
      section,
      altitudeSection,
      offsetsSection,
      this._spawnWithVariableSection,
    );
    this.updateCustomReferenceSourceState();
    this.updateSpawnValueState();
  }
  onEditStart(triggerable) {
    this._isUserSource = triggerable.getBoolean(0);
    this._targetLocationGroup.selected = triggerable.getInt(1);
    this._targetAltitudeGroup.selected = triggerable.getInt(2);
    this.updateOffsetField(this._offsetXInput, this._offsetCheckboxes, 0, triggerable.getInt(3));
    this.updateOffsetField(this._offsetYInput, this._offsetCheckboxes, 1, triggerable.getInt(4));
    this.updateOffsetField(this._offsetAltitudeInput, this._offsetCheckboxes, 2, triggerable.getInt(5));
    let spawnVariableId =
      triggerable.variableIds.length > 0 ? triggerable.variableIds[0] : WiredVariable.NO_VARIABLE_ID;
    let spawnValueVariableId =
      triggerable.variableIds.length > 1 ? triggerable.variableIds[1] : WiredVariable.NO_VARIABLE_ID;
    this._spawnVariableSection.init(
      triggerable.wiredContext.roomVariablesList,
      spawnVariableId,
      WiredVariableTarget.FURNI,
    );
    this._spawnValueSection.init(
      triggerable.wiredContext.roomVariablesList,
      spawnValueVariableId,
      triggerable.getInt(9),
      triggerable.getInt(7),
      triggerable.getInt(8),
    );
    this._spawnWithVariable.get(0).selected = triggerable.getBoolean(6);
    this.updateCustomReferenceSourceState();
    this.updateSpawnValueState();
    this._spawnWithVariableSection.updateDisabledState();
  }
  onEditInitialized() {
    this._spawnVariableSection.onEditInitialized();
    this._spawnValueSection.onEditInitialized();
  }
  readIntParamsFromForm() {
    let usesSpawnValue = this._spawnWithVariable.get(0).selected && !this._spawnValueSection.disabled;
    let valueOption = usesSpawnValue ? this._spawnValueSection.option : 0;
    let valueNumber = usesSpawnValue ? this._spawnValueSection.numberValue : 0;
    return [
      this._isUserSource ? 1 : 0,
      this._targetLocationGroup.selected,
      this._targetAltitudeGroup.selected,
      this.readOffsetValue(0, this._offsetXInput),
      this.readOffsetValue(1, this._offsetYInput),
      this.readOffsetValue(2, this._offsetAltitudeInput),
      this._spawnWithVariable.get(0).selected ? 1 : 0,
      valueOption,
      valueNumber,
      this._spawnValueSection.target,
    ];
  }
  readVariableIdsFromForm() {
    let spawnVariableId = this._spawnWithVariable.get(0).selected
      ? this._spawnVariableSection.finalizeSelection
      : WiredVariable.NO_VARIABLE_ID;
    let spawnValueVariableId =
      this._spawnWithVariable.get(0).selected &&
      !this._spawnValueSection.disabled &&
      this._spawnValueSection.option === 1
        ? this._spawnValueSection.finalizeSelection
        : WiredVariable.NO_VARIABLE_ID;
    return [spawnVariableId, spawnValueVariableId];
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
  setMergedType(mergedIndex, sourceType) {
    if (mergedIndex === 0) {
      this._isUserSource = sourceType === WiredInputSourcePicker.USER_SOURCE;
    } else {
      if (mergedIndex === 1) {
        this._spawnValueSection.target = sourceType;
      }
    }
  }
  getMergedType(mergedIndex) {
    return mergedIndex === 0
      ? this._isUserSource
        ? WiredInputSourcePicker.USER_SOURCE
        : WiredInputSourcePicker.FURNI_SOURCE
      : this._spawnValueSection.target;
  }
  isInputSourceDisabled(mergedIndex, sourceType) {
    return sourceType !== WiredInputSourcePicker.MERGED_SOURCE
      ? false
      : mergedIndex === 0
        ? !this.requiresCustomReferenceSource()
        : !this._spawnWithVariable.get(0).selected || this._spawnValueSection.disabled;
  }
  hasCustomTypePicker(mergedIndex) {
    return mergedIndex === 1;
  }
  getCustomSourcesForMergedType(mergedIndex) {
    return mergedIndex === 1 ? [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE] : [];
  }
  get widthModifier() {
    return 1.2;
  }
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.furni.title.place_furni";
  }
  mergedSelectionTitle(mergedIndex) {
    return mergedIndex === 0
      ? "wiredfurni.params.sources.merged.title.custom_target"
      : "wiredfurni.params.sources.merged.title.variables_reference";
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  onTargetLocationChange = __name((selected) => {
    this.updateCustomReferenceSourceState();
  }, "onTargetLocationChange");
  onTargetAltitudeChange = __name((selected) => {
    this.updateCustomReferenceSourceState();
  }, "onTargetAltitudeChange");
  onSpawnWithVariableChanged = __name((optionIndex, selected) => {
    if (optionIndex === 0) {
      this.updateSpawnValueState();
    }
  }, "onSpawnWithVariableChanged");
  onSpawnVariableSelected = __name((variable) => {
    this.updateSpawnValueState();
  }, "onSpawnVariableSelected");
  updateCustomReferenceSourceState() {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }
  updateSpawnValueState() {
    let selected = this._spawnVariableSection.selected;
    let hasValue = selected != null && selected.hasValue;
    let spawnWithVariableSelected = this._spawnWithVariable.get(0).selected;
    this._spawnValueSection.disabled = !spawnWithVariableSelected || !hasValue;
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }
  requiresCustomReferenceSource() {
    return (
      this._targetLocationGroup.selected === PlaceFurni.TARGET_LOCATION_CUSTOM ||
      this._targetAltitudeGroup.selected === PlaceFurni.TARGET_ALTITUDE_CUSTOM
    );
  }
  readOffsetValue(optionIndex, numberInputPreset) {
    return this._offsetCheckboxes.get(optionIndex).selected ? numberInputPreset.value : 0;
  }
  updateOffsetField(numberInputPreset, checkboxGroupPreset, optionIndex, offset) {
    numberInputPreset.value = offset;
    checkboxGroupPreset.get(optionIndex).selected = offset !== 0;
  }
  static filterSpawnVariable(wiredVariable) {
    return (
      wiredVariable.variableTarget === WiredVariableTarget.FURNI &&
      wiredVariable.canCreateAndDelete &&
      wiredVariable.variableType === WiredVariableType.VARIABLE_TYPE_CUSTOM
    );
  }
};
