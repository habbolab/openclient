var RewardTrackRewardDisplayWrapper = class {
  constructor(e) {
    this._prize = e;
  }
  static {
    __name(this, "RewardTrackRewardDisplayWrapper");
  }
  get productTypeId() {
    return this._prize.productItemTypeId;
  }
  get itemTypeId() {
    return this._prize.rewardTypeId;
  }
  get extraData() {
    return "";
  }
  get petFigureString() {
    return this._prize.extraParams;
  }
  get botFigureString() {
    return this._prize.extraParams;
  }
  get figureSetIds() {
    return [];
  }
};
