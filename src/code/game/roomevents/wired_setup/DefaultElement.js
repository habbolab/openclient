var DefaultElement = class DefaultElement {
  static {
    __name(this, "DefaultElement");
  }
  static INPUTS_TYPE_NONE = 0;
  static INPUTS_TYPE_UI_BUILDER = 1;
  _cont_ = null;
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
  setRoomEvents(roomEvents) {
    this._roomEvents = roomEvents;
  }
  onInit(roomEvents) {
    this._roomEvents = roomEvents;
    this._initialized = true;
  }
  onEditStart(triggerable) {}
  onEditInitialized() {}
  onEditEnd() {}
  validate() {
    return null;
  }
  onGuildMemberships(guildMembershipsMessageEvent) {}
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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {}
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_NONE;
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
    return new WrappedSourceTypeListener(this, e);
  }
  get cont() {
    return this._cont_;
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
