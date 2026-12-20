var RemainingMutePeriodParser = class {
  static {
    __name(this, "RemainingMutePeriodParser");
  }
  _secondsRemaining = 0;
  get secondsRemaining() {
    return this._secondsRemaining;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._secondsRemaining = wrapper.readInteger();
    return true;
  }
};
