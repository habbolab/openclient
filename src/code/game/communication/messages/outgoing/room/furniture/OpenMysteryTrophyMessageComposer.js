var OpenMysteryTrophyMessageComposer = class {
  static {
    __name(this, "OpenMysteryTrophyMessageComposer");
  }
  constructor(e, t) {
    this._objectId = e;
    this._inscription = t;
  }
  getMessageArray() {
    return [this._objectId, this._inscription];
  }
  dispose() {}
};
