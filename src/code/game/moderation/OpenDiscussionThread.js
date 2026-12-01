var OpenDiscussionThread = class {
  constructor(e, t, r, a) {
    this._main = e;
    this._groupId = r;
    this._threadId = a;
    t.procedure = this.onClick;
  }
  static {
    __name(this, "OpenDiscussionThread");
  }
  onClick = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._main.openThread(this._groupId, this._threadId);
    }
  }, "onClick");
};
