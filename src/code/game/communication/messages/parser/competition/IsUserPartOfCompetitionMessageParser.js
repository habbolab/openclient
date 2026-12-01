var IsUserPartOfCompetitionMessageParser = class {
  static {
    __name(this, "IsUserPartOfCompetitionMessageParser");
  }
  _isPartOf = false;
  _targetId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._isPartOf = e.readBoolean();
    this._targetId = e.readInteger();
    return true;
  }
  get isPartOf() {
    return this._isPartOf;
  }
  get targetId() {
    return this._targetId;
  }
};
