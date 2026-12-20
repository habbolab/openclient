var ClaimDailyTaskComposer = class {
  static {
    __name(this, "ClaimDailyTaskComposer");
  }
  _array = [];
  constructor(taskId) {
    this._array.push(taskId);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};
