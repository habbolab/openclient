var ModBanMessageComposer = class ModBanMessageComposer {
  static {
    __name(this, "ModBanMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _data = [];
  constructor(targetUserId, message, topicId, sanctionTypeId, isAvatarOnly, issueId) {
    this._data.push(targetUserId);
    this._data.push(message);
    this._data.push(topicId);
    this._data.push(sanctionTypeId);
    this._data.push(isAvatarOnly);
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
