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
  constructor(rewardTrackPrizeData) {
    this._id = rewardTrackPrizeData.id;
    this._requiredPoints = rewardTrackPrizeData.requiredPoints;
    this._productItemTypeId = rewardTrackPrizeData.productItemTypeId;
    this._rewardTypeId = rewardTrackPrizeData.rewardTypeId;
    this._extraParams = rewardTrackPrizeData.extraParams;
    this._rewardAmount = rewardTrackPrizeData.rewardAmount;
    this._premium = rewardTrackPrizeData.premium;
    this._available = rewardTrackPrizeData.available;
    this._claimed = rewardTrackPrizeData.claimed;
  }
  isPremiumLocked(rewardTrack) {
    return this._premium && !rewardTrack.premium;
  }
  isAvailable(rewardTrack) {
    return !this.isPremiumLocked(rewardTrack) && this.hasEnoughPoints(rewardTrack);
  }
  hasEnoughPoints(rewardTrack) {
    return rewardTrack.points >= this._requiredPoints;
  }
  isClaimable(rewardTrack) {
    return this.isAvailable(rewardTrack) && !this._claimed;
  }
  refreshAvailability(rewardTrack) {
    this._available = this.isAvailable(rewardTrack);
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
  set claimed(claimed) {
    this._claimed = claimed;
  }
};
