var HabboGroupBrowserEntryData = class HabboGroupBrowserEntryData extends HabboGroupSummaryData {
  static {
    __name(this, "HabboGroupBrowserEntryData");
  }
  static ALL = 0;
  static OWNED = 1;
  static JOINED = 2;
  static INVITES = 3;
  static POPULAR = 4;
  static NEWEST = 5;
  invitationId = 0;
  inviterId = 0;
  inviterName = "";
  popularityScore = 0;
  creationDate = "";
  constructor(wrapper = null, mode = HabboGroupBrowserEntryData.ALL) {
    super(wrapper);
    if (wrapper != null)
      switch (mode) {
        case HabboGroupBrowserEntryData.INVITES:
          this.invitationId = wrapper.readInteger();
          this.inviterId = wrapper.readInteger();
          this.inviterName = wrapper.readString();
          break;
        case HabboGroupBrowserEntryData.POPULAR:
          this.popularityScore = wrapper.readInteger();
          break;
        case HabboGroupBrowserEntryData.NEWEST:
          this.creationDate = wrapper.readString();
          break;
      }
  }
  static createInvitationEntry(summary, invitationId, inviterId = 0, inviterName = "") {
    let habboGroupBrowserEntryData = new HabboGroupBrowserEntryData();
    habboGroupBrowserEntryData.groupId = summary.groupId;
    habboGroupBrowserEntryData.name = summary.name;
    habboGroupBrowserEntryData.description = summary.description;
    habboGroupBrowserEntryData.badgeCode = summary.badgeCode;
    habboGroupBrowserEntryData.memberCount = summary.memberCount;
    habboGroupBrowserEntryData.userRole = summary.userRole;
    habboGroupBrowserEntryData.homeRoomId = summary.homeRoomId;
    habboGroupBrowserEntryData.invitationId = invitationId;
    habboGroupBrowserEntryData.inviterId = inviterId;
    habboGroupBrowserEntryData.inviterName = inviterName;
    return habboGroupBrowserEntryData;
  }
};
