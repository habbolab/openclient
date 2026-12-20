var VariablePickerPreset = class extends WiredUIPreset {
  static {
    __name(this, "VariablePickerPreset");
  }
  _picker;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(variableFilter = null, onChangeVariable = null) {
    this._picker = new NewVariablePicker(
      this._roomEvents,
      this._presetManager.createLayout("search_tree_dropdown"),
      variableFilter,
      onChangeVariable,
      this._presetWiredStyle,
    );
  }
  init(
    unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
    initialVariableId,
    variableTarget,
  ) {
    this._picker.init(
      unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
      initialVariableId,
      variableTarget,
    );
  }
  set variableTarget(variableTarget) {
    this._picker.variableTarget = variableTarget;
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
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._picker.width = width;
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
