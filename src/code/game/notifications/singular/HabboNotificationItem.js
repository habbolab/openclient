var HabboNotificationItem = class {
  static {
    __name(this, "HabboNotificationItem");
  }
  _style;
  _content;
  _controller;
  constructor(content, style, controller) {
    this._content = content;
    this._style = style;
    this._controller = controller;
  }
  get style() {
    return this._style;
  }
  get content() {
    return this._content ?? "";
  }
  get notificationId() {
    if (this._style == null || this._style.extraData == null || Array.isArray(this._style.extraData)) return null;
    let idValue = this._style.extraData[NotificationExtraDataKey.ID];
    return idValue == null ? null : String(idValue);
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
