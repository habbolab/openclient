var FriendOnlineImageListener = class {
  static {
    __name(this, "FriendOnlineImageListener");
  }
  _friend;
  _friendCategories;
  _disposed = false;
  constructor(e, t) {
    this._friend = e;
    this._friendCategories = t;
  }
  avatarImageReady(e) {
    if (this._friendCategories == null || this._friend == null) return;
    let t = this._friendCategories.deps.avatarManager.createAvatarImage(
      this._friend.figure,
      AvatarScaleType.LARGE,
      null,
      null,
    );
    if (t && !t.isPlaceholder()) {
      this._friendCategories.notifyFriendOnline(this._friend, t);
    } else {
      t?.dispose();
    }
  }
  dispose() {
    this._friend = null;
    this._friendCategories = null;
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
};
