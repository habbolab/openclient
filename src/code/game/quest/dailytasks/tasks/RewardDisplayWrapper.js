var RewardDisplayWrapper = class {
  constructor(e) {
    this._wrappedReward = e;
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
