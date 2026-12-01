var RoomUsersClassificationMessageComposer = class {
  static {
    __name(this, "RoomUsersClassificationMessageComposer");
  }
  constructor(e) {
    this._classificationData = e;
  }
  getMessageArray() {
    return [this._classificationData];
  }
  dispose() {
    this._classificationData = null;
  }
};
