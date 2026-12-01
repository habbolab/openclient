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
  getHeaderSourceTypeSelectorParam(e) {
    return new SourceTypeSelectorParam(
      [WiredInputSourcePicker.FURNI_SOURCE, WiredInputSourcePicker.USER_SOURCE],
      this,
      e.getInt(0),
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
  buildInputs(e, t, r) {
    let a = this.createTopInfoPreset(e);
    this._visualizationSettingsPreset = e.createVariableFxVisualizationSettingsPreset(this);
    this._valueRangePreset = e.createVariableFxValueRangePreset(this);
    this._visibilitySettingsPreset = e.createVariableFxVisibilitySettingsPreset(this);
    this._advancedRangePreset = e.createVariableFxAdvancedRangePreset(this);
    if (a != null) {
      r.addElements(a);
    }
    r.addElements(
      this._visualizationSettingsPreset,
      this._valueRangePreset,
      this._visibilitySettingsPreset,
      this._advancedRangePreset,
    );
    this._stackOrderInput = e.createNumberInput(new NumberInputParam(0, -2147483648, 2147483647, -1));
    let s = new TextParam(TextParam.MODE_MULTILINE);
    s.textColor = t.softTextColor;
    r.addElements(
      e.createSection(
        "${wiredfurni.params.variablefx.stack_order}",
        e.createSimpleListView(true, [
          e.createText("${wiredfurni.params.variablefx.stack_order.info}", s),
          this._stackOrderInput,
        ]),
        SectionParam.COLLAPSED,
      ),
    );
  }
  createTopInfoPreset(e) {
    return null;
  }
  onEditStart(e) {
    let t = (this._state = new VariableFxEditorState());
    t.categoryId = this.categoryId;
    this.readIntParams(e.intParams, t);
    this.readStringParam(e, t);
    t.overrideMinVariableId = e.variableIds[0];
    t.overrideMaxVariableId = e.variableIds[1];
    t.audienceVariableId = e.variableIds[2];
    t.sanitize();
    if (this._visualizationSettingsPreset != null) {
      this._visualizationSettingsPreset.init(t);
      this._valueRangePreset.init(t);
      this._visibilitySettingsPreset.init(t, e.wiredContext.roomVariablesList);
      this._advancedRangePreset.init(t, e.wiredContext.roomVariablesList);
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
  readIntParams(e, t) {
    t.sourceType = e[0] | 0;
    t.visibility = e[1] | 0;
    t.showMode = e[2] | 0;
    t.showOnChangeMask = e[3] | 0;
    t.showOnMouseHover = e[4] !== 0;
    t.showDuration = e[5] | 0;
    t.styleId = e[6] | 0;
    t.colorId = e[7] | 0;
    t.widthId = e[8] | 0;
    t.rendererId = e[9] | 0;
    t.defaultMinValue = e[11] | 0;
    t.defaultMaxValue = e[13] | 0;
    t.overrideMinEnabled = e[14] !== 0;
    t.overrideMaxEnabled = e[15] !== 0;
    t.overrideMinTarget = e[16] | 0;
    t.overrideMaxTarget = e[17] | 0;
    t.audienceVariableValue = e[19] | 0;
    t.segments = e[20] | 0;
    t.stackOrder = e[22] | 0;
  }
  writeIntParams(e, t) {
    e.push(
      t.sourceType,
      t.visibility,
      t.showMode,
      t.showOnChangeMask,
      t.showOnMouseHover ? 1 : 0,
      t.showDuration,
      t.styleId,
      t.colorId,
      t.widthId,
      t.rendererId,
    );
    RoomEventsUtil.pushIntAsLong(e, t.defaultMinValue);
    RoomEventsUtil.pushIntAsLong(e, t.defaultMaxValue);
    e.push(t.overrideMinEnabled ? 1 : 0, t.overrideMaxEnabled ? 1 : 0, t.overrideMinTarget, t.overrideMaxTarget);
    RoomEventsUtil.pushIntAsLong(e, t.audienceVariableValue);
    e.push(t.segments);
    e.push(0);
    e.push(t.stackOrder);
  }
  readVariableIdsFromForm() {
    let e = this.currentState(true);
    return [e.overrideMinVariableId, e.overrideMaxVariableId, e.audienceVariableId];
  }
  readStringParamFromForm() {
    return this.writeStringParam(this.currentState());
  }
  readStringParam(e, t) {}
  writeStringParam(e) {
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
  variableFxStateChanged(e, t = true) {
    this._state = e;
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
