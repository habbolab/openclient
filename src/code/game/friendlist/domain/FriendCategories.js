var FriendCategories = class FriendCategories {
  static {
    __name(this, "FriendCategories");
  }
  static STOP_SORTING_FRIENDLIST = 200;
  _deps;
  _categories = [];
  _allFriends = new globalThis.Map();
  constructor(e) {
    this._deps = e;
  }
  addFriend(e) {
    let t = e.online ? e.categoryId : FriendCategory.CATID_OFFLINE;
    let r = this.findCategory(t);
    return r != null ? (r.addFriend(e), this._allFriends.set(e.id, e), r) : null;
  }
  sort(e = false) {
    for (let t of this._categories)
      if (!e || t.friends.length < FriendCategories.STOP_SORTING_FRIENDLIST) {
        t.sort();
      }
  }
  getSelectedFriends() {
    let e = [];
    for (let t of this._categories) t.getSelectedFriends(e);
    return e;
  }
  getSelectedFriend() {
    let e = this.getSelectedFriends();
    return e.length === 1 ? e[0] : null;
  }
  getAllFriends() {
    return this._allFriends;
  }
  getFriendCount(e, t = false) {
    let r = 0;
    for (let a of this._categories) r += a.getFriendCount(e, t);
    return r;
  }
  getCategories() {
    return this._categories;
  }
  addCategory(e) {
    this._categories.push(e);
  }
  findFriend(e) {
    return this._allFriends.get(e) ?? null;
  }
  findCategory(e) {
    for (let t of this._categories) if (t.id === e) return t;
    return null;
  }
  onFriendListUpdate(e) {
    let t = ClassUtils.getParserAs(e, FriendListUpdateMessageParser);
    if (t != null) {
      this.updateCategories(t.cats);
      for (let r of t.removedFriendIds) this.removeFriend(r, true);
      for (let r of t.updatedFriends) {
        this._deps.messenger.setFollowingAllowed(r.id, r.followingAllowed && r.online);
        let a = this.isFriendOnline(r.id);
        if (a && !r.online) {
          this._deps.messenger.setOnlineStatus(r.id, r.online);
        }
        if (!a && r.online) {
          this._deps.messenger.setOnlineStatus(r.id, r.online);
          this._deps.view?.setNewMessageArrived();
        }
        let s = this.removeFriend(r.id, true);
        let o = new Friend(r);
        o.selected = s == null ? false : s.selected;
        this.addFriend(o);
        if (s != null && !s.online && o.online) {
          this.notifyFriendOnline(o);
        }
      }
      for (let r of t.addedFriends) {
        let a = new Friend(r);
        this.removeFriend(r.id, true);
        this.addFriend(a);
      }
      this.sort(true);
      this._deps.view?.refreshList();
    }
  }
  notifyFriendOnline(e, t = null) {
    if (!this._deps.messenger.getBoolean("friend_online_indicator.enabled") || !this.shouldNotifyFriendOnline(e))
      return;
    let r = t;
    let a = null;
    if (r == null) {
      let o = new FriendOnlineImageListener(e, this);
      r = this._deps.avatarManager.createAvatarImage(e.figure, AvatarScaleType.LARGE, null, o);
    }
    if (r == null || r.isPlaceholder()) {
      r?.dispose();
      return;
    }
    a = HabboFaceFocuser.focusUserFace(r, AvatarSetType.HEAD, 2, 1);
    a = HabboFaceFocuser.cutCircleFromBitmap(a, 22);
    r.dispose();
    let s = this._deps.localizations.getLocalizationWithParams("notifications.friend_online", "", "name", e.name);
    this._deps.notifications.addItemWithBitmap(s, NotificationType.FRIEND_ONLINE, a, `messenger/${e.id}`);
  }
  shouldNotifyFriendOnline(e) {
    switch (this._deps.messenger.getOnlineIndicatorSetting()) {
      case OnlineIndicatorPreferenceEnum.RELATIONSHIP_STATUS:
        return e.relationshipStatus !== RelationshipStatusEnum.NONE;
      case OnlineIndicatorPreferenceEnum.NOBODY:
        return false;
      default:
        return true;
    }
  }
  updateCategories(e) {
    this.flushReceivedStatus();
    let t = this.findCategory(FriendCategory.CATID_OFFLINE);
    let r = this.findCategory(FriendCategory.CATID_ONLINE);
    if (t != null) {
      t.received = true;
    }
    if (r != null) {
      r.received = true;
    }
    for (let a of e) {
      let s = this.findCategory(a.id);
      if (s != null) {
        s.received = true;
        if (s.name !== a.name) {
          s.name = a.name;
        }
      }
    }
    for (let a of this.getCategoriesNotReceived())
      if (!(a.friends.length > 0)) {
        Util.remove(this._categories, a);
        a.dispose();
      }
  }
  removeFriend(e, t) {
    if (t) {
      this._allFriends.delete(e);
    }
    let r = null;
    for (let a of this._categories) {
      r = a.removeFriend(e);
      if (r != null && t) {
        r.dispose();
      }
    }
    return r;
  }
  flushReceivedStatus() {
    for (let e of this._categories) e.received = false;
  }
  getCategoriesNotReceived() {
    return this._categories.filter((e) => !e.received);
  }
  isFriendOnline(e) {
    let t = this.findFriend(e);
    return t == null ? false : t.online;
  }
  _r4ea764caae4b99() {
    return Array.from(this._allFriends.values());
  }
  getFriendNames() {
    let e = [];
    for (let t of this._allFriends.values()) e.push(t.name);
    return e;
  }
  get view() {
    return this._deps.view;
  }
  get deps() {
    return this._deps;
  }
};
