var ModTradingLockMessageComposer = class ModTradingLockMessageComposer {
  static {
    __name(this, "ModTradingLockMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _data = [];
  constructor(userId, message, durationMinutes, topicId, issueId) {
    this._data.push(userId);
    this._data.push(message);
    this._data.push(durationMinutes);
    this._data.push(topicId);
    if (issueId !== ModTradingLockMessageComposer.NO_ISSUE_ID) {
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
