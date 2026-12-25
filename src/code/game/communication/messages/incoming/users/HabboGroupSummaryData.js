var HabboGroupSummaryData = class {
  static {
    __name(this, "HabboGroupSummaryData");
  }
  static ROLE_NONE = 0;
  static ROLE_MEMBER = 1;
  static ROLE_ADMIN = 2;
  static ROLE_OWNER = 3;
  groupId = 0;
  name = "";
  description = "";
  badgeCode = "";
  memberCount = 0;
  userRole = 0;
  homeRoomId = 0;
  constructor(wrapper = null) {
    if (wrapper != null) {
      this.groupId = wrapper.readInteger();
      this.name = wrapper.readString();
      this.description = wrapper.readString();
      this.badgeCode = wrapper.readString();
      this.memberCount = wrapper.readInteger();
      this.userRole = wrapper.readInteger();
      this.homeRoomId = wrapper.readInteger();
    }
  }
};
