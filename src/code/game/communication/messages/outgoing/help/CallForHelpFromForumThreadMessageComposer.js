var CallForHelpFromForumThreadMessageComposer = class {
  static {
    __name(this, "CallForHelpFromForumThreadMessageComposer");
  }
  _data = [];
  constructor(groupId, threadId, topicId, message, name, email) {
    this._data = [groupId, threadId, topicId, message, name, email];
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
