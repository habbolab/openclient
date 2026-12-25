var ContextMenuConditionPreset = class ContextMenuConditionPreset extends WiredUIPreset {
  static {
    __name(this, "ContextMenuConditionPreset");
  }
  static WIDTH = 250;
  _claimedSourceId = 0;
  _target = 1;
  _targets = [-10, 0, 1];
  _title = "";
  _enabled = false;
  _variables;
  _summary;
  _summaryRow;
  _variable;
  _mode;
  _operatorDropdown;
  _referenceSection;
  _chooseVariableSection = null;
  _inputSourceControl = null;
  _frame = null;
  _hasBeenCentered = false;
  constructor(roomEvents, presetManager, presetWiredStyle, claimedSourceId, title, onRemove) {
    super(roomEvents, presetManager, presetWiredStyle);
    this._claimedSourceId = claimedSourceId;
    this._title = title;
    this._summary = presetManager.createButton("${wiredfurni.predicate.edit}", this.open.bind(this));
    let assetButtonPreset = presetManager.createAssetButtonPreset(
      "input_remove",
      "${wiredfurni.context_menu.conditions.remove}",
      onRemove,
    );
    this._summaryRow = presetManager.createSimpleListView(false, [this._summary, assetButtonPreset], true);
    this._variable = presetManager.createVariablePicker(this.variableFilter.bind(this));
    this._mode = presetManager.createDropdown(
      new DropdownParam(
        "",
        [
          new ExpandableDropdownOption(0, "${wiredfurni.predicate.exists}"),
          new ExpandableDropdownOption(1, "${wiredfurni.predicate.absent}"),
          new ExpandableDropdownOption(2, "${wiredfurni.predicate.matches}"),
        ],
        () => this.onModeChanged(),
      ),
    );
    this._operatorDropdown = presetManager.createDropdown(
      new DropdownParam("", [
        new ExpandableDropdownOption(0, "<"),
        new ExpandableDropdownOption(3, "<="),
        new ExpandableDropdownOption(1, "="),
        new ExpandableDropdownOption(4, "!="),
        new ExpandableDropdownOption(5, ">="),
        new ExpandableDropdownOption(2, ">"),
      ]),
    );
    this._referenceSection = presetManager.createValueOrVariableSection(
      claimedSourceId + 1,
      this._targets,
      "${wiredfurni.predicate.value}",
      -2147483648,
      2147483647,
      false,
      -1,
      this.variableFilter.bind(this),
    );
  }
  init(event, intOffset) {
    this.close();
    this._variables = event.wiredContext.roomVariablesList;
    this._enabled = event.getInt(intOffset) !== 0;
    this._mode.selectedId = event.getInt(intOffset + 1);
    this._target = event.getInt(intOffset + 2);
    this._operatorDropdown.selectedId = event.getInt(intOffset + 3);
    this._variable.init(event.wiredContext.roomVariablesList, event.variableIds[this._claimedSourceId], this._target);
    this._referenceSection.init(
      event.wiredContext.roomVariablesList,
      event.variableIds[this._claimedSourceId + 1],
      event.getInt(intOffset + 6),
      event.getInt(intOffset + 4),
      event.getInt(intOffset + 5),
    );
    this.onModeChanged();
    this.updateConditionSummary();
  }
  reset() {
    this.close();
    this._enabled = false;
    this._mode.selectedId = 0;
    this._operatorDropdown.selectedId = 1;
    this._target = this._targets.indexOf(1) >= 0 ? 1 : this._targets[0];
    this._variable.init(this._variables, "", this._target);
    this._referenceSection.init(this._variables, "", -10, 0, 0);
    this.syncClaimedSourceType(this._target);
    this.onModeChanged();
    this.updateConditionSummary();
  }
  updateTargets(targets) {
    this._targets = targets.concat();
    if (this._targets.indexOf(this._target) < 0) {
      this._target = this._targets[0];
    }
    this._variable.variableTarget = this._target;
    if (this._chooseVariableSection != null) {
      this._chooseVariableSection.getSourceTypeSelector()?.reinit(this._targets, this._target);
      this._chooseVariableSection.refreshAlignments();
    }
    this._referenceSection.reinitTargets(this._targets);
  }
  get intParams() {
    return [
      this._enabled ? 1 : 0,
      this._mode.selectedId,
      this._target,
      this._operatorDropdown.selectedId,
      this._referenceSection.option,
      this._referenceSection.numberValue,
      this._referenceSection.target,
    ];
  }
  get variableIds() {
    return [this._variable.finalizeSelection, this._referenceSection.finalizeSelection];
  }
  get target() {
    return this._target;
  }
  get reference() {
    return this._referenceSection;
  }
  get enabled() {
    return this._enabled;
  }
  set enabled(enabled) {
    this._enabled = enabled;
  }
  get isMatchMode() {
    return this._mode.selectedId === 2;
  }
  get validationError() {
    return this.enabled
      ? this._variable.selected == null ||
        !this.variableFilter(this._variable.selected) ||
        (this.isMatchMode && !this._variable.selected.hasValue)
        ? this._roomEvents.localization.getLocalization("wiredfurni.error.context_menu.invalid_predicate")
        : this.isMatchMode
          ? this._referenceSection.currentValidationError
          : null
      : null;
  }
  variableFilter(variable) {
    return !variable.requiresExecutionContext;
  }
  onModeChanged() {
    this._operatorDropdown.visible = this.isMatchMode;
    this._referenceSection.visible = this.isMatchMode;
    if (this._frame != null) {
      this._frame.resizeToWidth(ContextMenuConditionPreset.WIDTH);
    }
    this.updateConditionSummary();
  }
  updateConditionSummary() {
    if (this._variable.selected == null) {
      this._summary.buttonText = "${wiredfurni.predicate.edit}";
      return;
    }
    let summaryText = this._roomEvents.localization.getLocalization(
      "wiredfurni.predicate." +
        (this._mode.selectedId === 0 ? "exists" : this._mode.selectedId === 1 ? "absent" : "matches"),
    );
    if (this.isMatchMode) {
      let valueText =
        this._referenceSection.option === ValueOrVariableSection.OPTION_LITERAL
          ? String(this._referenceSection.numberValue)
          : this._referenceSection.selected == null
            ? "?"
            : this._referenceSection.selected.variableName;
      summaryText = (this._operatorDropdown.selected?.displayString ?? "") + " " + valueText;
    }
    this._summary.buttonText = this._variable.selected.variableName + " " + summaryText;
  }
  open() {
    let desktop = this._roomEvents.windowManager.getDesktop(1);
    if (!(desktop == null || this._frame == null)) {
      if (this._frame.window.parent !== desktop) {
        desktop.addChild(this._frame.window);
      }
      this._frame.resizeToWidth(ContextMenuConditionPreset.WIDTH);
      this._frame.window.visible = true;
      if (!this._hasBeenCentered) {
        this._frame.window.center();
        this._hasBeenCentered = true;
      }
      this._frame.window.activate();
      this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, this._claimedSourceId);
      this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, this._claimedSourceId + 1);
    }
  }
  close() {
    if (this._frame != null) {
      this._frame.window.visible = false;
    }
    this._variable.hideDetachedWindows();
    this._referenceSection.hideDetachedWindows();
    this.updateConditionSummary();
  }
  set sourceType(sourceType) {
    this._roomEvents.wiredCtrl.setMergedSourceType(this._claimedSourceId, sourceType);
  }
  get claimedBaseSourceType() {
    return WiredInputSourcePicker.MERGED_SOURCE;
  }
  get claimedSourceId() {
    return this._claimedSourceId;
  }
  attachInputSourceControl(title, inputSourceControl) {
    this._inputSourceControl = inputSourceControl;
    this._chooseVariableSection = this._presetManager.createSection(
      "${wiredfurni.predicate.variable}",
      this._presetManager.createSimpleListView(true, [
        this._variable,
        inputSourceControl,
        this._mode,
        this._operatorDropdown,
      ]),
      new SectionParam(new SourceTypeSelectorParam(this._targets, this, this._target)),
    );
    let paddedContainerPreset = this._presetManager.createPaddedContainerPreset(
      this._chooseVariableSection,
      0,
      this._presetWiredStyle.sectionSpacing,
      0,
      0,
    );
    this._frame = this._presetManager.createFramePreset(
      [
        paddedContainerPreset,
        this._referenceSection,
        this._presetManager.createButton("${generic.ok}", this.close.bind(this)),
      ],
      this.close.bind(this),
    );
    this._frame.title = this._title;
    this._frame.window.visible = false;
  }
  syncClaimedSourceType(target) {
    this._target = target;
    this._variable.variableTarget = target;
    if (this._chooseVariableSection != null) {
      this._chooseVariableSection.getSourceTypeSelector()?.select(target);
    }
    this.refreshClaimedSourceVisibility();
  }
  refreshClaimedSourceVisibility() {
    if (this._inputSourceControl != null) {
      this._inputSourceControl.visible = this._target >= 0;
    }
  }
  get window() {
    return this._summaryRow.window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._summaryRow.resizeToWidth(width);
  }
  get childPresets() {
    return this._frame == null
      ? [this._summaryRow, this._variable, this._mode, this._operatorDropdown, this._referenceSection]
      : [this._summaryRow, this._frame];
  }
};
