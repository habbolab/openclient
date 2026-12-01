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
  constructor(e) {
    this.type = e.readInteger();
    this.level = e.readInteger();
    this.badgeId = e.readInteger();
    this.badgeCode = e.readString();
    this.points = e.readInteger();
    this.levelRewardPoints = e.readInteger();
    this.levelRewardPointType = e.readInteger();
    this.realNameUserId = e.readInteger();
    this.achievementID = e.readInteger();
    this.removedBadgeCode = e.readString();
    this.category = e.readString();
    this.showDialogToUser = e.readBoolean();
    this.ownerCount = e.readInteger();
    this.badgeRarityId = e.readInteger();
  }
};
