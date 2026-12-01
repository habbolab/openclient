var HideDiscussionThread = class {
  constructor(e, t, r, a, s) {
    this._main = e;
    this._popup = t;
    this._groupId = a;
    this._threadId = s;
    r.procedure = this.onClick;
  }
  static {
    __name(this, "HideDiscussionThread");
  }
  onClick = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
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
