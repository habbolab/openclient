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
    let childByName = content.findChildByName("cancel");
    let childByName2 = content.findChildByName("ok");
    if (childByName != null) {
      childByName.procedure = this.onClose.bind(this);
    }
    if (childByName2 != null) {
      childByName2.procedure = this.onRemove.bind(this);
    }
    let names = this._selected.map((o) => o.name);
    let userNames = Util.arrayToString(names);
    this.host?.registerParameter("friendlist.removefriendconfirm.userlist", "user_names", userNames);
  }
  onRemove(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let removeFriendMessageComposer = new RemoveFriendMessageComposer();
    for (let a of this._selected) removeFriendMessageComposer.addRemovedFriend(a.id);
    this.host?.send(removeFriendMessageComposer);
    this.dispose();
  }
  get host() {
    return this.friendList;
  }
};
