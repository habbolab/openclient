var SetRelationshipStatusMessageComposer = class {
  static {
    __name(this, "SetRelationshipStatusMessageComposer");
  }
  _friendId;
  _newRelationshipStatus;
  constructor(friendId, newRelationshipStatus) {
    this._friendId = friendId;
    this._newRelationshipStatus = newRelationshipStatus;
  }
  dispose() {}
  getMessageArray() {
    return [this._friendId, this._newRelationshipStatus];
  }
};
