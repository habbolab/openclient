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
  constructor(e, t = false, r = false) {
    super(e, t, r);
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
  set isOn(e) {
    this._isOn = e;
  }
  storePreset(e, t, r, a, s = false) {
    let roomWidgetDimmerUpdateEventPresetItem = new RoomWidgetDimmerUpdateEventPresetItem(e, t, r, a, s);
    this._presets[e - 1] = roomWidgetDimmerUpdateEventPresetItem;
  }
  getPreset(e) {
    return e < 0 || e >= this._presets.length ? null : (this._presets[e] ?? null);
  }
};
