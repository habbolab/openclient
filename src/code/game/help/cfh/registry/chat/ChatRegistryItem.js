var ChatRegistryItem = class {
  constructor(e, t, r, a, s, o) {
    this.roomId = t;
    this.roomName = r;
    this.userId = a;
    this.userName = s;
    this.text = o;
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
