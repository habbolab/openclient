var PeerUsersClassificationMessageComposer = class {
  static {
    __name(this, "PeerUsersClassificationMessageComposer");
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
