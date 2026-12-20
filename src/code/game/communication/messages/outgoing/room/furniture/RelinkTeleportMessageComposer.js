var RelinkTeleportMessageComposer = class {
  static {
    __name(this, "RelinkTeleportMessageComposer");
  }
  constructor(claimedSourceId, targetId) {
    this._claimedSourceId = claimedSourceId;
    this._targetId = targetId;
  }
  getMessageArray() {
    return [this._claimedSourceId, this._targetId];
  }
  dispose() {}
};
