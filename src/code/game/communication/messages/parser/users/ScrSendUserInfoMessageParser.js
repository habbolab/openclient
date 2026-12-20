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
  parse(wrapper) {
    this.productName = wrapper.readString();
    this.daysToPeriodEnd = wrapper.readInteger();
    this.memberPeriods = wrapper.readInteger();
    this.periodsSubscribedAhead = wrapper.readInteger();
    this.responseType = wrapper.readInteger();
    this.hasEverBeenMember = wrapper.readBoolean();
    this.isVIP = wrapper.readBoolean();
    this.pastClubDays = wrapper.readInteger();
    this.pastVipDays = wrapper.readInteger();
    this.minutesUntilExpiration = wrapper.readInteger();
    if (wrapper.bytesAvailable) {
      this.minutesSinceLastModified = wrapper.readInteger();
    }
    return true;
  }
};
