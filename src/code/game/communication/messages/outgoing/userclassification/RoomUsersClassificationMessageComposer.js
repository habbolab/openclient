var RoomUsersClassificationMessageComposer = class {
  static {
    __name(this, "RoomUsersClassificationMessageComposer");
  }
  constructor(classificationData) {
    this._classificationData = classificationData;
  }
  getMessageArray() {
    return [this._classificationData];
  }
  dispose() {
    this._classificationData = null;
  }
};
