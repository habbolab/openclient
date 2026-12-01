var ModeratorUserInfoData = class {
  static {
    __name(this, "ModeratorUserInfoData");
  }
  userId;
  userName;
  figure;
  registrationAgeInMinutes;
  minutesSinceLastLogin;
  online;
  cfhCount;
  abusiveCfhCount;
  cautionCount;
  banCount;
  tradingLockCount;
  tradingExpiryDate;
  lastPurchaseDate;
  identityId;
  identityRelatedBanCount;
  primaryEmailAddress;
  userClassification;
  lastSanctionTime;
  sanctionAgeHours;
  constructor(e) {
    this.userId = e.readInteger();
    this.userName = e.readString();
    this.figure = e.readString();
    this.registrationAgeInMinutes = e.readInteger();
    this.minutesSinceLastLogin = e.readInteger();
    this.online = e.readBoolean();
    this.cfhCount = e.readInteger();
    this.abusiveCfhCount = e.readInteger();
    this.cautionCount = e.readInteger();
    this.banCount = e.readInteger();
    this.tradingLockCount = e.readInteger();
    this.tradingExpiryDate = e.readString();
    this.lastPurchaseDate = e.readString();
    this.identityId = e.readInteger();
    this.identityRelatedBanCount = e.readInteger();
    this.primaryEmailAddress = e.readString();
    this.userClassification = e.readString();
    this.lastSanctionTime = "";
    this.sanctionAgeHours = 0;
    if (e.bytesAvailable) {
      this.lastSanctionTime = e.readString();
      this.sanctionAgeHours = e.readInteger();
    }
  }
};
