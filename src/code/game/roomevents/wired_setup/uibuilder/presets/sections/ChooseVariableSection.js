var ChooseVariableSection = class extends AbstractSectionPreset {
  static {
    __name(this, "ChooseVariableSection");
  }
  _picker;
  _claimedSourceId = -1;
  _variableTarget = 0;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(claimedSourceId, t, r, a, title = null) {
    this._claimedSourceId = claimedSourceId;
    let sectionParam = null;
    if (t != null) {
      sectionParam = new SectionParam(new SourceTypeSelectorParam(t, this));
    }
    this._picker = this._presetManager.createVariablePicker(r, a);
    this.initializeSection(title ?? this.l("variables.variable_selection"), this._picker, sectionParam);
  }
  init(unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1, t, variableTarget) {
    this._picker.init(
      unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
      t,
      variableTarget,
    );
    this._variableTarget = variableTarget;
  }
  onEditInitialized() {
    let sourceTypeSelector = this._section.getSourceTypeSelector();
    sourceTypeSelector?.select(this._variableTarget);
  }
  set target(variableTarget) {
    this._variableTarget = variableTarget;
    this._picker.variableTarget = this._variableTarget;
  }
  get target() {
    return this._variableTarget;
  }
  get finalizeSelection() {
    return this._picker.finalizeSelection;
  }
  get selected() {
    return this._picker.selected;
  }
  set sourceType(target) {
    if (this._claimedSourceId !== -1) {
      this._roomEvents.wiredCtrl.setMergedSourceType(this._claimedSourceId, target);
    } else {
      this.target = target;
    }
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._picker = null;
    }
  }
};
