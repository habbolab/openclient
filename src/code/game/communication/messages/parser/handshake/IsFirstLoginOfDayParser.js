var IsFirstLoginOfDayParser = class {
  static {
    __name(this, "IsFirstLoginOfDayParser");
  }
  _isFirstLoginOfDay = false;
  flush() {
    return false;
  }
  parse(e) {
    this._isFirstLoginOfDay = e.readBoolean();
    return true;
  }
  get isFirstLoginOfDay() {
    return this._isFirstLoginOfDay;
  }
};
