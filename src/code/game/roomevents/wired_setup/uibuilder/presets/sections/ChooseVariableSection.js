var ChooseVariableSection = class extends AbstractSectionPreset {
  static {
    __name(this, "ChooseVariableSection");
  }
  _picker;
  _claimedSourceId = -1;
  _variableTarget = 0;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r, a, s = null) {
    this._claimedSourceId = e;
    let o = null;
    if (t != null) {
      o = new SectionParam(new SourceTypeSelectorParam(t, this));
    }
    this._picker = this._presetManager.createVariablePicker(r, a);
    this.initializeSection(s ?? this.l("variables.variable_selection"), this._picker, o);
  }
  init(e, t, r) {
    this._picker.init(e, t, r);
    this._variableTarget = r;
  }
  onEditInitialized() {
    let e = this._section.getSourceTypeSelector();
    e?.select(this._variableTarget);
  }
  set target(e) {
    this._variableTarget = e;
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
  set sourceType(e) {
    if (this._claimedSourceId !== -1) {
      this._roomEvents.wiredCtrl.setMergedSourceType(this._claimedSourceId, e);
    } else {
      this.target = e;
    }
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._picker = null;
    }
  }
};
