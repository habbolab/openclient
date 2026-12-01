var InstantMessageRegistryItem = class {
  constructor(e, t, r, a) {
    this.index = e;
    this.userId = t;
    this.userName = r;
    this.text = a;
    this._chatTime = new Date();
  }
  static {
    __name(this, "InstantMessageRegistryItem");
  }
  _chatTime;
  selected = false;
};
