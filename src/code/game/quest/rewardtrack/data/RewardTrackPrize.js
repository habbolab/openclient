var RewardTrackPrize = class {
  static {
    __name(this, "RewardTrackPrize");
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
    this._id = e.id;
    this._requiredPoints = e.requiredPoints;
    this._productItemTypeId = e.productItemTypeId;
    this._rewardTypeId = e.rewardTypeId;
    this._extraParams = e.extraParams;
    this._rewardAmount = e.rewardAmount;
    this._premium = e.premium;
    this._available = e.available;
    this._claimed = e.claimed;
  }
  isPremiumLocked(e) {
    return this._premium && !e.premium;
  }
  isAvailable(e) {
    return !this.isPremiumLocked(e) && this.hasEnoughPoints(e);
  }
  hasEnoughPoints(e) {
    return e.points >= this._requiredPoints;
  }
  isClaimable(e) {
    return this.isAvailable(e) && !this._claimed;
  }
  refreshAvailability(e) {
    this._available = this.isAvailable(e);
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
  set claimed(e) {
    this._claimed = e;
  }
};
