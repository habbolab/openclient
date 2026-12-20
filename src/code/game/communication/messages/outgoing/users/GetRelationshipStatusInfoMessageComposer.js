var GetRelationshipStatusInfoMessageComposer = class {
  static {
    __name(this, "GetRelationshipStatusInfoMessageComposer");
  }
  _data = [];
  constructor(userId) {
    this._data.push(userId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
