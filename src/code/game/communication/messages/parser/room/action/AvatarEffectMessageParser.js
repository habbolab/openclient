var AvatarEffectMessageParser = class {
  static {
    __name(this, "AvatarEffectMessageParser");
  }
  _userId = 0;
  _effectId = 0;
  _delayMilliSeconds = 0;
  get userId() {
    return this._userId;
  }
  get effectId() {
    return this._effectId;
  }
  get delayMilliSeconds() {
    return this._delayMilliSeconds;
  }
  flush() {
    this._userId = 0;
    return true;
  }
  parse(e) {
    return e
      ? ((this._userId = e.readInteger()),
        (this._effectId = e.readInteger()),
        (this._delayMilliSeconds = e.readInteger()),
        true)
      : false;
  }
};
