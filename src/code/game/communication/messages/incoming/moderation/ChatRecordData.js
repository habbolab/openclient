var ChatRecordData = class {
  static {
    __name(this, "ChatRecordData");
  }
  static TYPE_DISCUSSION_MESSAGE = 4;
  static TYPE_DISCUSSION_THREAD = 3;
  static TYPE_IM_SESSION = 2;
  static TYPE_PHOTO_REPORT = 6;
  static TYPE_ROOM_CHAT = 1;
  static TYPE_SELFIE = 5;
  static TYPE_SIMPLE = 0;
  _recordType;
  _context = new Map();
  _chatlog = [];
  constructor(wrapper) {
    this._recordType = wrapper.readByte();
    let t = wrapper.readShort();
    for (let i = 0; i < t; i++) {
      let s = wrapper.readString();
      let o = wrapper.readByte();
      switch (o) {
        case 0:
          this._context.set(s, wrapper.readBoolean());
          break;
        case 1:
          this._context.set(s, wrapper.readInteger());
          break;
        case 2:
          this._context.set(s, wrapper.readString());
          break;
        default:
          throw new Error(`Unknown data type ${o}`);
      }
    }
    let r = wrapper.readShort();
    for (let i = 0; i < r; i++) this._chatlog.push(new ChatlineData(wrapper));
  }
  get recordType() {
    return this._recordType;
  }
  get context() {
    return this._context;
  }
  get chatlog() {
    return this._chatlog;
  }
  get roomId() {
    return this.getInt("roomId");
  }
  get roomName() {
    return String(this._context.get("roomName") ?? "");
  }
  get groupId() {
    return this.getInt("groupId");
  }
  get threadId() {
    return this.getInt("threadId");
  }
  get messageId() {
    return this.getInt("messageId");
  }
  get messageIndex() {
    return this.getInt("messageIndex");
  }
  get url() {
    return String(this._context.get("url") ?? "");
  }
  get extraDataId() {
    return String(this._context.get("extraDataId") ?? "");
  }
  getInt(e) {
    let t = this._context.get(e);
    return typeof t == "number" ? t : 0;
  }
};
