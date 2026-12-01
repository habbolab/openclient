var OpenDiscussionMessage = class {
  constructor(e, t, r, a, s) {
    this._main = e;
    this._groupId = r;
    this._threadId = a;
    this._messageId = s;
    t.procedure = this.onClick;
  }
  static {
    __name(this, "OpenDiscussionMessage");
  }
  onClick = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._main.openThreadMessage(this._groupId, this._threadId, this._messageId);
    }
  }, "onClick");
};
