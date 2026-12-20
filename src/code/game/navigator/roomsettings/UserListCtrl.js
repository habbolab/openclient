var UserListCtrl = class UserListCtrl {
  constructor(navigator, isFriendList) {
    this._isFriendList = isFriendList;
    this._navigator = navigator;
  }
  static {
    __name(this, "UserListCtrl");
  }
  static DISPLAY_LIMIT = 200;
  _navigator;
  _userCount = 0;
  get disposed() {
    return this._navigator == null;
  }
  get userCount() {
    return this._userCount;
  }
  dispose() {
    this._navigator = null;
  }
  refresh(itemListWindow, t, r, a) {
    let s = [];
    let o = r.toLowerCase();
    for (let d of t)
      if (((r === "" || d.userName.toLowerCase().includes(o)) && s.push(d), s.length >= UserListCtrl.DISPLAY_LIMIT))
        break;
    itemListWindow.autoArrangeItems = false;
    for (let d = 0; !this.refreshEntry(itemListWindow, d, s[d] ?? null, a); d++);
    itemListWindow.autoArrangeItems = true;
    itemListWindow.invalidate();
    this._userCount = s.length;
  }
  getRowView() {
    return this._navigator?.getXmlWindow(this._isFriendList ? "ros_friend" : "ros_flat_controller");
  }
  getBgColor(e, t) {
    return t ? 4290173439 : e % 2 !== 0 ? 4294967295 : 4293519841;
  }
  onBgMouseClick(windowEvent) {
    if (this._navigator == null) return;
    let target = windowEvent.target;
    if (target != null) {
      if (this._isFriendList) {
        this._navigator.send(new AssignRightsMessageComposer(target.id));
        return;
      }
      this._navigator.send(new RemoveRightsMessageComposer([target.id]));
    }
  }
  getListEntry(e) {
    let rowView = this.getRowView();
    let childByName = rowView.findChildByName("bg_region");
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.onRowBgMouseClick);
    childByName?.addEventListener(WindowMouseEvent.OVER, this.onBgMouseOver);
    childByName?.addEventListener(WindowMouseEvent.OUT, this.onBgMouseOut);
    ExtendedProfileIcon.setup(rowView, this.onUserInfoMouseClick);
    rowView.id = e;
    return rowView;
  }
  refreshEntry(itemListWindow, t, bannedUserData, a) {
    let s = itemListWindow.getListItemAt(t);
    if (s == null) {
      if (bannedUserData == null) return true;
      s = this.getListEntry(t);
      itemListWindow.addListItem(s);
    }
    if (bannedUserData != null) {
      s.color = this.getBgColor(t, bannedUserData.userId === a);
      this.refreshEntryDetails(s, bannedUserData);
      s.visible = true;
      s.height = 20;
    } else {
      s.height = 0;
      s.visible = false;
    }
    return false;
  }
  refreshEntryDetails(e, bannedUserData) {
    e.findChildByName("user_name_txt").caption = bannedUserData.userName;
    let childByName = e.findChildByName("bg_region");
    if (childByName != null) {
      childByName.id = bannedUserData.userId;
    }
    let childByName2 = e.findChildByName("user_info_region");
    if (childByName2 != null) {
      childByName2.id = bannedUserData.userId;
    }
    ExtendedProfileIcon.setUserInfoState(false, e);
  }
  onBgMouseOver = __name((e) => {
    let parent = e.target?.parent;
    if (parent == null) return;
    parent.color = this.getBgColor(-1, true);
    let childByName = parent.findChildByName("arrow_icon");
    if (childByName != null) {
      childByName.visible = true;
    }
  }, "onBgMouseOver");
  onBgMouseOut = __name((e) => {
    let parent = e.target?.parent;
    if (parent == null) return;
    parent.color = this.getBgColor(parent.id, false);
    let childByName = parent.findChildByName("arrow_icon");
    if (childByName != null) {
      childByName.visible = false;
    }
  }, "onBgMouseOut");
  onUserInfoMouseClick = __name((e) => {
    let t = e.target?.id ?? 0;
    if (!(this._navigator == null || t <= 0)) {
      this._navigator.trackGoogle("extendedProfile", "navigator_roomSettingsUsersList");
      this._navigator.send(new GetExtendedProfileMessageComposer(t));
    }
  }, "onUserInfoMouseClick");
  onRowBgMouseClick = __name((e) => {
    this.onBgMouseClick(e);
  }, "onRowBgMouseClick");
};
