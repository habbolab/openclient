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
  constructor(e) {
    this._deps = e;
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
  findTab(e) {
    for (let t of this._tabs) if (t.id === e) return t;
    return null;
  }
  clearSelections() {
    for (let e of this._tabs) e.setSelected(false);
  }
  findSelectedTab() {
    for (let e of this._tabs) if (e.selected) return e;
    return null;
  }
  toggleSelected(e) {
    let t = this.findSelectedTab();
    if (t == null) {
      this._tabContentHeight = this._savedTabContentHeight;
      this.setSelected(this.determineDisplayedTab(e), true);
    } else {
      if (t === e || e == null) {
        this._savedTabContentHeight = this._tabContentHeight;
        this._tabContentHeight = 0;
        this.clearSelections();
      } else {
        this.setSelected(this.determineDisplayedTab(e), true);
      }
    }
  }
  setSelected(e, t) {
    this.clearSelections();
    e.setSelected(t);
    if (t) {
      this._lastSelectedTab = e;
    }
  }
  determineDisplayedTab(e) {
    return e ?? (this._lastSelectedTab != null ? this._lastSelectedTab : this._tabs[0]);
  }
  get tabContentHeight() {
    return this._tabContentHeight;
  }
  set tabContentHeight(e) {
    this._tabContentHeight = e;
  }
  get windowWidth() {
    return this._windowWidth;
  }
  set windowWidth(e) {
    this._windowWidth = e;
  }
  get tabContentWidth() {
    return this._windowWidth - 2;
  }
};
