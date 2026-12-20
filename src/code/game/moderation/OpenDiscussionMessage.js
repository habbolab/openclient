var OpenDiscussionMessage = class {
  constructor(main, windowModel, groupId, threadId, messageId) {
    this._main = main;
    this._groupId = groupId;
    this._threadId = threadId;
    this._messageId = messageId;
    windowModel.procedure = this.onClick;
  }
  static {
    __name(this, "OpenDiscussionMessage");
  }
  onClick = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._main.openThreadMessage(this._groupId, this._threadId, this._messageId);
    }
  }, "onClick");
};
