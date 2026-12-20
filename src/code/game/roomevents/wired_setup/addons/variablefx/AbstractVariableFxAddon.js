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
  set sourceType(e) {
    if (this._state == null) return;
    let t = this._state.sourceType !== e;
    this._state.sourceType = e;
    this._state.sanitize();
    this._visibilitySettingsPreset?.refreshForState(this._state);
    this._advancedRangePreset?.refreshForSourceType(this._state);
    this.variableFxStateChanged(this._state, false);
    if (t) {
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
    let t = (this._state = new VariableFxEditorState());
    t.categoryId = this.categoryId;
    this.readIntParams(triggerable.intParams, t);
    this.readStringParam(triggerable, t);
    t.overrideMinVariableId = triggerable.variableIds[0];
    t.overrideMaxVariableId = triggerable.variableIds[1];
    t.audienceVariableId = triggerable.variableIds[2];
    t.sanitize();
    if (this._visualizationSettingsPreset != null) {
      this._visualizationSettingsPreset.init(t);
      this._valueRangePreset.init(t);
      this._visibilitySettingsPreset.init(t, triggerable.wiredContext.roomVariablesList);
      this._advancedRangePreset.init(t, triggerable.wiredContext.roomVariablesList);
      this._stackOrderInput.value = t.stackOrder;
    }
  }
  onEditEnd() {
    super.onEditEnd();
    this._visibilitySettingsPreset?.closePopups();
  }
  readIntParamsFromForm() {
    let e = [];
    this.writeIntParams(e, this.currentState());
    return e;
  }
  readIntParams(e, variableFxEditorState) {
    variableFxEditorState.sourceType = e[0] | 0;
    variableFxEditorState.visibility = e[1] | 0;
    variableFxEditorState.showMode = e[2] | 0;
    variableFxEditorState.showOnChangeMask = e[3] | 0;
    variableFxEditorState.showOnMouseHover = e[4] !== 0;
    variableFxEditorState.showDuration = e[5] | 0;
    variableFxEditorState.styleId = e[6] | 0;
    variableFxEditorState.colorId = e[7] | 0;
    variableFxEditorState.widthId = e[8] | 0;
    variableFxEditorState.rendererId = e[9] | 0;
    variableFxEditorState.defaultMinValue = e[11] | 0;
    variableFxEditorState.defaultMaxValue = e[13] | 0;
    variableFxEditorState.overrideMinEnabled = e[14] !== 0;
    variableFxEditorState.overrideMaxEnabled = e[15] !== 0;
    variableFxEditorState.overrideMinTarget = e[16] | 0;
    variableFxEditorState.overrideMaxTarget = e[17] | 0;
    variableFxEditorState.audienceVariableValue = e[19] | 0;
    variableFxEditorState.segments = e[20] | 0;
    variableFxEditorState.stackOrder = e[22] | 0;
  }
  writeIntParams(e, variableFxEditorState) {
    e.push(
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
    RoomEventsUtil.pushIntAsLong(e, variableFxEditorState.defaultMinValue);
    RoomEventsUtil.pushIntAsLong(e, variableFxEditorState.defaultMaxValue);
    e.push(
      variableFxEditorState.overrideMinEnabled ? 1 : 0,
      variableFxEditorState.overrideMaxEnabled ? 1 : 0,
      variableFxEditorState.overrideMinTarget,
      variableFxEditorState.overrideMaxTarget,
    );
    RoomEventsUtil.pushIntAsLong(e, variableFxEditorState.audienceVariableValue);
    e.push(variableFxEditorState.segments);
    e.push(0);
    e.push(variableFxEditorState.stackOrder);
  }
  readVariableIdsFromForm() {
    let e = this.currentState(true);
    return [e.overrideMinVariableId, e.overrideMaxVariableId, e.audienceVariableId];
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
  variableFxStateChanged(state, t = true) {
    this._state = state;
    if (t) {
      this._visualizationSettingsPreset?.refreshPreview();
    }
  }
  currentState(e = false) {
    if (this._visualizationSettingsPreset != null) {
      this._visualizationSettingsPreset.applyToState(this._state);
      this._valueRangePreset.applyToState(this._state);
      this._visibilitySettingsPreset.applyToState(this._state);
      this._advancedRangePreset.applyToState(this._state, e);
      this._state.stackOrder = this._stackOrderInput.value;
      this._state.sanitize();
    }
    return this._state;
  }
  get allowScrolling() {
    return true;
  }
};
