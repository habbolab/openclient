var DailyTaskReward = class {
  static {
    __name(this, "DailyTaskReward");
  }
  productItemTypeId;
  rewardTypeId;
  extraParams;
  amount;
  constructor(e) {
    this.productItemTypeId = e.readShort();
    this.rewardTypeId = e.readString();
    this.extraParams = e.readString();
    this.amount = e.readInteger();
  }
};
