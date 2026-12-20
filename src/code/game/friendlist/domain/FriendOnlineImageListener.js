var FriendOnlineImageListener = class {
  static {
    __name(this, "FriendOnlineImageListener");
  }
  _friend;
  _friendCategories;
  _disposed = false;
  constructor(friend, friendCategories) {
    this._friend = friend;
    this._friendCategories = friendCategories;
  }
  avatarImageReady(figure) {
    if (this._friendCategories == null || this._friend == null) return;
    let avatarImage = this._friendCategories.deps.avatarManager.createAvatarImage(
      this._friend.figure,
      AvatarScaleType.LARGE,
      null,
      null,
    );
    if (avatarImage && !avatarImage.isPlaceholder()) {
      this._friendCategories.notifyFriendOnline(this._friend, avatarImage);
    } else {
      avatarImage?.dispose();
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
