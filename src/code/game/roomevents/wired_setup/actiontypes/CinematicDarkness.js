var CinematicDarkness = class extends DefaultActionType {
  static {
    __name(this, "CinematicDarkness");
  }
  _action;
  _re59073ce91bb5b;
  _radius;
  _shape;
  _r188bec0aedf623;
  _rb07ae8d0101965;
  _r7670778e09a8af;
  _r4426f15bfb7a15;
  _rab54b59c96501c;
  _targetUsers = false;
  get code() {
    return ActionTypeCodes._r0616d1e3f7fa63;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
  userSelectionTitle(selectionIndex) {
    return "wiredfurni.params.cinematic.viewers";
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let createDarknessDropdown = __name(
      (key, values, onChange = null) =>
        presetManager.createDropdown(
          new DropdownParam(
            this.l(`darkness.${key}`),
            values.map((value) => new ExpandableDropdownOption(value, this.l(`darkness.${key}.${value}`))),
            onChange,
          ),
        ),
      "_i6da53a3a0b56a8",
    );
    this._action = createDarknessDropdown("action", [0, 1], () => this._r6179e969d921b2());
    this._re59073ce91bb5b = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      this.l("darkness.amount"),
      0,
      100,
    );
    this._radius = presetManager.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      this.l("darkness.radius"),
      1,
      25,
    );
    this._re59073ce91bb5b.splitterVisible = false;
    this._radius.splitterVisible = false;
    this._shape = createDarknessDropdown("shape", [0, 1, 2, 3]);
    this._r188bec0aedf623 = createDarknessDropdown("edge", [0, 1, 2]);
    this._rb07ae8d0101965 = createDarknessDropdown("transition", [0, 1]);
    this._r7670778e09a8af = presetManager.createSection(
      this.l("darkness.light"),
      presetManager.createSimpleListView(true, [this._re59073ce91bb5b, this._radius]),
    );
    this._r4426f15bfb7a15 = presetManager.createSection(this.l("darkness.shape"), this._shape);
    this._rab54b59c96501c = presetManager.createSection(this.l("darkness.edge"), this._r188bec0aedf623);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("darkness.action"), this._action),
      this._r7670778e09a8af,
      this._r4426f15bfb7a15,
      this._rab54b59c96501c,
      presetManager.createSection(this.l("darkness.transition"), this._rb07ae8d0101965),
    );
  }
  onEditStart(event) {
    this._targetUsers = event.getBoolean(10);
    this._action.selectedId = event.getInt(0);
    let roomVariablesList = event.wiredContext.roomVariablesList;
    this._re59073ce91bb5b.init(
      roomVariablesList,
      event.getInt(1) === ValueOrVariableSection.OPTION_LITERAL ? WiredVariable.NO_VARIABLE_ID : event.variableIds[0],
      event.getInt(3),
      event.getInt(1),
      event.getInt(2),
    );
    this._radius.init(
      roomVariablesList,
      event.getInt(4) === ValueOrVariableSection.OPTION_LITERAL ? WiredVariable.NO_VARIABLE_ID : event.variableIds[1],
      event.getInt(6),
      event.getInt(4),
      event.getInt(5),
    );
    this._shape.selectedId = event.getInt(7);
    this._r188bec0aedf623.selectedId = event.getInt(8);
    this._rb07ae8d0101965.selectedId = event.getInt(9);
    this._r6179e969d921b2();
  }
  onEditInitialized() {
    this._re59073ce91bb5b.onEditInitialized();
    this._radius.onEditInitialized();
  }
  _r6179e969d921b2() {
    let isHideAction = this._action.selectedId === 1;
    this._r7670778e09a8af.disabled = isHideAction;
    this._r4426f15bfb7a15.disabled = isHideAction;
    this._rab54b59c96501c.disabled = isHideAction;
    this._re59073ce91bb5b.hideDetachedWindows();
    this._radius.hideDetachedWindows();
    this._re59073ce91bb5b.refreshClaimedSourceVisibility();
    this._radius.refreshClaimedSourceVisibility();
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 2);
  }
  readIntParamsFromForm() {
    return [
      this._action.selectedId,
      this._re59073ce91bb5b.option,
      this._re59073ce91bb5b.numberValue,
      this._re59073ce91bb5b.target,
      this._radius.option,
      this._radius.numberValue,
      this._radius.target,
      this._shape.selectedId,
      this._r188bec0aedf623.selectedId,
      this._rb07ae8d0101965.selectedId,
      Number(this._targetUsers),
    ];
  }
  readVariableIdsFromForm() {
    return [this._re59073ce91bb5b.finalizeSelection, this._radius.finalizeSelection];
  }
  mergedSelections() {
    return [
      [0, 1],
      [1, 2],
      [2, 3],
    ];
  }
  mergedSelectionTitle(mergedIndex) {
    return mergedIndex === 2
      ? "wiredfurni.params.darkness.target"
      : "wiredfurni.params.sources.merged.title.variables_reference";
  }
  setMergedType(mergedIndex, sourceType) {
    if (mergedIndex === 2) {
      this._targetUsers = sourceType === WiredInputSourcePicker.USER_SOURCE;
    } else {
      (mergedIndex === 0 ? this._re59073ce91bb5b : this._radius).target = sourceType;
    }
  }
  getMergedType(mergedIndex) {
    return mergedIndex === 2
      ? this._targetUsers
        ? WiredInputSourcePicker.USER_SOURCE
        : WiredInputSourcePicker.FURNI_SOURCE
      : (mergedIndex === 0 ? this._re59073ce91bb5b : this._radius).target;
  }
  getCustomSourcesForMergedType(mergedIndex) {
    return mergedIndex === 2 ? [] : [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(mergedIndex) {
    return mergedIndex !== 2;
  }
  isInputSourceDisabled(mergedIndex, sourceType) {
    return mergedIndex === 2 && sourceType === WiredInputSourcePicker.MERGED_SOURCE
      ? this._action.selectedId === 1
      : sourceType === WiredInputSourcePicker.MERGED_SOURCE &&
          (mergedIndex === 0 ? this._re59073ce91bb5b : this._radius).isSourcePickingDisabled();
  }
};
