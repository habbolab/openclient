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
  parse(e) {
    this._isOk = e.readBoolean();
    this._errorReason = e.readString();
    return true;
  }
};
