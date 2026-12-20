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
  constructor(e = null, t = HabboGroupBrowserEntryData.ALL) {
    super(e);
    if (e != null)
      switch (t) {
        case HabboGroupBrowserEntryData._r5d98e69577a1e4:
          this._reaf86645649809 = e.readInteger();
          this._rb2032b854dff7d = e.readInteger();
          this._r1a3bb10bc46251 = e.readString();
          break;
        case HabboGroupBrowserEntryData._r3e251f92f49029:
          this._rfc224fd4cc7081 = e.readInteger();
          break;
        case HabboGroupBrowserEntryData._r5d9a6ee26c643d:
          this.creationDate = e.readString();
          break;
      }
  }
  static _rd98e549eaadd1c(e, t, r = 0, a = "") {
    let habboGroupBrowserEntryData = new HabboGroupBrowserEntryData();
    habboGroupBrowserEntryData.groupId = e.groupId;
    habboGroupBrowserEntryData.name = e.name;
    habboGroupBrowserEntryData.description = e.description;
    habboGroupBrowserEntryData.badgeCode = e.badgeCode;
    habboGroupBrowserEntryData._r752b05f5bffb75 = e._r752b05f5bffb75;
    habboGroupBrowserEntryData._re057951240c6b4 = e._re057951240c6b4;
    habboGroupBrowserEntryData.homeRoomId = e.homeRoomId;
    habboGroupBrowserEntryData._reaf86645649809 = t;
    habboGroupBrowserEntryData._rb2032b854dff7d = r;
    habboGroupBrowserEntryData._r1a3bb10bc46251 = a;
    return habboGroupBrowserEntryData;
  }
};
