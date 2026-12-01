var HideDiscussionMessage = class {
  constructor(e, t, r, a, s, o) {
    this._main = e;
    this._popup = t;
    this._groupId = a;
    this._threadId = s;
    this._messageId = o;
    r.procedure = this.onClick;
  }
  static {
    __name(this, "HideDiscussionMessage");
  }
  onClick = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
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
