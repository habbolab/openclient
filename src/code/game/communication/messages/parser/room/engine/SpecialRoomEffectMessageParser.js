var SpecialRoomEffectMessageParser = class {
  static {
    __name(this, "SpecialRoomEffectMessageParser");
  }
  _effectId = -1;
  get effectId() {
    return this._effectId;
  }
  flush() {
    this._effectId = -1;
    return true;
  }
  parse(wrapper) {
    this._effectId = wrapper.readInteger();
    return true;
  }
};
