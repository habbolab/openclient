var RoomSessionDimmerPresetsEvent = class extends RoomSessionEvent {
  static {
    __name(this, "RoomSessionDimmerPresetsEvent");
  }
  static ROOM_DIMMER_PRESETS = "RSDPE_PRESETS";
  _selectedPresetId = 0;
  _presets = [];
  _itemId;
  _isOn;
  constructor(type, roomSession, openLandingPage = false, bubbles = false) {
    super(type, roomSession, openLandingPage, bubbles);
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
    let roomSessionDimmerPresetsEventPresetItem = new RoomSessionDimmerPresetsEventPresetItem(
      id,
      type,
      color,
      light,
      dimmerLighting,
    );
    this._presets[id - 1] = roomSessionDimmerPresetsEventPresetItem;
  }
  getPreset(index) {
    return index < 0 || index >= this._presets.length ? null : (this._presets[index] ?? null);
  }
};
