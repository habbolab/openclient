var ModKickMessageComposer = class {
  static {
    __name(this, "ModKickMessageComposer");
  }
  _data = [];
  constructor(userId, message, topicId, issueId) {
    this._data.push(userId);
    this._data.push(message);
    this._data.push(topicId);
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
