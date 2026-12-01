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
  constructor(e) {
    this._recordType = e.readByte();
    let t = e.readShort();
    for (let a = 0; a < t; a++) {
      let s = e.readString();
      let o = e.readByte();
      switch (o) {
        case 0:
          this._context.set(s, e.readBoolean());
          break;
        case 1:
          this._context.set(s, e.readInteger());
          break;
        case 2:
          this._context.set(s, e.readString());
          break;
        default:
          throw new Error(`Unknown data type ${o}`);
      }
    }
    let r = e.readShort();
    for (let a = 0; a < r; a++) this._chatlog.push(new ChatlineData(e));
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
