var CallForHelpFromIMMessageComposer = class {
  static {
    __name(this, "CallForHelpFromIMMessageComposer");
  }
  _data = [];
  constructor(message, topicId, reportedUserId, chatEntries, name, email) {
    this._data.push(message);
    this._data.push(topicId);
    this._data.push(reportedUserId);
    this._data.push(chatEntries.length / 2);
    this._data = this._data.concat(chatEntries);
    this._data.push(name);
    this._data.push(email);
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
