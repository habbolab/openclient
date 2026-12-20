var VariablePickerPreset = class extends WiredUIPreset {
  static {
    __name(this, "VariablePickerPreset");
  }
  _picker;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e = null, t = null) {
    this._picker = new NewVariablePicker(
      this._roomEvents,
      this._presetManager.createLayout("search_tree_dropdown"),
      e,
      t,
      this._presetWiredStyle,
    );
  }
  init(unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1, t, r) {
    this._picker.init(unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1, t, r);
  }
  set variableTarget(e) {
    this._picker.variableTarget = e;
  }
  hideDetachedWindows() {
    this._picker.hideExpanded();
  }
  get selected() {
    return this._picker.selected;
  }
  get finalizeSelection() {
    let selected = this.selected;
    this._picker.finalize();
    return selected == null ? WiredVariable.NO_VARIABLE_ID : selected.variableId;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._picker.width = e;
  }
  get window() {
    return this._picker.window;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._picker.dispose();
      this._picker = null;
    }
  }
};
