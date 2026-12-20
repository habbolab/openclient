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
  constructor(wrapper) {
    this._claimId = wrapper.readString();
    this._claimedAmount = wrapper.readInteger();
    this._claimLimit = wrapper.readInteger();
    this._status = wrapper.readShort();
  }
  get claimId() {
    return this._claimId;
  }
  get claimedAmount() {
    return this._claimedAmount;
  }
  set claimedAmount(claimedAmount) {
    this._claimedAmount = claimedAmount;
  }
  get claimLimit() {
    return this._claimLimit;
  }
  get status() {
    return this._status;
  }
};
