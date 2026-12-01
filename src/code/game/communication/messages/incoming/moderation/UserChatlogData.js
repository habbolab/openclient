var UserChatlogData = class {
  static {
    __name(this, "UserChatlogData");
  }
  userId;
  userName;
  rooms = [];
  constructor(e) {
    this.userId = e.readInteger();
    this.userName = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.rooms.push(new ChatRecordData(e));
  }
};
