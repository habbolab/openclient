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
  _r457d860803cab9;
  _variable;
  _mode;
  _rdfd71a07bb23ff;
  _r857c57ee4eb8f1;
  _chooseVariableSection = null;
  _inputSourceControl = null;
  _frame = null;
  _r513b316b1902a0 = false;
  constructor(e, t, r, claimedSourceId, title, o) {
    super(e, t, r);
    this._claimedSourceId = claimedSourceId;
    this._title = title;
    this._summary = t.createButton("${wiredfurni.predicate.edit}", this.open.bind(this));
    let assetButtonPreset = t.createAssetButtonPreset(
      "input_remove",
      "${wiredfurni.context_menu.conditions.remove}",
      o,
    );
    this._r457d860803cab9 = t.createSimpleListView(false, [this._summary, assetButtonPreset], true);
    this._variable = t.createVariablePicker(this.variableFilter.bind(this));
    this._mode = t.createDropdown(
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
    this._rdfd71a07bb23ff = t.createDropdown(
      new DropdownParam("", [
        new ExpandableDropdownOption(0, "<"),
        new ExpandableDropdownOption(3, "<="),
        new ExpandableDropdownOption(1, "="),
        new ExpandableDropdownOption(4, "!="),
        new ExpandableDropdownOption(5, ">="),
        new ExpandableDropdownOption(2, ">"),
      ]),
    );
    this._r857c57ee4eb8f1 = t.createValueOrVariableSection(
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
  init(e, t) {
    this.close();
    this._variables = e.wiredContext.roomVariablesList;
    this._enabled = e.getInt(t) !== 0;
    this._mode.selectedId = e.getInt(t + 1);
    this._target = e.getInt(t + 2);
    this._rdfd71a07bb23ff.selectedId = e.getInt(t + 3);
    this._variable.init(e.wiredContext.roomVariablesList, e.variableIds[this._claimedSourceId], this._target);
    this._r857c57ee4eb8f1.init(
      e.wiredContext.roomVariablesList,
      e.variableIds[this._claimedSourceId + 1],
      e.getInt(t + 6),
      e.getInt(t + 4),
      e.getInt(t + 5),
    );
    this.onModeChanged();
    this._r7a7ea874c91dd7();
  }
  reset() {
    this.close();
    this._enabled = false;
    this._mode.selectedId = 0;
    this._rdfd71a07bb23ff.selectedId = 1;
    this._target = this._targets.indexOf(1) >= 0 ? 1 : this._targets[0];
    this._variable.init(this._variables, "", this._target);
    this._r857c57ee4eb8f1.init(this._variables, "", -10, 0, 0);
    this.syncClaimedSourceType(this._target);
    this.onModeChanged();
    this._r7a7ea874c91dd7();
  }
  _r47b8971a9a2a3e(e) {
    this._targets = e.concat();
    if (this._targets.indexOf(this._target) < 0) {
      this._target = this._targets[0];
    }
    this._variable.variableTarget = this._target;
    if (this._chooseVariableSection != null) {
      this._chooseVariableSection.getSourceTypeSelector()?.reinit(this._targets, this._target);
      this._chooseVariableSection.refreshAlignments();
    }
    this._r857c57ee4eb8f1.reinitTargets(this._targets);
  }
  get intParams() {
    return [
      this._enabled ? 1 : 0,
      this._mode.selectedId,
      this._target,
      this._rdfd71a07bb23ff.selectedId,
      this._r857c57ee4eb8f1.option,
      this._r857c57ee4eb8f1.numberValue,
      this._r857c57ee4eb8f1.target,
    ];
  }
  get variableIds() {
    return [this._variable.finalizeSelection, this._r857c57ee4eb8f1.finalizeSelection];
  }
  get target() {
    return this._target;
  }
  get reference() {
    return this._r857c57ee4eb8f1;
  }
  get enabled() {
    return this._enabled;
  }
  set enabled(enabled) {
    this._enabled = enabled;
  }
  get _rfbb7398be674dc() {
    return this._mode.selectedId === 2;
  }
  get validationError() {
    return this.enabled
      ? this._variable.selected == null ||
        !this.variableFilter(this._variable.selected) ||
        (this._rfbb7398be674dc && !this._variable.selected.hasValue)
        ? this._roomEvents.localization.getLocalization("wiredfurni.error.context_menu.invalid_predicate")
        : this._rfbb7398be674dc
          ? this._r857c57ee4eb8f1.currentValidationError
          : null
      : null;
  }
  variableFilter(e) {
    return !e.requiresExecutionContext;
  }
  onModeChanged() {
    this._rdfd71a07bb23ff.visible = this._rfbb7398be674dc;
    this._r857c57ee4eb8f1.visible = this._rfbb7398be674dc;
    if (this._frame != null) {
      this._frame.resizeToWidth(ContextMenuConditionPreset.WIDTH);
    }
    this._r7a7ea874c91dd7();
  }
  _r7a7ea874c91dd7() {
    if (this._variable.selected == null) {
      this._summary.buttonText = "${wiredfurni.predicate.edit}";
      return;
    }
    let e = this._roomEvents.localization.getLocalization(
      "wiredfurni.predicate." +
        (this._mode.selectedId === 0 ? "exists" : this._mode.selectedId === 1 ? "absent" : "matches"),
    );
    if (this._rfbb7398be674dc) {
      let t =
        this._r857c57ee4eb8f1.option === ValueOrVariableSection.OPTION_LITERAL
          ? String(this._r857c57ee4eb8f1.numberValue)
          : this._r857c57ee4eb8f1.selected == null
            ? "?"
            : this._r857c57ee4eb8f1.selected.variableName;
      e = (this._rdfd71a07bb23ff.selected?.displayString ?? "") + " " + t;
    }
    this._summary.buttonText = this._variable.selected.variableName + " " + e;
  }
  open() {
    let desktop = this._roomEvents.windowManager.getDesktop(1);
    if (!(desktop == null || this._frame == null)) {
      if (this._frame.window.parent !== desktop) {
        desktop.addChild(this._frame.window);
      }
      this._frame.resizeToWidth(ContextMenuConditionPreset.WIDTH);
      this._frame.window.visible = true;
      if (!this._r513b316b1902a0) {
        this._frame.window.center();
        this._r513b316b1902a0 = true;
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
    this._r857c57ee4eb8f1.hideDetachedWindows();
    this._r7a7ea874c91dd7();
  }
  set sourceType(e) {
    this._roomEvents.wiredCtrl.setMergedSourceType(this._claimedSourceId, e);
  }
  get claimedBaseSourceType() {
    return WiredInputSourcePicker.MERGED_SOURCE;
  }
  get claimedSourceId() {
    return this._claimedSourceId;
  }
  attachInputSourceControl(e, inputSourceControl) {
    this._inputSourceControl = inputSourceControl;
    this._chooseVariableSection = this._presetManager.createSection(
      "${wiredfurni.predicate.variable}",
      this._presetManager.createSimpleListView(true, [
        this._variable,
        inputSourceControl,
        this._mode,
        this._rdfd71a07bb23ff,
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
        this._r857c57ee4eb8f1,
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
    return this._r457d860803cab9.window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._r457d860803cab9.resizeToWidth(e);
  }
  get childPresets() {
    return this._frame == null
      ? [this._r457d860803cab9, this._variable, this._mode, this._rdfd71a07bb23ff, this._r857c57ee4eb8f1]
      : [this._r457d860803cab9, this._frame];
  }
};
