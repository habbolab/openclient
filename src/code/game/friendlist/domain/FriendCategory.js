var FriendCategory = class FriendCategory {
  static {
    __name(this, "FriendCategory");
  }
  static PAGE_SIZE = 100;
  static CATID_ONLINE = 0;
  static CATID_OFFLINE = -1;
  _id;
  _name;
  _open;
  _friends = new HabboMap();
  _filteredFriends = null;
  _received = false;
  _disposed = false;
  _view = null;
  _pageIndex = 0;
  _filter = "";
  constructor(id, name) {
    this._id = id;
    this._name = name;
    this._open = this._id !== FriendCategory.CATID_OFFLINE;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._view = null;
    }
  }
  addFriend(friend) {
    this.removeFriend(friend.id);
    this._friends.add(friend.id, friend);
    if (this._filteredFriends != null && this.acceptFilter(friend)) {
      this._filteredFriends.add(friend.id, friend);
    }
  }
  sort() {
    let values = this._friends.getValues();
    values.sort((first, second) => first.name.localeCompare(second.name, void 0, { sensitivity: "accent" }));
    this._friends = new HabboMap();
    for (let friend of values) this._friends.add(friend.id, friend);
    this.updateFilteredFriends();
  }
  getSelectedFriends(selectedFriends) {
    for (let friend of this._friends.getValues())
      if (friend.selected) {
        selectedFriends.push(friend);
      }
  }
  getFriendCount(onlineOnly, followableOnly = false) {
    if (!onlineOnly && !followableOnly) return this._friends.length;
    let count = 0;
    for (let friend of this._friends.getValues())
      if ((!onlineOnly || friend.online) && (!followableOnly || friend.followingAllowed)) {
        count++;
      }
    return count;
  }
  removeFriend(friendId) {
    let friend = this._friends.remove(friendId);
    return friend == null
      ? null
      : (this._filteredFriends != null && this.acceptFilter(friend) && this._filteredFriends.remove(friendId), friend);
  }
  checkPageIndex() {
    if (this._pageIndex >= this.getPageCount()) {
      this._pageIndex = Math.max(0, this.getPageCount() - 1);
    }
  }
  getPageCount() {
    return Math.ceil(this.filteredFriends.length / FriendCategory.PAGE_SIZE);
  }
  getStartFriendIndex() {
    this.checkPageIndex();
    return this._pageIndex * FriendCategory.PAGE_SIZE;
  }
  getEndFriendIndex() {
    this.checkPageIndex();
    return Math.min((this._pageIndex + 1) * FriendCategory.PAGE_SIZE, this.filteredFriends.length);
  }
  setOpen(open) {
    this._open = open;
    if (!open) for (let friend of this._friends.getValues()) friend.selected = false;
  }
  get disposed() {
    return this._disposed;
  }
  get received() {
    return this._received;
  }
  set received(received) {
    this._received = received;
  }
  get id() {
    return this._id;
  }
  set id(id) {
    this._id = id;
  }
  get name() {
    return this._name;
  }
  set name(name) {
    this._name = name;
  }
  get friends() {
    return this._friends.getValues();
  }
  get view() {
    return this._view;
  }
  set view(view) {
    this._view = view;
  }
  get open() {
    return this._open;
  }
  get pageIndex() {
    return this._pageIndex;
  }
  set pageIndex(pageIndex) {
    this._pageIndex = pageIndex;
  }
  get filter() {
    return this._filter;
  }
  set filter(filter) {
    if (filter !== this._filter) {
      this._filter = filter;
      this.updateFilteredFriends();
    }
  }
  acceptFilter(friend) {
    return this._filter.length === 0 || friend.name.toLowerCase().indexOf(this._filter) !== -1;
  }
  updateFilteredFriends() {
    if (this._filter.length === 0) {
      this._filteredFriends = null;
      return;
    }
    this._filteredFriends = new HabboMap();
    for (let friend of this._friends.getValues())
      if (this.acceptFilter(friend)) {
        this._filteredFriends.add(friend.id, friend);
      }
  }
  get filteredFriends() {
    return this._filteredFriends == null ? this._friends.getValues() : this._filteredFriends.getValues();
  }
};
