var DailyTaskReward = class {
  static {
    __name(this, "DailyTaskReward");
  }
  productItemTypeId;
  rewardTypeId;
  extraParams;
  amount;
  constructor(wrapper) {
    this.productItemTypeId = wrapper.readShort();
    this.rewardTypeId = wrapper.readString();
    this.extraParams = wrapper.readString();
    this.amount = wrapper.readInteger();
  }
};
