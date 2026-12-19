var DefaultElement = class DefaultElement {
  static {
    __name(this, "DefaultElement");
  }
  static _rd114ce5cf4e62e = 0;
  static INPUTS_TYPE_UI_BUILDER = 1;
  _r3e6a874ec4316e = null;
  _roomEvents = null;
  _initialized = false;
  get code() {
    return -1;
  }
  get negativeCode() {
    return -1;
  }
  get hasStateSnapshot() {
    return false;
  }
  readIntParamsFromForm() {
    return [];
  }
  readVariableIdsFromForm() {
    return [];
  }
  readStringParamFromForm() {
    return "";
  }
  setRoomEvents(e) {
    this._roomEvents = e;
  }
  onInit(e) {
    this._roomEvents = e;
    this._initialized = true;
  }
  onEditStart(e) {}
  onEditInitialized() {}
  onEditEnd() {}
  validate() {
    return null;
  }
  onGuildMemberships(e) {}
  furniSelectionTitle(e) {
    return "wiredfurni.params.sources.furni.title";
  }
  userSelectionTitle(e) {
    return "wiredfurni.params.sources.users.title";
  }
  get forceFurniSelection() {
    return this.hasStateSnapshot;
  }
  mergedSelections() {
    return [];
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title";
  }
  setMergedType(e, t) {}
  getMergedType(e) {
    return 0;
  }
  isInputSourceDisabled(e, t) {
    return false;
  }
  getCustomSourcesForMergedType(e) {
    return [];
  }
  get forceHidePickFurniInstructions() {
    return false;
  }
  advancedAlwaysVisible() {
    return false;
  }
  get usingCustomAdvancedSettings() {
    return false;
  }
  get requireConfirmation() {
    return null;
  }
  buildInputs(e, t, r) {}
  get inputMode() {
    return DefaultElement._rd114ce5cf4e62e;
  }
  mergedSourceOptions(e) {
    let t = [WiredInputSourcePicker.FURNI_SOURCE, WiredInputSourcePicker.USER_SOURCE];
    for (let r of this.getCustomSourcesForMergedType(e))
      if (!(
        !this._roomEvents.getBoolean("wired.variables.context_visible") &&
        r === VariableExtraSourceTypes.CONTEXT_SOURCE &&
        this.getMergedType(e) !== VariableExtraSourceTypes.CONTEXT_SOURCE
      )) {
        t.push(r);
      }
    return t;
  }
  hasCustomTypePicker(e) {
    return false;
  }
  createSourceTypeListener(e) {
    return new _ic58fd8ed6e2b48(this, e);
  }
  get cont() {
    return this._r3e6a874ec4316e;
  }
  get roomEvents() {
    return this._roomEvents;
  }
  get roomEventsCtrl() {
    return this._roomEvents.wiredCtrl;
  }
  loc(e) {
    return this._roomEvents.localization.getLocalization(e, e);
  }
  l(e) {
    return "${wiredfurni.params." + e + "}";
  }
  get widthModifier() {
    return 1;
  }
  get allowScrolling() {
    return false;
  }
};
