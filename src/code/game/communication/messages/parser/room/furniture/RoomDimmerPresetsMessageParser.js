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
  getPreset(e) {
    return e < 0 || e >= this.presetCount ? null : (this._presets[e] ?? null);
  }
  flush() {
    this._presets = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    this._selectedPresetId = e.readInteger();
    this._presets = [];
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      let o = Number.parseInt(e.readString().slice(1), 16);
      let d = e.readInteger();
      let c = new RoomDimmerPresetsMessageData(a);
      c.type = s;
      c.color = o;
      c.light = d;
      c.dimmerLighting = e.readBoolean();
      c.setReadOnly();
      this._presets.push(c);
    }
    this._isOn = e.readBoolean();
    this._itemId = e.readInteger();
    return true;
  }
};
