var BanInfoMessageParser = class {
  static {
    __name(this, "BanInfoMessageParser");
  }
  _target = -1;
  _reason = "";
  _banExpirySeconds = -1;
  _localizedReason = "";
  get target() {
    return this._target;
  }
  get reason() {
    return this._reason;
  }
  get banExpirySeconds() {
    return this._banExpirySeconds;
  }
  get localizedReason() {
    return this._localizedReason;
  }
  flush() {
    this._target = -1;
    this._reason = "";
    this._banExpirySeconds = -1;
    this._localizedReason = "";
    return true;
  }
  parse(wrapper) {
    this._target = wrapper.readShort();
    this._reason = wrapper.readString();
    this._banExpirySeconds = wrapper.readInteger();
    this._localizedReason = wrapper.readString();
    return true;
  }
};
