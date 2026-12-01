var RewardTrackPrizeData = class {
  static {
    __name(this, "RewardTrackPrizeData");
  }
  _id;
  _requiredPoints;
  _productItemTypeId;
  _rewardTypeId;
  _extraParams;
  _rewardAmount;
  _premium;
  _available;
  _claimed;
  constructor(e) {
    this._id = e.readString();
    this._requiredPoints = e.readInteger();
    this._productItemTypeId = e.readShort();
    this._rewardTypeId = e.readString();
    this._extraParams = e.readString();
    this._rewardAmount = e.readInteger();
    this._premium = e.readBoolean();
    this._available = e.readBoolean();
    this._claimed = e.readBoolean();
  }
  get id() {
    return this._id;
  }
  get requiredPoints() {
    return this._requiredPoints;
  }
  get productItemTypeId() {
    return this._productItemTypeId;
  }
  get rewardTypeId() {
    return this._rewardTypeId;
  }
  get extraParams() {
    return this._extraParams;
  }
  get rewardAmount() {
    return this._rewardAmount;
  }
  get premium() {
    return this._premium;
  }
  get available() {
    return this._available;
  }
  get claimed() {
    return this._claimed;
  }
};
