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
  parse(wrapper) {
    this._reputation = wrapper.readInteger();
    this._reputationLevel = wrapper.readInteger();
    return true;
  }
};
