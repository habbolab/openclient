var ReputationMessageParser = class {
  static {
    __name(this, "ReputationMessageParser");
  }
  _reputation = 0;
  _reputationLevel = 0;
  get reputation() {
    return this._reputation;
  }
  get reputationLevel() {
    return this._reputationLevel;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._reputation = e.readInteger();
    this._reputationLevel = e.readInteger();
    return true;
  }
};
