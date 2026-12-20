var VariableUpdate = class VariableUpdate extends DefaultTriggerConf {
  static {
    __name(this, "VariableUpdate");
  }
  static CREATED_INDEX = 0;
  static VALUE_CHANGED_INDEX = 1;
  static DELETED_INDEX = 2;
  static SUB_OPTION_MASK_INDEX = 3;
  static CHANGE_ORIGIN_MASK_INDEX = 4;
  static VARIABLE_SELECTION_MODE_INDEX = 5;
  static SINGLE_VARIABLE_MODE = 0;
  static PICKED_VARIABLE_BOXES_MODE = 1;
  static ORIGIN_THIS_ROOM = 0;
  static ORIGIN_OTHER_ROOM = 1;
  static ORIGIN_INSPECTION = 2;
  static ORIGIN_EXTERNAL = 3;
  static CHANGE_ORIGIN_OPTIONS = 4;
  static CHANGE_ORIGIN_INFO_INDEXES = [VariableUpdate.ORIGIN_INSPECTION, VariableUpdate.ORIGIN_EXTERNAL];
  _section1 = null;
  _picker = null;
  _optionGroup = null;
  _subOptionGroup = null;
  _changeOriginGroup = null;
  _variableSelectionMode = null;
  get code() {
    return TriggerConfCodes.VARIABLE_UPDATE;
  }
  onEditStart(triggerable) {
    let t = triggerable.variableIds[0];
    let r = WiredInputSourcePicker.USER_SOURCE;
    let variableById = RoomEventsUtil.findVariableById(triggerable.wiredContext.roomVariablesList.variables ?? [], t);
    if (variableById != null) {
      r = variableById.variableTarget;
    }
    this._section1.getSourceTypeSelector().select(r);
    this._picker.init(triggerable.wiredContext.roomVariablesList, t, r);
    this.onChangeVariable(this._picker.selected);
    this._optionGroup.get(VariableUpdate.CREATED_INDEX).selected = triggerable.getBoolean(VariableUpdate.CREATED_INDEX);
    this._optionGroup.get(VariableUpdate.VALUE_CHANGED_INDEX).selected = triggerable.getBoolean(
      VariableUpdate.VALUE_CHANGED_INDEX,
    );
    this._optionGroup.get(VariableUpdate.DELETED_INDEX).selected = triggerable.getBoolean(VariableUpdate.DELETED_INDEX);
    this._subOptionGroup.mask = triggerable.getInt(VariableUpdate.SUB_OPTION_MASK_INDEX) ?? 0;
    this._changeOriginGroup.mask =
      triggerable.intParams.length > VariableUpdate.CHANGE_ORIGIN_MASK_INDEX
        ? triggerable.getInt(VariableUpdate.CHANGE_ORIGIN_MASK_INDEX)
        : -1;
    this._variableSelectionMode.selected =
      triggerable.intParams.length > VariableUpdate.VARIABLE_SELECTION_MODE_INDEX &&
      triggerable.getInt(VariableUpdate.VARIABLE_SELECTION_MODE_INDEX) !== 0
        ? VariableUpdate.PICKED_VARIABLE_BOXES_MODE
        : VariableUpdate.SINGLE_VARIABLE_MODE;
    this.onVariableSelectionModeChange(this._variableSelectionMode.selected);
  }
  onChangeVariable = __name((e) => {
    let t = e == null || e.canCreateAndDelete;
    let r =
      e != null &&
      (e.variableType === WiredVariableType.VARIABLE_TYPE_REFERENCE ||
        e.availabilityType === VariableAvailabilityType.REFERENCE_SHARED);
    let a =
      e != null && (e.variableType === WiredVariableType.DYNAMIC || e.variableType === WiredVariableType.INTERNAL);
    let s = e == null || e.hasValue;
    this._optionGroup.get(VariableUpdate.CREATED_INDEX).disabled = !t && !r && !a;
    this._optionGroup.get(VariableUpdate.VALUE_CHANGED_INDEX).disabled = !s && !a;
    this._optionGroup.get(VariableUpdate.DELETED_INDEX).disabled = !t && !r && !a;
    let d =
      e != null &&
      e.variableTarget === WiredVariableTarget.GLOBAL &&
      (e.availabilityType === WiredVariableAvailabilityType.PERMANENT_SHARED ||
        e.availabilityType === WiredVariableAvailabilityType.REFERENCE);
    this._changeOriginGroup.get(VariableUpdate.ORIGIN_OTHER_ROOM).disabled = !d;
    this._changeOriginGroup.get(VariableUpdate.ORIGIN_EXTERNAL).disabled = e == null || !e.isPersisted;
  }, "onChangeVariable");
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._variableSelectionMode = presetManager.createRadioGroup(
      [
        new RadioButtonParam(VariableUpdate.SINGLE_VARIABLE_MODE, this.l("variables.trigger_mode.0")),
        new RadioButtonParam(VariableUpdate.PICKED_VARIABLE_BOXES_MODE, this.l("variables.trigger_mode.1")),
      ],
      this.onVariableSelectionModeChange,
    );
    let section = presetManager.createSection(this.l("variables.trigger_mode"), this._variableSelectionMode);
    let sourceTypeSelectorParam = new SourceTypeSelectorParam(
      [WiredInputSourcePicker.FURNI_SOURCE, WiredInputSourcePicker.USER_SOURCE, VariableExtraSourceTypes.GLOBAL_SOURCE],
      this,
    );
    this._picker = presetManager.createVariablePicker(VariableUpdate.variableSelectionFilter, this.onChangeVariable);
    this._section1 = presetManager.createSection(
      this.loc("wiredfurni.params.variables.variable_selection"),
      this._picker,
      new SectionParam(sourceTypeSelectorParam),
    );
    let o = [
      new CheckboxOptionParam(this.l("variables.trigger_options.0"), VariableUpdate.CREATED_INDEX),
      new CheckboxOptionParam(this.l("variables.trigger_options.1"), VariableUpdate.VALUE_CHANGED_INDEX),
      new CheckboxOptionParam(this.l("variables.trigger_options.2"), VariableUpdate.DELETED_INDEX),
    ];
    this._subOptionGroup = presetManager.createCheckboxGroup([
      new CheckboxOptionParam(this.l("variables.trigger_options.1.0"), 0),
      new CheckboxOptionParam(this.l("variables.trigger_options.1.1"), 1),
      new CheckboxOptionParam(this.l("variables.trigger_options.1.2"), 2),
    ]);
    o[1].extra2 = this._subOptionGroup;
    this._optionGroup = presetManager.createCheckboxGroup(o);
    let section2 = presetManager.createSection(
      this.l("variables.trigger_options"),
      this._optionGroup,
      SectionParam.COLLAPSED,
    );
    let c = [];
    for (let i = 0; i < VariableUpdate.CHANGE_ORIGIN_OPTIONS; i += 1) {
      let checkboxOptionParam = new CheckboxOptionParam(`\${wiredfurni.params.variables.trigger_origin.${i}}`);
      if (VariableUpdate.CHANGE_ORIGIN_INFO_INDEXES.indexOf(i) !== -1) {
        let textParam = new TextParam(TextParam.MODE_MULTILINE);
        textParam.textColor = wiredStyle.softTextColor;
        checkboxOptionParam.extra2 = presetManager.createText(
          `\${wiredfurni.params.variables.trigger_origin.${i}.info}`,
          textParam,
        );
      }
      c.push(checkboxOptionParam);
    }
    this._changeOriginGroup = presetManager.createCheckboxGroup(c);
    let section3 = presetManager.createSection(
      "${wiredfurni.params.variables.trigger_origin}",
      this._changeOriginGroup,
      SectionParam.COLLAPSED,
    );
    wiredUIBuilder.addElements(section, this._section1, section2, section3);
  }
  static variableSelectionFilter(wiredVariable) {
    return wiredVariable.canInterceptChanges && !wiredVariable.requiresExecutionContext;
  }
  readVariableIdsFromForm() {
    return [this._picker.finalizeSelection];
  }
  readIntParamsFromForm() {
    return [
      this._optionGroup.get(VariableUpdate.CREATED_INDEX).selected ? 1 : 0,
      this._optionGroup.get(VariableUpdate.VALUE_CHANGED_INDEX).selected ? 1 : 0,
      this._optionGroup.get(VariableUpdate.DELETED_INDEX).selected ? 1 : 0,
      this._subOptionGroup.mask,
      this._changeOriginGroup.isAllSelected ? -1 : this._changeOriginGroup.mask,
      this._variableSelectionMode.selected === VariableUpdate.PICKED_VARIABLE_BOXES_MODE ? 1 : 0,
    ];
  }
  get forceFurniSelection() {
    return true;
  }
  onVariableSelectionModeChange = __name((e) => {
    this._section1.disabled = (e | 0) === VariableUpdate.PICKED_VARIABLE_BOXES_MODE;
  }, "onVariableSelectionModeChange");
  set sourceType(e) {
    this._picker.variableTarget = e;
  }
};
