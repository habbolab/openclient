var UserInfoFrameCtrl = class {
  constructor(main, userId, relatedIssue = null) {
    this._main = main;
    this._userId = userId;
    this._relatedIssue = relatedIssue;
  }
  static {
    __name(this, "UserInfoFrameCtrl");
  }
  _frame = null;
  _disposed = false;
  _embeddedUserInfoCtrl = null;
  get disposed() {
    return this._disposed;
  }
  show() {
    this._frame = this._main.getXmlWindow("user_info_frame");
    if (this._frame != null) {
      this._frame.caption = "User Info";
      this._frame.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
      this._embeddedUserInfoCtrl = new UserInfoCtrl(this._frame, this._main, this._relatedIssue, null, true);
      if (this._frame.content != null) {
        this._embeddedUserInfoCtrl.load(this._frame.content, this._userId);
      }
      this._frame.visible = true;
    }
  }
  getType() {
    return WindowTracker.TYPE_USERINFO;
  }
  getId() {
    return `${this._userId}`;
  }
  getFrame() {
    return this._frame;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._frame?.destroy();
      this._frame = null;
      this._embeddedUserInfoCtrl?.dispose();
      this._embeddedUserInfoCtrl = null;
      this._relatedIssue = null;
    }
  }
  onClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }, "onClose");
};
