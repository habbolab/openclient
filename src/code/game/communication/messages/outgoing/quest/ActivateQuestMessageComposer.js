var ActivateQuestMessageComposer = class {
  static {
    __name(this, "ActivateQuestMessageComposer");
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
