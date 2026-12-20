var GetCfhChatlogMessageComposer = class {
  static {
    __name(this, "GetCfhChatlogMessageComposer");
  }
  _data = [];
  constructor(issueId) {
    this._data.push(issueId);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
