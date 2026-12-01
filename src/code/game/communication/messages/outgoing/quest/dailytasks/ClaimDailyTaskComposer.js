var ClaimDailyTaskComposer = class {
  static {
    __name(this, "ClaimDailyTaskComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};
