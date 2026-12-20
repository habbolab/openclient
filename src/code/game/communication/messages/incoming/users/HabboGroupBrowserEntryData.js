var HabboGroupBrowserEntryData = class HabboGroupBrowserEntryData extends HabboGroupSummaryData {
  static {
    __name(this, "HabboGroupBrowserEntryData");
  }
  static ALL = 0;
  static OWNED = 1;
  static _r8d3fc4a4212b5a = 2;
  static _r5d98e69577a1e4 = 3;
  static _r3e251f92f49029 = 4;
  static _r5d9a6ee26c643d = 5;
  _reaf86645649809 = 0;
  _rb2032b854dff7d = 0;
  _r1a3bb10bc46251 = "";
  _rfc224fd4cc7081 = 0;
  creationDate = "";
  constructor(wrapper = null, mode = HabboGroupBrowserEntryData.ALL) {
    super(wrapper);
    if (wrapper != null)
      switch (mode) {
        case HabboGroupBrowserEntryData._r5d98e69577a1e4:
          this._reaf86645649809 = wrapper.readInteger();
          this._rb2032b854dff7d = wrapper.readInteger();
          this._r1a3bb10bc46251 = wrapper.readString();
          break;
        case HabboGroupBrowserEntryData._r3e251f92f49029:
          this._rfc224fd4cc7081 = wrapper.readInteger();
          break;
        case HabboGroupBrowserEntryData._r5d9a6ee26c643d:
          this.creationDate = wrapper.readString();
          break;
      }
  }
  static _rd98e549eaadd1c(summary, invitationId, inviterId = 0, inviterName = "") {
    let habboGroupBrowserEntryData = new HabboGroupBrowserEntryData();
    habboGroupBrowserEntryData.groupId = summary.groupId;
    habboGroupBrowserEntryData.name = summary.name;
    habboGroupBrowserEntryData.description = summary.description;
    habboGroupBrowserEntryData.badgeCode = summary.badgeCode;
    habboGroupBrowserEntryData._r752b05f5bffb75 = summary._r752b05f5bffb75;
    habboGroupBrowserEntryData._re057951240c6b4 = summary._re057951240c6b4;
    habboGroupBrowserEntryData.homeRoomId = summary.homeRoomId;
    habboGroupBrowserEntryData._reaf86645649809 = invitationId;
    habboGroupBrowserEntryData._rb2032b854dff7d = inviterId;
    habboGroupBrowserEntryData._r1a3bb10bc46251 = inviterName;
    return habboGroupBrowserEntryData;
  }
};
