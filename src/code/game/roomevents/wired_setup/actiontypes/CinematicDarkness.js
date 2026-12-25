var CinematicDarkness = class extends DefaultActionType {
  static {
    __name(this, "CinematicDarkness");
  }
  _action;
  _darkness;
  _radius;
  _shape;
  _edgeDropdown;
  _transitionDropdown;
  _lightSection;
  _shapeSection;
  _edgeSection;
  _targetUsers = false;
  get code() {
    return ActionTypeCodes.CINEMATIC_OPERATION_DARKNESS;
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
      "createDarknessDropdown",
    );
    this._action = createDarknessDropdown("action", [0, 1], () => this._refreshActionState());
    this._darkness = presetManager.createValueOrVariableSection(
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
    this._darkness.splitterVisible = false;
    this._radius.splitterVisible = false;
    this._shape = createDarknessDropdown("shape", [0, 1, 2, 3]);
    this._edgeDropdown = createDarknessDropdown("edge", [0, 1, 2]);
    this._transitionDropdown = createDarknessDropdown("transition", [0, 1]);
    this._lightSection = presetManager.createSection(
      this.l("darkness.light"),
      presetManager.createSimpleListView(true, [this._darkness, this._radius]),
    );
    this._shapeSection = presetManager.createSection(this.l("darkness.shape"), this._shape);
    this._edgeSection = presetManager.createSection(this.l("darkness.edge"), this._edgeDropdown);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("darkness.action"), this._action),
      this._lightSection,
      this._shapeSection,
      this._edgeSection,
      presetManager.createSection(this.l("darkness.transition"), this._transitionDropdown),
    );
  }
  onEditStart(event) {
    this._targetUsers = event.getBoolean(10);
    this._action.selectedId = event.getInt(0);
    let roomVariablesList = event.wiredContext.roomVariablesList;
    this._darkness.init(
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
    this._edgeDropdown.selectedId = event.getInt(8);
    this._transitionDropdown.selectedId = event.getInt(9);
    this._refreshActionState();
  }
  onEditInitialized() {
    this._darkness.onEditInitialized();
    this._radius.onEditInitialized();
  }
  _refreshActionState() {
    let isHideAction = this._action.selectedId === 1;
    this._lightSection.disabled = isHideAction;
    this._shapeSection.disabled = isHideAction;
    this._edgeSection.disabled = isHideAction;
    this._darkness.hideDetachedWindows();
    this._radius.hideDetachedWindows();
    this._darkness.refreshClaimedSourceVisibility();
    this._radius.refreshClaimedSourceVisibility();
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 2);
  }
  readIntParamsFromForm() {
    return [
      this._action.selectedId,
      this._darkness.option,
      this._darkness.numberValue,
      this._darkness.target,
      this._radius.option,
      this._radius.numberValue,
      this._radius.target,
      this._shape.selectedId,
      this._edgeDropdown.selectedId,
      this._transitionDropdown.selectedId,
      Number(this._targetUsers),
    ];
  }
  readVariableIdsFromForm() {
    return [this._darkness.finalizeSelection, this._radius.finalizeSelection];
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
      (mergedIndex === 0 ? this._darkness : this._radius).target = sourceType;
    }
  }
  getMergedType(mergedIndex) {
    return mergedIndex === 2
      ? this._targetUsers
        ? WiredInputSourcePicker.USER_SOURCE
        : WiredInputSourcePicker.FURNI_SOURCE
      : (mergedIndex === 0 ? this._darkness : this._radius).target;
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
          (mergedIndex === 0 ? this._darkness : this._radius).isSourcePickingDisabled();
  }
};
