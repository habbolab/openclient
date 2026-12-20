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
    let message = [this._invitedFriends.length];
    for (let friendId of this._invitedFriends) message.push(friendId);
    message.push(this._msg);
    return message;
  }
};
