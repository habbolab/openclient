var SendRoomInviteMessageComposer = class {
  static {
    __name(this, "SendRoomInviteMessageComposer");
  }
  _invitedFriends = [];
  _msg;
  constructor(e) {
    this._msg = e;
  }
  get disposed() {
    return false;
  }
  addInvitedFriend(e) {
    this._invitedFriends.push(e);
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
