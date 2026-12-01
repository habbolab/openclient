var CollectibleItemClaim = class {
  static {
    __name(this, "CollectibleItemClaim");
  }
  static STATUS_CLAIMABLE = 0;
  static CLAIM_STATUS_CLAIMED = 1;
  _claimId;
  _claimedAmount;
  _claimLimit;
  _status;
  constructor(e) {
    this._claimId = e.readString();
    this._claimedAmount = e.readInteger();
    this._claimLimit = e.readInteger();
    this._status = e.readShort();
  }
  get claimId() {
    return this._claimId;
  }
  get claimedAmount() {
    return this._claimedAmount;
  }
  set claimedAmount(e) {
    this._claimedAmount = e;
  }
  get claimLimit() {
    return this._claimLimit;
  }
  get status() {
    return this._status;
  }
};
