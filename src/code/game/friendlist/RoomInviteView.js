var RoomInviteView = class extends AlertView {
  static {
    __name(this, "RoomInviteView");
  }
  _selected;
  _inputMessage = null;
  constructor(e) {
    super(e, "room_invite_confirm");
    this._selected = e.categories.getSelectedFriends();
  }
  dispose() {
    this._selected = [];
    this._inputMessage = null;
    super.dispose();
  }
  setupContent(e) {
    this.host?.registerParameter("friendlist.invite.summary", "count", `${this._selected.length}`);
    this._inputMessage = e.findChildByName("message_input");
    if (this._inputMessage != null) {
      this._inputMessage.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onMessageInput);
    }
    let t = e.findChildByName("cancel");
    let r = e.findChildByName("ok");
    if (t != null) {
      t.procedure = this.onClose.bind(this);
    }
    if (r != null) {
      r.procedure = this.onInvite.bind(this);
    }
  }
  onInvite(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.sendMsg();
      this.dispose();
    }
  }
  onMessageInput = __name((...e) => {
    this.handleMessageInput(e[0]);
  }, "onMessageInput");
  handleMessageInput(e) {
    if (e.keyCode === 13) {
      this.sendMsg();
      return;
    }
    let t = this._inputMessage?.text ?? "";
    if (t.length > 120 && this._inputMessage != null) {
      this._inputMessage.text = t.substring(0, 120);
    }
  }
  sendMsg() {
    let e = this._inputMessage?.text ?? "";
    if (e === "") {
      this.host?.simpleAlert("${friendlist.invite.emptyalert.title}", "${friendlist.invite.emptyalert.text}");
      return;
    }
    let t = new SendRoomInviteMessageComposer(e);
    for (let r of this._selected) t.addInvitedFriend(r.id);
    this.host?.resetLastRoomInvitationTime();
    this.host?.send(t);
    this.dispose();
  }
  get host() {
    return this.friendList;
  }
};
