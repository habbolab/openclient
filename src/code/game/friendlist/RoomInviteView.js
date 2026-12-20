var RoomInviteView = class extends AlertView {
  static {
    __name(this, "RoomInviteView");
  }
  _selected;
  _inputMessage = null;
  constructor(friendList) {
    super(friendList, "room_invite_confirm");
    this._selected = friendList.categories.getSelectedFriends();
  }
  dispose() {
    this._selected = [];
    this._inputMessage = null;
    super.dispose();
  }
  setupContent(window) {
    this.host?.registerParameter("friendlist.invite.summary", "count", `${this._selected.length}`);
    this._inputMessage = window.findChildByName("message_input");
    if (this._inputMessage != null) {
      this._inputMessage.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onMessageInput);
    }
    let cancel = window.findChildByName("cancel");
    let okButton = window.findChildByName("ok");
    if (cancel != null) {
      cancel.procedure = this.onClose.bind(this);
    }
    if (okButton != null) {
      okButton.procedure = this.onInvite.bind(this);
    }
  }
  onInvite(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.sendMsg();
      this.dispose();
    }
  }
  onMessageInput = __name((...args) => {
    this.handleMessageInput(args[0]);
  }, "onMessageInput");
  handleMessageInput(event) {
    if (event.keyCode === 13) {
      this.sendMsg();
      return;
    }
    let text = this._inputMessage?.text ?? "";
    if (text.length > 120 && this._inputMessage != null) {
      this._inputMessage.text = text.substring(0, 120);
    }
  }
  sendMsg() {
    let text = this._inputMessage?.text ?? "";
    if (text === "") {
      this.host?.simpleAlert("${friendlist.invite.emptyalert.title}", "${friendlist.invite.emptyalert.text}");
      return;
    }
    let sendRoomInviteMessageComposer = new SendRoomInviteMessageComposer(text);
    for (let friend of this._selected) sendRoomInviteMessageComposer.addInvitedFriend(friend.id);
    this.host?.resetLastRoomInvitationTime();
    this.host?.send(sendRoomInviteMessageComposer);
    this.dispose();
  }
  get host() {
    return this.friendList;
  }
};
