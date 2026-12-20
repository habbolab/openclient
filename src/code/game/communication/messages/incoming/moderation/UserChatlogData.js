var UserChatlogData = class {
  static {
    __name(this, "UserChatlogData");
  }
  userId;
  userName;
  rooms = [];
  constructor(wrapper) {
    this.userId = wrapper.readInteger();
    this.userName = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.rooms.push(new ChatRecordData(wrapper));
  }
};
