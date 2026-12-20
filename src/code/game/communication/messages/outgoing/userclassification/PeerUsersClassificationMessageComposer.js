var PeerUsersClassificationMessageComposer = class {
  static {
    __name(this, "PeerUsersClassificationMessageComposer");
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
