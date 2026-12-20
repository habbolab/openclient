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
  constructor(wrapper) {
    this.userId = wrapper.readInteger();
    this.userName = wrapper.readString();
    this.figure = wrapper.readString();
    this.registrationAgeInMinutes = wrapper.readInteger();
    this.minutesSinceLastLogin = wrapper.readInteger();
    this.online = wrapper.readBoolean();
    this.cfhCount = wrapper.readInteger();
    this.abusiveCfhCount = wrapper.readInteger();
    this.cautionCount = wrapper.readInteger();
    this.banCount = wrapper.readInteger();
    this.tradingLockCount = wrapper.readInteger();
    this.tradingExpiryDate = wrapper.readString();
    this.lastPurchaseDate = wrapper.readString();
    this.identityId = wrapper.readInteger();
    this.identityRelatedBanCount = wrapper.readInteger();
    this.primaryEmailAddress = wrapper.readString();
    this.userClassification = wrapper.readString();
    this.lastSanctionTime = "";
    this.sanctionAgeHours = 0;
    if (wrapper.bytesAvailable) {
      this.lastSanctionTime = wrapper.readString();
      this.sanctionAgeHours = wrapper.readInteger();
    }
  }
};
