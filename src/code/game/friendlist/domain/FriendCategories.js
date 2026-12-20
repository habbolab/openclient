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
    let categoryId = friend.online ? friend.categoryId : FriendCategory.CATID_OFFLINE;
    let category = this.findCategory(categoryId);
    return category != null ? (category.addFriend(friend), this._allFriends.set(friend.id, friend), category) : null;
  }
  sort(limitSorting = false) {
    for (let category of this._categories)
      if (!limitSorting || category.friends.length < FriendCategories.STOP_SORTING_FRIENDLIST) {
        category.sort();
      }
  }
  getSelectedFriends() {
    let selectedFriends = [];
    for (let category of this._categories) category.getSelectedFriends(selectedFriends);
    return selectedFriends;
  }
  getSelectedFriend() {
    let selectedFriends = this.getSelectedFriends();
    return selectedFriends.length === 1 ? selectedFriends[0] : null;
  }
  getAllFriends() {
    return this._allFriends;
  }
  getFriendCount(onlineOnly, followableOnly = false) {
    let count = 0;
    for (let category of this._categories) count += category.getFriendCount(onlineOnly, followableOnly);
    return count;
  }
  getCategories() {
    return this._categories;
  }
  addCategory(friendCategory) {
    this._categories.push(friendCategory);
  }
  findFriend(friendId) {
    return this._allFriends.get(friendId) ?? null;
  }
  findCategory(categoryId) {
    for (let category of this._categories) if (category.id === categoryId) return category;
    return null;
  }
  onFriendListUpdate(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FriendListUpdateMessageParser);
    if (parser != null) {
      this.updateCategories(parser.cats);
      for (let removedFriendId of parser.removedFriendIds) this.removeFriend(removedFriendId, true);
      for (let updatedFriend of parser.updatedFriends) {
        this._deps.messenger.setFollowingAllowed(
          updatedFriend.id,
          updatedFriend.followingAllowed && updatedFriend.online,
        );
        let wasOnline = this.isFriendOnline(updatedFriend.id);
        if (wasOnline && !updatedFriend.online) {
          this._deps.messenger.setOnlineStatus(updatedFriend.id, updatedFriend.online);
        }
        if (!wasOnline && updatedFriend.online) {
          this._deps.messenger.setOnlineStatus(updatedFriend.id, updatedFriend.online);
          this._deps.view?.setNewMessageArrived();
        }
        let removedFriend = this.removeFriend(updatedFriend.id, true);
        let friend = new Friend(updatedFriend);
        friend.selected = removedFriend == null ? false : removedFriend.selected;
        this.addFriend(friend);
        if (removedFriend != null && !removedFriend.online && friend.online) {
          this.notifyFriendOnline(friend);
        }
      }
      for (let addedFriend of parser.addedFriends) {
        let friend = new Friend(addedFriend);
        this.removeFriend(addedFriend.id, true);
        this.addFriend(friend);
      }
      this.sort(true);
      this._deps.view?.refreshList();
    }
  }
  notifyFriendOnline(friend, existingImage = null) {
    if (!this._deps.messenger.getBoolean("friend_online_indicator.enabled") || !this.shouldNotifyFriendOnline(friend))
      return;
    let avatarImage = existingImage;
    let face = null;
    if (avatarImage == null) {
      let friendOnlineImageListener = new FriendOnlineImageListener(friend, this);
      avatarImage = this._deps.avatarManager.createAvatarImage(
        friend.figure,
        AvatarScaleType.LARGE,
        null,
        friendOnlineImageListener,
      );
    }
    if (avatarImage == null || avatarImage.isPlaceholder()) {
      avatarImage?.dispose();
      return;
    }
    face = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, 2, 1);
    face = HabboFaceFocuser.cutCircleFromBitmap(face, 22);
    avatarImage.dispose();
    let localizationWithParams = this._deps.localizations.getLocalizationWithParams(
      "notifications.friend_online",
      "",
      "name",
      friend.name,
    );
    this._deps.notifications.addItemWithBitmap(
      localizationWithParams,
      NotificationType.FRIEND_ONLINE,
      face,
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
  updateCategories(receivedCategories) {
    this.flushReceivedStatus();
    let category = this.findCategory(FriendCategory.CATID_OFFLINE);
    let onlineCategory = this.findCategory(FriendCategory.CATID_ONLINE);
    if (category != null) {
      category.received = true;
    }
    if (onlineCategory != null) {
      onlineCategory.received = true;
    }
    for (let receivedCategory of receivedCategories) {
      let category = this.findCategory(receivedCategory.id);
      if (category != null) {
        category.received = true;
        if (category.name !== receivedCategory.name) {
          category.name = receivedCategory.name;
        }
      }
    }
    for (let staleCategory of this.getCategoriesNotReceived())
      if (!(staleCategory.friends.length > 0)) {
        Util.remove(this._categories, staleCategory);
        staleCategory.dispose();
      }
  }
  removeFriend(friendId, dispose) {
    if (dispose) {
      this._allFriends.delete(friendId);
    }
    let removedFriend = null;
    for (let category of this._categories) {
      removedFriend = category.removeFriend(friendId);
      if (removedFriend != null && dispose) {
        removedFriend.dispose();
      }
    }
    return removedFriend;
  }
  flushReceivedStatus() {
    for (let category of this._categories) category.received = false;
  }
  getCategoriesNotReceived() {
    return this._categories.filter((category) => !category.received);
  }
  isFriendOnline(friendId) {
    let friend = this.findFriend(friendId);
    return friend == null ? false : friend.online;
  }
  getFriends() {
    return Array.from(this._allFriends.values());
  }
  getFriendNames() {
    let names = [];
    for (let friend of this._allFriends.values()) names.push(friend.name);
    return names;
  }
  get view() {
    return this._deps.view;
  }
  get deps() {
    return this._deps;
  }
};
