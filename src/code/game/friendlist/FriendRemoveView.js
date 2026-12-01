var FriendRemoveView = class extends AlertView {
  static {
    __name(this, "FriendRemoveView");
  }
  _selected;
  constructor(e) {
    super(e, "friend_remove_confirm");
    this._selected = e.categories.getSelectedFriends();
  }
  dispose() {
    this._selected = [];
    super.dispose();
  }
  setupContent(e) {
    let t = e.findChildByName("cancel");
    let r = e.findChildByName("ok");
    if (t != null) {
      t.procedure = this.onClose.bind(this);
    }
    if (r != null) {
      r.procedure = this.onRemove.bind(this);
    }
    let a = this._selected.map((o) => o.name);
    let s = Util.arrayToString(a);
    this.host?.registerParameter("friendlist.removefriendconfirm.userlist", "user_names", s);
  }
  onRemove(e, t) {
    if (e.type !== WindowMouseEvent.CLICK) return;
    let r = new RemoveFriendMessageComposer();
    for (let a of this._selected) r.addRemovedFriend(a.id);
    this.host?.send(r);
    this.dispose();
  }
  get host() {
    return this.friendList;
  }
};
