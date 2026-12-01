var UserListCtrl = class UserListCtrl {
  constructor(e, t) {
    this._isFriendList = t;
    this._navigator = e;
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
  refresh(e, t, r, a) {
    let s = [];
    let o = r.toLowerCase();
    for (let d of t)
      if (((r === "" || d.userName.toLowerCase().includes(o)) && s.push(d), s.length >= UserListCtrl.DISPLAY_LIMIT))
        break;
    e.autoArrangeItems = false;
    for (let d = 0; !this.refreshEntry(e, d, s[d] ?? null, a); d++);
    e.autoArrangeItems = true;
    e.invalidate();
    this._userCount = s.length;
  }
  getRowView() {
    return this._navigator?.getXmlWindow(this._isFriendList ? "ros_friend" : "ros_flat_controller");
  }
  getBgColor(e, t) {
    return t ? 4290173439 : e % 2 !== 0 ? 4294967295 : 4293519841;
  }
  onBgMouseClick(e) {
    if (this._navigator == null) return;
    let t = e.target;
    if (t != null) {
      if (this._isFriendList) {
        this._navigator.send(new AssignRightsMessageComposer(t.id));
        return;
      }
      this._navigator.send(new RemoveRightsMessageComposer([t.id]));
    }
  }
  getListEntry(e) {
    let t = this.getRowView();
    let r = t.findChildByName("bg_region");
    r?.addEventListener(WindowMouseEvent.CLICK, this.onRowBgMouseClick);
    r?.addEventListener(WindowMouseEvent.OVER, this.onBgMouseOver);
    r?.addEventListener(WindowMouseEvent.OUT, this.onBgMouseOut);
    ExtendedProfileIcon.setup(t, this.onUserInfoMouseClick);
    t.id = e;
    return t;
  }
  refreshEntry(e, t, r, a) {
    let s = e.getListItemAt(t);
    if (s == null) {
      if (r == null) return true;
      s = this.getListEntry(t);
      e.addListItem(s);
    }
    if (r != null) {
      s.color = this.getBgColor(t, r.userId === a);
      this.refreshEntryDetails(s, r);
      s.visible = true;
      s.height = 20;
    } else {
      s.height = 0;
      s.visible = false;
    }
    return false;
  }
  refreshEntryDetails(e, t) {
    e.findChildByName("user_name_txt").caption = t.userName;
    let r = e.findChildByName("bg_region");
    if (r != null) {
      r.id = t.userId;
    }
    let a = e.findChildByName("user_info_region");
    if (a != null) {
      a.id = t.userId;
    }
    ExtendedProfileIcon.setUserInfoState(false, e);
  }
  onBgMouseOver = __name((e) => {
    let t = e.target?.parent;
    if (t == null) return;
    t.color = this.getBgColor(-1, true);
    let r = t.findChildByName("arrow_icon");
    if (r != null) {
      r.visible = true;
    }
  }, "onBgMouseOver");
  onBgMouseOut = __name((e) => {
    let t = e.target?.parent;
    if (t == null) return;
    t.color = this.getBgColor(t.id, false);
    let r = t.findChildByName("arrow_icon");
    if (r != null) {
      r.visible = false;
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
