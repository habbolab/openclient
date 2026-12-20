var IsFirstLoginOfDayParser = class {
  static {
    __name(this, "IsFirstLoginOfDayParser");
  }
  _isFirstLoginOfDay = false;
  flush() {
    return false;
  }
  parse(wrapper) {
    this._isFirstLoginOfDay = wrapper.readBoolean();
    return true;
  }
  get isFirstLoginOfDay() {
    return this._isFirstLoginOfDay;
  }
};
