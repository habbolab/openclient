var AchievementLevelUpData = class {
  static {
    __name(this, "AchievementLevelUpData");
  }
  type;
  level;
  badgeId;
  badgeCode;
  points;
  levelRewardPoints;
  levelRewardPointType;
  realNameUserId;
  achievementID;
  removedBadgeCode;
  category;
  showDialogToUser;
  ownerCount;
  badgeRarityId;
  constructor(wrapper) {
    this.type = wrapper.readInteger();
    this.level = wrapper.readInteger();
    this.badgeId = wrapper.readInteger();
    this.badgeCode = wrapper.readString();
    this.points = wrapper.readInteger();
    this.levelRewardPoints = wrapper.readInteger();
    this.levelRewardPointType = wrapper.readInteger();
    this.realNameUserId = wrapper.readInteger();
    this.achievementID = wrapper.readInteger();
    this.removedBadgeCode = wrapper.readString();
    this.category = wrapper.readString();
    this.showDialogToUser = wrapper.readBoolean();
    this.ownerCount = wrapper.readInteger();
    this.badgeRarityId = wrapper.readInteger();
  }
};
