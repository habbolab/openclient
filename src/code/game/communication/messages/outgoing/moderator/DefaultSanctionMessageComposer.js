var DefaultSanctionMessageComposer = class {
  static {
    __name(this, "DefaultSanctionMessageComposer");
  }
  _data = [];
  constructor(targetUserId, topicId, message, issueId) {
    this._data.push(targetUserId);
    this._data.push(topicId);
    this._data.push(message);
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
