var ChatRegistryItem = class {
  constructor(e, roomId, roomName, userId, userName, text) {
    this.roomId = roomId;
    this.roomName = roomName;
    this.userId = userId;
    this.userName = userName;
    this.text = text;
    this._index = e >>> 0;
    this._chatTime = new Date();
  }
  static {
    __name(this, "ChatRegistryItem");
  }
  _chatTime;
  selected = false;
  _index;
  get index() {
    return this._index | 0;
  }
};
