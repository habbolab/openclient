var CallForHelpFromSelfieMessageComposer = class {
  static {
    __name(this, "CallForHelpFromSelfieMessageComposer");
  }
  _data = [];
  constructor(extraDataId, topicId, roomId, message, reportedUserId) {
    this._data = [extraDataId, topicId, roomId, message, reportedUserId];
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
