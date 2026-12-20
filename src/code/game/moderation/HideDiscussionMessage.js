var HideDiscussionMessage = class {
  constructor(main, popup, windowModel, groupId, threadId, messageId) {
    this._main = main;
    this._popup = popup;
    this._groupId = groupId;
    this._threadId = threadId;
    this._messageId = messageId;
    windowModel.procedure = this.onClick;
  }
  static {
    __name(this, "HideDiscussionMessage");
  }
  onClick = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._popup.dispose();
      this._main.connection?.send(
        new ModerateMessageMessageComposer(
          this._groupId,
          this._threadId,
          this._messageId,
          ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD,
        ),
      );
    }
  }, "onClick");
};
