var HasClaimedProductResponseParser = class {
  static {
    __name(this, "HasClaimedProductResponseParser");
  }
  _claimId = null;
  _hasClaimed = false;
  get claimId() {
    return this._claimId;
  }
  get hasClaimed() {
    return this._hasClaimed;
  }
  flush() {
    this._claimId = null;
    this._hasClaimed = false;
    return true;
  }
  parse(e) {
    this._claimId = e.readString();
    this._hasClaimed = e.readBoolean();
    return true;
  }
};
