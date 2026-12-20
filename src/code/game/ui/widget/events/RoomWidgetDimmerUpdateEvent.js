var RoomWidgetDimmerUpdateEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetDimmerUpdateEvent");
  }
  static PRESETS = "RWDUE_PRESETS";
  static DIMMER_HIDE = "RWDUE_HIDE";
  _selectedPresetId = 0;
  _presets = [];
  _itemId = 0;
  _isOn = false;
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
  get selectedPresetId() {
    return this._selectedPresetId;
  }
  set selectedPresetId(selectedPresetId) {
    this._selectedPresetId = selectedPresetId;
  }
  get presetCount() {
    return this._presets.length;
  }
  get presets() {
    return this._presets;
  }
  get itemId() {
    return this._itemId;
  }
  set itemId(itemId) {
    this._itemId = itemId;
  }
  get isOn() {
    return this._isOn;
  }
  set isOn(isOn) {
    this._isOn = isOn;
  }
  storePreset(id, type, color, light, dimmerLighting = false) {
    let roomWidgetDimmerUpdateEventPresetItem = new RoomWidgetDimmerUpdateEventPresetItem(
      id,
      type,
      color,
      light,
      dimmerLighting,
    );
    this._presets[id - 1] = roomWidgetDimmerUpdateEventPresetItem;
  }
  getPreset(index) {
    return index < 0 || index >= this._presets.length ? null : (this._presets[index] ?? null);
  }
};
