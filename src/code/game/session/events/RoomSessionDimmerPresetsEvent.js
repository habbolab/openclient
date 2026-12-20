var RoomSessionDimmerPresetsEvent = class extends RoomSessionEvent {
  static {
    __name(this, "RoomSessionDimmerPresetsEvent");
  }
  static ROOM_DIMMER_PRESETS = "RSDPE_PRESETS";
  _selectedPresetId = 0;
  _presets = [];
  _itemId;
  _isOn;
  constructor(e, roomSession, r = false, a = false) {
    super(e, roomSession, r, a);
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
  set isOn(e) {
    this._isOn = e;
  }
  storePreset(e, t, r, a, s = false) {
    let roomSessionDimmerPresetsEventPresetItem = new RoomSessionDimmerPresetsEventPresetItem(e, t, r, a, s);
    this._presets[e - 1] = roomSessionDimmerPresetsEventPresetItem;
  }
  getPreset(e) {
    return e < 0 || e >= this._presets.length ? null : (this._presets[e] ?? null);
  }
};
