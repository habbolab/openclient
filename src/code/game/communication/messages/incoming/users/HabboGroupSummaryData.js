var HabboGroupSummaryData = class {
  static {
    __name(this, "HabboGroupSummaryData");
  }
  static _r5c80184942f586 = 0;
  static _rb17f201f5a26d3 = 1;
  static _rb2edc86f174236 = 2;
  static _r627d0828d380e7 = 3;
  groupId = 0;
  name = "";
  description = "";
  badgeCode = "";
  _r752b05f5bffb75 = 0;
  _re057951240c6b4 = 0;
  homeRoomId = 0;
  constructor(wrapper = null) {
    if (wrapper != null) {
      this.groupId = wrapper.readInteger();
      this.name = wrapper.readString();
      this.description = wrapper.readString();
      this.badgeCode = wrapper.readString();
      this._r752b05f5bffb75 = wrapper.readInteger();
      this._re057951240c6b4 = wrapper.readInteger();
      this.homeRoomId = wrapper.readInteger();
    }
  }
};
