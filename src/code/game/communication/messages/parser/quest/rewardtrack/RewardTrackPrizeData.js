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
  constructor(wrapper) {
    this._id = wrapper.readString();
    this._requiredPoints = wrapper.readInteger();
    this._productItemTypeId = wrapper.readShort();
    this._rewardTypeId = wrapper.readString();
    this._extraParams = wrapper.readString();
    this._rewardAmount = wrapper.readInteger();
    this._premium = wrapper.readBoolean();
    this._available = wrapper.readBoolean();
    this._claimed = wrapper.readBoolean();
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
