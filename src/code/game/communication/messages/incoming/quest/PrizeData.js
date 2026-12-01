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
  constructor(e) {
    this.communityGoalId = e.readInteger();
    this.communityGoalCode = e.readString();
    this.userRank = e.readInteger();
    this.rewardCode = e.readString();
    this.badge = e.readBoolean();
    this.localizedName = e.readString();
  }
};
