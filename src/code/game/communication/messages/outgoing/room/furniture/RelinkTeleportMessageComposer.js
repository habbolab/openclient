var RelinkTeleportMessageComposer = class {
  static {
    __name(this, "RelinkTeleportMessageComposer");
  }
  constructor(e, t) {
    this._claimedSourceId = e;
    this._targetId = t;
  }
  getMessageArray() {
    return [this._claimedSourceId, this._targetId];
  }
  dispose() {}
};
