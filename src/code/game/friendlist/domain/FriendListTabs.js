var FriendListTabs = class {
  static {
    __name(this, "FriendListTabs");
  }
  _deps;
  _tabs = [];
  _lastSelectedTab = null;
  _tabContentHeight = 200;
  _savedTabContentHeight = 200;
  _windowWidth = 230;
  constructor(deps) {
    this._deps = deps;
    this._tabs.push(
      new FriendListTab(
        this._deps.getFriendList(),
        FriendListTabId.TABID_FRIENDS,
        new FriendsView(),
        "${friendlist.friends}",
        "friends_footer",
        "hdr_friends",
      ),
    );
    this._tabs.push(
      new FriendListTab(
        this._deps.getFriendList(),
        FriendListTabId.TABID_FRIEND_REQUESTS,
        new FriendRequestsView(),
        "${friendlist.tab.friendrequests}",
        "friend_requests_footer",
        "hdr_friend_requests",
      ),
    );
    this._tabs.push(
      new FriendListTab(
        this._deps.getFriendList(),
        FriendListTabId.TABID_SEARCH,
        new SearchView(),
        "${generic.search}",
        "search_footer",
        "hdr_search",
      ),
    );
    this.toggleSelected(null);
  }
  getTabs() {
    return this._tabs;
  }
  findTab(tabId) {
    for (let tab of this._tabs) if (tab.id === tabId) return tab;
    return null;
  }
  clearSelections() {
    for (let tab of this._tabs) tab.setSelected(false);
  }
  findSelectedTab() {
    for (let tab of this._tabs) if (tab.selected) return tab;
    return null;
  }
  toggleSelected(friendListTab) {
    let selectedTab = this.findSelectedTab();
    if (selectedTab == null) {
      this._tabContentHeight = this._savedTabContentHeight;
      this.setSelected(this.determineDisplayedTab(friendListTab), true);
    } else {
      if (selectedTab === friendListTab || friendListTab == null) {
        this._savedTabContentHeight = this._tabContentHeight;
        this._tabContentHeight = 0;
        this.clearSelections();
      } else {
        this.setSelected(this.determineDisplayedTab(friendListTab), true);
      }
    }
  }
  setSelected(lastSelectedTab, selected) {
    this.clearSelections();
    lastSelectedTab.setSelected(selected);
    if (selected) {
      this._lastSelectedTab = lastSelectedTab;
    }
  }
  determineDisplayedTab(friendListTab) {
    return friendListTab ?? (this._lastSelectedTab != null ? this._lastSelectedTab : this._tabs[0]);
  }
  get tabContentHeight() {
    return this._tabContentHeight;
  }
  set tabContentHeight(tabContentHeight) {
    this._tabContentHeight = tabContentHeight;
  }
  get windowWidth() {
    return this._windowWidth;
  }
  set windowWidth(windowWidth) {
    this._windowWidth = windowWidth;
  }
  get tabContentWidth() {
    return this._windowWidth - 2;
  }
};
