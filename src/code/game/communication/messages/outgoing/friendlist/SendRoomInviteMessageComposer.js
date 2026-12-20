var SendRoomInviteMessageComposer = class {
  static {
    __name(this, "SendRoomInviteMessageComposer");
  }
  _invitedFriends = [];
  _msg;
  constructor(msg) {
    this._msg = msg;
  }
  get disposed() {
    return false;
  }
  addInvitedFriend(invitedFriend) {
    this._invitedFriends.push(invitedFriend);
  }
  dispose() {
    this._invitedFriends = [];
  }
  getMessageArray() {
    let e = [this._invitedFriends.length];
    for (let t of this._invitedFriends) e.push(t);
    e.push(this._msg);
    return e;
  }
};
