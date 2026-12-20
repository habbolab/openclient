var BannedUsersFromRoomParser = class {
  static {
    __name(this, "BannedUsersFromRoomParser");
  }
  _roomId = 0;
  _bannedUsers = [];
  flush() {
    this._bannedUsers = [];
    return true;
  }
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._bannedUsers.push(new BannedUserData(wrapper));
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get bannedUsers() {
    return this._bannedUsers;
  }
};
