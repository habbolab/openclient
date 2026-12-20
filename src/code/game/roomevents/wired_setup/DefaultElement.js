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
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.furni.title";
  }
  userSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.users.title";
  }
  get forceFurniSelection() {
    return this.hasStateSnapshot;
  }
  mergedSelections() {
    return [];
  }
  mergedSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.merged.title";
  }
  setMergedType(selectionIndex, mergedType) {}
  getMergedType(selectionIndex) {
    return 0;
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return false;
  }
  getCustomSourcesForMergedType(selectionIndex) {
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
  mergedSourceOptions(selectionIndex) {
    let sourceTypes = [WiredInputSourcePicker.FURNI_SOURCE, WiredInputSourcePicker.USER_SOURCE];
    for (let sourceType of this.getCustomSourcesForMergedType(selectionIndex))
      if (!(
        !this._roomEvents.getBoolean("wired.variables.context_visible") &&
        sourceType === VariableExtraSourceTypes.CONTEXT_SOURCE &&
        this.getMergedType(selectionIndex) !== VariableExtraSourceTypes.CONTEXT_SOURCE
      )) {
        sourceTypes.push(sourceType);
      }
    return sourceTypes;
  }
  hasCustomTypePicker(selectionIndex) {
    return false;
  }
  createSourceTypeListener(sourceId) {
    return new WrappedSourceTypeListener(this, sourceId);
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
  loc(key) {
    return this._roomEvents.localization.getLocalization(key, key);
  }
  l(key) {
    return "${wiredfurni.params." + key + "}";
  }
  get widthModifier() {
    return 1;
  }
  get allowScrolling() {
    return false;
  }
};
