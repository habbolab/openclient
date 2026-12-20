var RewardDisplayWrapper = class {
  constructor(wrappedReward) {
    this._wrappedReward = wrappedReward;
  }
  static {
    __name(this, "RewardDisplayWrapper");
  }
  get productTypeId() {
    return this._wrappedReward.productItemTypeId;
  }
  get itemTypeId() {
    return this._wrappedReward.rewardTypeId;
  }
  get extraData() {
    return "";
  }
  get petFigureString() {
    return this._wrappedReward.extraParams;
  }
  get botFigureString() {
    return this._wrappedReward.extraParams;
  }
  get figureSetIds() {
    return [];
  }
};
