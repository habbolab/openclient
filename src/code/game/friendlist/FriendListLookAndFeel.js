var FriendListLookAndFeel = class {
  static {
    __name(this, "FriendListLookAndFeel");
  }
  getSelectedEntryBgColor() {
    return 4290306812;
  }
  getFriendTextColor(e) {
    return 4278190080;
  }
  getTabFooterTextColor(e) {
    return e ? 4293848814 : 4289900703;
  }
  getRowShadingColor(e, t) {
    return e === FriendListTabId.TABID_FRIENDS || e === FriendListTabId.TABID_FRIEND_REQUESTS
      ? t
        ? 4294967295
        : 4293848814
      : t
        ? 4290164406
        : 4288651167;
  }
  getTabTextColor(e, t) {
    return e
      ? 4294967295
      : t === FriendListTabId.TABID_FRIENDS
        ? 4278190080
        : t === FriendListTabId.TABID_FRIEND_REQUESTS
          ? 4294375158
          : 4293914607;
  }
  getTabBgColor(e) {
    return e === FriendListTabId.TABID_FRIENDS || e === FriendListTabId.TABID_FRIEND_REQUESTS ? 4294967295 : 4290164406;
  }
};
