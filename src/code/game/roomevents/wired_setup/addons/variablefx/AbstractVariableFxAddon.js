var AbstractVariableFxAddon = class extends DefaultAddonType {
  static {
    __name(this, "AbstractVariableFxAddon");
  }
  _state = null;
  _visualizationSettingsPreset = null;
  _valueRangePreset = null;
  _visibilitySettingsPreset = null;
  _advancedRangePreset = null;
  get categoryId() {
    return -1;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get widthModifier() {
    return 1.45;
  }
  getHeaderSourceTypeSelectorParam(triggerable) {
    return new SourceTypeSelectorParam(
      [WiredInputSourcePicker.FURNI_SOURCE, WiredInputSourcePicker.USER_SOURCE],
      this,
      triggerable.getInt(0),
    );
  }
  get headerSourceType() {
    return this._state?.sourceType ?? WiredInputSourcePicker.USER_SOURCE;
  }
  set sourceType(sourceType) {
    if (this._state == null) return;
    let changed = this._state.sourceType !== sourceType;
    this._state.sourceType = sourceType;
    this._state.sanitize();
    this._visibilitySettingsPreset?.refreshForState(this._state);
    this._advancedRangePreset?.refreshForSourceType(this._state);
    this.variableFxStateChanged(this._state, false);
    if (changed) {
      this.roomEvents.wiredCtrl.resizeFrame();
    }
  }
  _stackOrderInput = null;
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let topInfoPreset = this.createTopInfoPreset(presetManager);
    this._visualizationSettingsPreset = presetManager.createVariableFxVisualizationSettingsPreset(this);
    this._valueRangePreset = presetManager.createVariableFxValueRangePreset(this);
    this._visibilitySettingsPreset = presetManager.createVariableFxVisibilitySettingsPreset(this);
    this._advancedRangePreset = presetManager.createVariableFxAdvancedRangePreset(this);
    if (topInfoPreset != null) {
      wiredUIBuilder.addElements(topInfoPreset);
    }
    wiredUIBuilder.addElements(
      this._visualizationSettingsPreset,
      this._valueRangePreset,
      this._visibilitySettingsPreset,
      this._advancedRangePreset,
    );
    this._stackOrderInput = presetManager.createNumberInput(new NumberInputParam(0, -2147483648, 2147483647, -1));
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    wiredUIBuilder.addElements(
      presetManager.createSection(
        "${wiredfurni.params.variablefx.stack_order}",
        presetManager.createSimpleListView(true, [
          presetManager.createText("${wiredfurni.params.variablefx.stack_order.info}", textParam),
          this._stackOrderInput,
        ]),
        SectionParam.COLLAPSED,
      ),
    );
  }
  createTopInfoPreset(presetManager) {
    return null;
  }
  onEditStart(triggerable) {
    let state = (this._state = new VariableFxEditorState());
    state.categoryId = this.categoryId;
    this.readIntParams(triggerable.intParams, state);
    this.readStringParam(triggerable, state);
    state.overrideMinVariableId = triggerable.variableIds[0];
    state.overrideMaxVariableId = triggerable.variableIds[1];
    state.audienceVariableId = triggerable.variableIds[2];
    state.sanitize();
    if (this._visualizationSettingsPreset != null) {
      this._visualizationSettingsPreset.init(state);
      this._valueRangePreset.init(state);
      this._visibilitySettingsPreset.init(state, triggerable.wiredContext.roomVariablesList);
      this._advancedRangePreset.init(state, triggerable.wiredContext.roomVariablesList);
      this._stackOrderInput.value = state.stackOrder;
    }
  }
  onEditEnd() {
    super.onEditEnd();
    this._visibilitySettingsPreset?.closePopups();
  }
  readIntParamsFromForm() {
    let intParams = [];
    this.writeIntParams(intParams, this.currentState());
    return intParams;
  }
  readIntParams(intParams, variableFxEditorState) {
    variableFxEditorState.sourceType = intParams[0] | 0;
    variableFxEditorState.visibility = intParams[1] | 0;
    variableFxEditorState.showMode = intParams[2] | 0;
    variableFxEditorState.showOnChangeMask = intParams[3] | 0;
    variableFxEditorState.showOnMouseHover = intParams[4] !== 0;
    variableFxEditorState.showDuration = intParams[5] | 0;
    variableFxEditorState.styleId = intParams[6] | 0;
    variableFxEditorState.colorId = intParams[7] | 0;
    variableFxEditorState.widthId = intParams[8] | 0;
    variableFxEditorState.rendererId = intParams[9] | 0;
    variableFxEditorState.defaultMinValue = intParams[11] | 0;
    variableFxEditorState.defaultMaxValue = intParams[13] | 0;
    variableFxEditorState.overrideMinEnabled = intParams[14] !== 0;
    variableFxEditorState.overrideMaxEnabled = intParams[15] !== 0;
    variableFxEditorState.overrideMinTarget = intParams[16] | 0;
    variableFxEditorState.overrideMaxTarget = intParams[17] | 0;
    variableFxEditorState.audienceVariableValue = intParams[19] | 0;
    variableFxEditorState.segments = intParams[20] | 0;
    variableFxEditorState.stackOrder = intParams[22] | 0;
  }
  writeIntParams(intParams, variableFxEditorState) {
    intParams.push(
      variableFxEditorState.sourceType,
      variableFxEditorState.visibility,
      variableFxEditorState.showMode,
      variableFxEditorState.showOnChangeMask,
      variableFxEditorState.showOnMouseHover ? 1 : 0,
      variableFxEditorState.showDuration,
      variableFxEditorState.styleId,
      variableFxEditorState.colorId,
      variableFxEditorState.widthId,
      variableFxEditorState.rendererId,
    );
    RoomEventsUtil.pushIntAsLong(intParams, variableFxEditorState.defaultMinValue);
    RoomEventsUtil.pushIntAsLong(intParams, variableFxEditorState.defaultMaxValue);
    intParams.push(
      variableFxEditorState.overrideMinEnabled ? 1 : 0,
      variableFxEditorState.overrideMaxEnabled ? 1 : 0,
      variableFxEditorState.overrideMinTarget,
      variableFxEditorState.overrideMaxTarget,
    );
    RoomEventsUtil.pushIntAsLong(intParams, variableFxEditorState.audienceVariableValue);
    intParams.push(variableFxEditorState.segments);
    intParams.push(0);
    intParams.push(variableFxEditorState.stackOrder);
  }
  readVariableIdsFromForm() {
    let state = this.currentState(true);
    return [state.overrideMinVariableId, state.overrideMaxVariableId, state.audienceVariableId];
  }
  readStringParamFromForm() {
    return this.writeStringParam(this.currentState());
  }
  readStringParam(triggerable, variableFxEditorState) {}
  writeStringParam(variableFxEditorState) {
    return "";
  }
  validate() {
    return this._state != null &&
      VariableFxEditorMetadata.categoryUsesValueRange(this._state.categoryId) &&
      this._state.defaultMaxValue <= this._state.defaultMinValue
      ? this.roomEvents.localization.getLocalization(
          "wiredfurni.error.variable_fx.value_range",
          "Maximum value must be greater than minimum value.",
        )
      : null;
  }
  variableFxStateChanged(state, refreshPreview = true) {
    this._state = state;
    if (refreshPreview) {
      this._visualizationSettingsPreset?.refreshPreview();
    }
  }
  currentState(finalize = false) {
    if (this._visualizationSettingsPreset != null) {
      this._visualizationSettingsPreset.applyToState(this._state);
      this._valueRangePreset.applyToState(this._state);
      this._visibilitySettingsPreset.applyToState(this._state);
      this._advancedRangePreset.applyToState(this._state, finalize);
      this._state.stackOrder = this._stackOrderInput.value;
      this._state.sanitize();
    }
    return this._state;
  }
  get allowScrolling() {
    return true;
  }
};
