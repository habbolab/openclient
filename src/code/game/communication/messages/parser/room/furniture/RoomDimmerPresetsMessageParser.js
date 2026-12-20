var RoomDimmerPresetsMessageParser = class {
  static {
    __name(this, "RoomDimmerPresetsMessageParser");
  }
  _selectedPresetId = 0;
  _presets = [];
  _itemId = 0;
  _isOn = false;
  get itemId() {
    return this._itemId;
  }
  get presetCount() {
    return this._presets.length;
  }
  get selectedPresetId() {
    return this._selectedPresetId;
  }
  get isOn() {
    return this._isOn;
  }
  getPreset(index) {
    return index < 0 || index >= this.presetCount ? null : (this._presets[index] ?? null);
  }
  flush() {
    this._presets = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._selectedPresetId = wrapper.readInteger();
    this._presets = [];
    for (let i = 0; i < count; i++) {
      let presetId = wrapper.readInteger();
      let type = wrapper.readInteger();
      let color = Number.parseInt(wrapper.readString().slice(1), 16);
      let light = wrapper.readInteger();
      let roomDimmerPresetsMessageData = new RoomDimmerPresetsMessageData(presetId);
      roomDimmerPresetsMessageData.type = type;
      roomDimmerPresetsMessageData.color = color;
      roomDimmerPresetsMessageData.light = light;
      roomDimmerPresetsMessageData.dimmerLighting = wrapper.readBoolean();
      roomDimmerPresetsMessageData.setReadOnly();
      this._presets.push(roomDimmerPresetsMessageData);
    }
    this._isOn = wrapper.readBoolean();
    this._itemId = wrapper.readInteger();
    return true;
  }
};
