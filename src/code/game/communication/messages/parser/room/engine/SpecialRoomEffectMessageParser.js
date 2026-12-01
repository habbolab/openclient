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
  parse(e) {
    this._effectId = e.readInteger();
    return true;
  }
};
