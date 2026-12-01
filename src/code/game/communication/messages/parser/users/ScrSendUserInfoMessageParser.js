var ScrSendUserInfoMessageParser = class {
  static {
    __name(this, "ScrSendUserInfoMessageParser");
  }
  static RESPONSE_TYPE_CITIZENSHIP_DISCOUNT = 4;
  static RESPONSE_TYPE_DISCOUNT_AVAILABLE = 3;
  static RESPONSE_TYPE_LOGIN = 1;
  static RESPONSE_TYPE_PURCHASE = 2;
  productName = "";
  daysToPeriodEnd = 0;
  memberPeriods = 0;
  periodsSubscribedAhead = 0;
  responseType = 0;
  hasEverBeenMember = false;
  isVIP = false;
  pastClubDays = 0;
  pastVipDays = 0;
  minutesUntilExpiration = 0;
  minutesSinceLastModified = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.productName = e.readString();
    this.daysToPeriodEnd = e.readInteger();
    this.memberPeriods = e.readInteger();
    this.periodsSubscribedAhead = e.readInteger();
    this.responseType = e.readInteger();
    this.hasEverBeenMember = e.readBoolean();
    this.isVIP = e.readBoolean();
    this.pastClubDays = e.readInteger();
    this.pastVipDays = e.readInteger();
    this.minutesUntilExpiration = e.readInteger();
    if (e.bytesAvailable) {
      this.minutesSinceLastModified = e.readInteger();
    }
    return true;
  }
};
