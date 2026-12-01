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
  parse(e) {
    this._roomId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._bannedUsers.push(new BannedUserData(e));
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get bannedUsers() {
    return this._bannedUsers;
  }
};
