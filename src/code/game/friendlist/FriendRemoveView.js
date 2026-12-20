var FriendRemoveView = class extends AlertView {
  static {
    __name(this, "FriendRemoveView");
  }
  _selected;
  constructor(friendList) {
    super(friendList, "friend_remove_confirm");
    this._selected = friendList.categories.getSelectedFriends();
  }
  dispose() {
    this._selected = [];
    super.dispose();
  }
  setupContent(content) {
    let cancel = content.findChildByName("cancel");
    let okButton = content.findChildByName("ok");
    if (cancel != null) {
      cancel.procedure = this.onClose.bind(this);
    }
    if (okButton != null) {
      okButton.procedure = this.onRemove.bind(this);
    }
    let names = this._selected.map((friend) => friend.name);
    let userNames = Util.arrayToString(names);
    this.host?.registerParameter("friendlist.removefriendconfirm.userlist", "user_names", userNames);
  }
  onRemove(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let removeFriendMessageComposer = new RemoveFriendMessageComposer();
    for (let friend of this._selected) removeFriendMessageComposer.addRemovedFriend(friend.id);
    this.host?.send(removeFriendMessageComposer);
    this.dispose();
  }
  get host() {
    return this.friendList;
  }
};
