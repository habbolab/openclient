var ModMuteMessageComposer = class ModMuteMessageComposer {
  static {
    __name(this, "ModMuteMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _data = [];
  constructor(userId, message, topicId, issueId) {
    this._data.push(userId);
    this._data.push(message);
    this._data.push(topicId);
    if (issueId !== ModMuteMessageComposer.NO_ISSUE_ID) {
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
