var ModToolSanctionComposer = class {
  static {
    __name(this, "ModToolSanctionComposer");
  }
  _data = [];
  constructor(issueId, userId, topicId) {
    this._data.push(issueId);
    this._data.push(userId);
    this._data.push(topicId);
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
