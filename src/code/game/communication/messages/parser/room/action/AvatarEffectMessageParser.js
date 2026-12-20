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
  parse(wrapper) {
    return wrapper
      ? ((this._userId = wrapper.readInteger()),
        (this._effectId = wrapper.readInteger()),
        (this._delayMilliSeconds = wrapper.readInteger()),
        true)
      : false;
  }
};
