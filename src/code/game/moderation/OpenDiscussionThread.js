var OpenDiscussionThread = class {
  constructor(main, windowModel, groupId, threadId) {
    this._main = main;
    this._groupId = groupId;
    this._threadId = threadId;
    windowModel.procedure = this.onClick;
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
