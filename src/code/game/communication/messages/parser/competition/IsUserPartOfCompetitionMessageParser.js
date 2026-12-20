var IsUserPartOfCompetitionMessageParser = class {
  static {
    __name(this, "IsUserPartOfCompetitionMessageParser");
  }
  _isPartOf = false;
  _targetId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._isPartOf = wrapper.readBoolean();
    this._targetId = wrapper.readInteger();
    return true;
  }
  get isPartOf() {
    return this._isPartOf;
  }
  get targetId() {
    return this._targetId;
  }
};
