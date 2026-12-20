var FriendCategories = class FriendCategories {
  static {
    __name(this, "FriendCategories");
  }
  static STOP_SORTING_FRIENDLIST = 200;
  _deps;
  _categories = [];
  _allFriends = new globalThis.Map();
  constructor(deps) {
    this._deps = deps;
  }
  addFriend(friend) {
    let t = friend.online ? friend.categoryId : FriendCategory.CATID_OFFLINE;
    let category = this.findCategory(t);
    return category != null ? (category.addFriend(friend), this._allFriends.set(friend.id, friend), category) : null;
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
    let selectedFriends = this.getSelectedFriends();
    return selectedFriends.length === 1 ? selectedFriends[0] : null;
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
  addCategory(friendCategory) {
    this._categories.push(friendCategory);
  }
  findFriend(e) {
    return this._allFriends.get(e) ?? null;
  }
  findCategory(e) {
    for (let t of this._categories) if (t.id === e) return t;
    return null;
  }
  onFriendListUpdate(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FriendListUpdateMessageParser);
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
        let friend = new Friend(r);
        friend.selected = s == null ? false : s.selected;
        this.addFriend(friend);
        if (s != null && !s.online && friend.online) {
          this.notifyFriendOnline(friend);
        }
      }
      for (let r of t.addedFriends) {
        let friend = new Friend(r);
        this.removeFriend(r.id, true);
        this.addFriend(friend);
      }
      this.sort(true);
      this._deps.view?.refreshList();
    }
  }
  notifyFriendOnline(friend, t = null) {
    if (!this._deps.messenger.getBoolean("friend_online_indicator.enabled") || !this.shouldNotifyFriendOnline(friend))
      return;
    let r = t;
    let a = null;
    if (r == null) {
      let friendOnlineImageListener = new FriendOnlineImageListener(friend, this);
      r = this._deps.avatarManager.createAvatarImage(
        friend.figure,
        AvatarScaleType.LARGE,
        null,
        friendOnlineImageListener,
      );
    }
    if (r == null || r.isPlaceholder()) {
      r?.dispose();
      return;
    }
    a = HabboFaceFocuser.focusUserFace(r, AvatarSetType.HEAD, 2, 1);
    a = HabboFaceFocuser.cutCircleFromBitmap(a, 22);
    r.dispose();
    let localizationWithParams = this._deps.localizations.getLocalizationWithParams(
      "notifications.friend_online",
      "",
      "name",
      friend.name,
    );
    this._deps.notifications.addItemWithBitmap(
      localizationWithParams,
      NotificationType.FRIEND_ONLINE,
      a,
      `messenger/${friend.id}`,
    );
  }
  shouldNotifyFriendOnline(friend) {
    switch (this._deps.messenger.getOnlineIndicatorSetting()) {
      case OnlineIndicatorPreferenceEnum.RELATIONSHIP_STATUS:
        return friend.relationshipStatus !== RelationshipStatusEnum.NONE;
      case OnlineIndicatorPreferenceEnum.NOBODY:
        return false;
      default:
        return true;
    }
  }
  updateCategories(e) {
    this.flushReceivedStatus();
    let category = this.findCategory(FriendCategory.CATID_OFFLINE);
    let category2 = this.findCategory(FriendCategory.CATID_ONLINE);
    if (category != null) {
      category.received = true;
    }
    if (category2 != null) {
      category2.received = true;
    }
    for (let a of e) {
      let category = this.findCategory(a.id);
      if (category != null) {
        category.received = true;
        if (category.name !== a.name) {
          category.name = a.name;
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
    let friend = this.findFriend(e);
    return friend == null ? false : friend.online;
  }
  getFriends() {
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
