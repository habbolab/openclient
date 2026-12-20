var AcceptQuestMessageComposer = class {
  static {
    __name(this, "AcceptQuestMessageComposer");
  }
  _data = [];
  constructor(questId) {
    this._data.push(questId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
