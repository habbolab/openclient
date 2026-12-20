var PrizeData = class {
  static {
    __name(this, "PrizeData");
  }
  communityGoalId;
  communityGoalCode;
  userRank;
  rewardCode;
  badge;
  localizedName;
  constructor(wrapper) {
    this.communityGoalId = wrapper.readInteger();
    this.communityGoalCode = wrapper.readString();
    this.userRank = wrapper.readInteger();
    this.rewardCode = wrapper.readString();
    this.badge = wrapper.readBoolean();
    this.localizedName = wrapper.readString();
  }
};
