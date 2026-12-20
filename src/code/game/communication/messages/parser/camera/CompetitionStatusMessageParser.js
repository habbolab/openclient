var CompetitionStatusMessageParser = class {
  static {
    __name(this, "CompetitionStatusMessageParser");
  }
  _isOk = false;
  _errorReason = null;
  isOk() {
    return this._isOk;
  }
  getErrorReason() {
    return this._errorReason;
  }
  flush() {
    this._isOk = false;
    this._errorReason = null;
    return true;
  }
  parse(wrapper) {
    this._isOk = wrapper.readBoolean();
    this._errorReason = wrapper.readString();
    return true;
  }
};
