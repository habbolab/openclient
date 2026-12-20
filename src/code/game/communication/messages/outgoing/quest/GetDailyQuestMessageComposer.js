var GetDailyQuestMessageComposer = class {
  static {
    __name(this, "GetDailyQuestMessageComposer");
  }
  _data = [];
  constructor(easy, index) {
    this._data.push(easy);
    this._data.push(index);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
