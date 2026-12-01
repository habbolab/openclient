var SetRelationshipStatusMessageComposer = class {
  static {
    __name(this, "SetRelationshipStatusMessageComposer");
  }
  _friendId;
  _newRelationshipStatus;
  constructor(e, t) {
    this._friendId = e;
    this._newRelationshipStatus = t;
  }
  dispose() {}
  getMessageArray() {
    return [this._friendId, this._newRelationshipStatus];
  }
};
