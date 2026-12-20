var HideDiscussionThread = class {
  constructor(main, popup, windowModel, groupId, threadId) {
    this._main = main;
    this._popup = popup;
    this._groupId = groupId;
    this._threadId = threadId;
    windowModel.procedure = this.onClick;
  }
  static {
    __name(this, "HideDiscussionThread");
  }
  onClick = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._popup.dispose();
      this._main.connection?.send(
        new ModerateThreadMessageComposer(
          this._groupId,
          this._threadId,
          ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD,
        ),
      );
    }
  }, "onClick");
};
