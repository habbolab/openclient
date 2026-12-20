var CallForHelpFromPhotoMessageComposer = class {
  static {
    __name(this, "CallForHelpFromPhotoMessageComposer");
  }
  _data = [];
  constructor(extraDataId, roomId, reportedUserId, topicId, roomObjectId, name, email) {
    this._data = [extraDataId, roomId, reportedUserId, topicId, roomObjectId, name, email];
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
