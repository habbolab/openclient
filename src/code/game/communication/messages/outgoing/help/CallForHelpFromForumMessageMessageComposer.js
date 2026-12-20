var CallForHelpFromForumMessageMessageComposer = class {
  static {
    __name(this, "CallForHelpFromForumMessageMessageComposer");
  }
  _data = [];
  constructor(groupId, threadId, messageId, topicId, message, name, email) {
    this._data = [groupId, threadId, messageId, topicId, message, name, email];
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
