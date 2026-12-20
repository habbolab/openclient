var ModMessageMessageComposer = class {
  static {
    __name(this, "ModMessageMessageComposer");
  }
  _data = [];
  constructor(userId, message, topicId, issueId) {
    this._data.push(userId);
    this._data.push(message);
    this._data.push("");
    this._data.push("");
    this._data.push(topicId);
    if (issueId !== ModBanMessageComposer.NO_ISSUE_ID) {
      this._data.push(issueId);
    }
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
