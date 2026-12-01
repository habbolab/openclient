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
  onEditStart(e) {
    let t = e.variableIds[0];
    let r = WiredInputSourcePicker.USER_SOURCE;
    let a = RoomEventsUtil.findVariableById(e.wiredContext.roomVariablesList.variables ?? [], t);
    if (a != null) {
      r = a.variableTarget;
    }
    this._section1.getSourceTypeSelector().select(r);
    this._picker.init(e.wiredContext.roomVariablesList, t, r);
    this.onChangeVariable(this._picker.selected);
    this._optionGroup.get(VariableUpdate.CREATED_INDEX).selected = e.getBoolean(VariableUpdate.CREATED_INDEX);
    this._optionGroup.get(VariableUpdate.VALUE_CHANGED_INDEX).selected = e.getBoolean(
      VariableUpdate.VALUE_CHANGED_INDEX,
    );
    this._optionGroup.get(VariableUpdate.DELETED_INDEX).selected = e.getBoolean(VariableUpdate.DELETED_INDEX);
    this._subOptionGroup.mask = e.getInt(VariableUpdate.SUB_OPTION_MASK_INDEX) ?? 0;
    this._changeOriginGroup.mask =
      e.intParams.length > VariableUpdate.CHANGE_ORIGIN_MASK_INDEX
        ? e.getInt(VariableUpdate.CHANGE_ORIGIN_MASK_INDEX)
        : -1;
    this._variableSelectionMode.selected =
      e.intParams.length > VariableUpdate.VARIABLE_SELECTION_MODE_INDEX &&
      e.getInt(VariableUpdate.VARIABLE_SELECTION_MODE_INDEX) !== 0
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
  buildInputs(e, t, r) {
    this._variableSelectionMode = e.createRadioGroup(
      [
        new RadioButtonParam(VariableUpdate.SINGLE_VARIABLE_MODE, this.l("variables.trigger_mode.0")),
        new RadioButtonParam(VariableUpdate.PICKED_VARIABLE_BOXES_MODE, this.l("variables.trigger_mode.1")),
      ],
      this.onVariableSelectionModeChange,
    );
    let a = e.createSection(this.l("variables.trigger_mode"), this._variableSelectionMode);
    let s = new SourceTypeSelectorParam(
      [WiredInputSourcePicker.FURNI_SOURCE, WiredInputSourcePicker.USER_SOURCE, VariableExtraSourceTypes.GLOBAL_SOURCE],
      this,
    );
    this._picker = e.createVariablePicker(VariableUpdate.variableSelectionFilter, this.onChangeVariable);
    this._section1 = e.createSection(
      this.loc("wiredfurni.params.variables.variable_selection"),
      this._picker,
      new SectionParam(s),
    );
    let o = [
      new CheckboxOptionParam(this.l("variables.trigger_options.0"), VariableUpdate.CREATED_INDEX),
      new CheckboxOptionParam(this.l("variables.trigger_options.1"), VariableUpdate.VALUE_CHANGED_INDEX),
      new CheckboxOptionParam(this.l("variables.trigger_options.2"), VariableUpdate.DELETED_INDEX),
    ];
    this._subOptionGroup = e.createCheckboxGroup([
      new CheckboxOptionParam(this.l("variables.trigger_options.1.0"), 0),
      new CheckboxOptionParam(this.l("variables.trigger_options.1.1"), 1),
      new CheckboxOptionParam(this.l("variables.trigger_options.1.2"), 2),
    ]);
    o[1].extra2 = this._subOptionGroup;
    this._optionGroup = e.createCheckboxGroup(o);
    let d = e.createSection(this.l("variables.trigger_options"), this._optionGroup, SectionParam.COLLAPSED);
    let c = [];
    for (let l = 0; l < VariableUpdate.CHANGE_ORIGIN_OPTIONS; l += 1) {
      let b = new CheckboxOptionParam(`\${wiredfurni.params.variables.trigger_origin.${l}}`);
      if (VariableUpdate.CHANGE_ORIGIN_INFO_INDEXES.indexOf(l) !== -1) {
        let _ = new TextParam(TextParam.MODE_MULTILINE);
        _.textColor = t.softTextColor;
        b.extra2 = e.createText(`\${wiredfurni.params.variables.trigger_origin.${l}.info}`, _);
      }
      c.push(b);
    }
    this._changeOriginGroup = e.createCheckboxGroup(c);
    let f = e.createSection(
      "${wiredfurni.params.variables.trigger_origin}",
      this._changeOriginGroup,
      SectionParam.COLLAPSED,
    );
    r.addElements(a, this._section1, d, f);
  }
  static variableSelectionFilter(e) {
    return e.canInterceptChanges && !e.requiresExecutionContext;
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
