var HabboNotificationItem = class {
  static {
    __name(this, "HabboNotificationItem");
  }
  _style;
  _content;
  _controller;
  constructor(e, t, r) {
    this._content = e;
    this._style = t;
    this._controller = r;
  }
  get style() {
    return this._style;
  }
  get content() {
    return this._content ?? "";
  }
  get notificationId() {
    if (this._style == null || this._style.extraData == null || Array.isArray(this._style.extraData)) return null;
    let e = this._style.extraData[NotificationExtraDataKey.ID];
    return e == null ? null : String(e);
  }
  dispose() {
    this._content = null;
    if (this._style != null) {
      this._style.dispose();
      this._style = null;
    }
    this._controller = null;
  }
  ExecuteUiLinks() {
    if (this._style?.internalLink != null) {
      this._controller?.onInternalLink(this._style.internalLink);
    }
  }
};
