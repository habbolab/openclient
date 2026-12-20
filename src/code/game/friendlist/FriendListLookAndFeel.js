var FriendListLookAndFeel = class {
  static {
    __name(this, "FriendListLookAndFeel");
  }
  getSelectedEntryBgColor() {
    return 4290306812;
  }
  getFriendTextColor(selected) {
    return 4278190080;
  }
  getTabFooterTextColor(selected) {
    return selected ? 4293848814 : 4289900703;
  }
  getRowShadingColor(tabId, odd) {
    return tabId === FriendListTabId.TABID_FRIENDS || tabId === FriendListTabId.TABID_FRIEND_REQUESTS
      ? odd
        ? 4294967295
        : 4293848814
      : odd
        ? 4290164406
        : 4288651167;
  }
  getTabTextColor(newMessageArrived, tabId) {
    return newMessageArrived
      ? 4294967295
      : tabId === FriendListTabId.TABID_FRIENDS
        ? 4278190080
        : tabId === FriendListTabId.TABID_FRIEND_REQUESTS
          ? 4294375158
          : 4293914607;
  }
  getTabBgColor(tabId) {
    return tabId === FriendListTabId.TABID_FRIENDS || tabId === FriendListTabId.TABID_FRIEND_REQUESTS
      ? 4294967295
      : 4290164406;
  }
};
