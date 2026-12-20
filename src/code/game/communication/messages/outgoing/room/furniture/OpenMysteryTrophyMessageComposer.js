var OpenMysteryTrophyMessageComposer = class {
  static {
    __name(this, "OpenMysteryTrophyMessageComposer");
  }
  constructor(objectId, inscription) {
    this._objectId = objectId;
    this._inscription = inscription;
  }
  getMessageArray() {
    return [this._objectId, this._inscription];
  }
  dispose() {}
};
