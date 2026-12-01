var NotificationPopup = class NotificationPopup {
  static {
    __name(this, "NotificationPopup");
  }
  static CRITICAL_COLOR = 4291047229;
  _notifications;
  _modalDialog;
  _type;
  _parameters;
  constructor(e, t, r) {
    this._notifications = e;
    this._type = t;
    this._parameters = r;
    let a = this.getNotificationPart("title", true);
    let s = this.getNotificationPart("message", true).replace(/\\r/g, "\r");
    let o = this.getNotificationPart("linkUrl", false);
    let d = o != null && o.substring(0, 6) === "event:";
    let c = null;
    if (o != null) {
      c = this.getNotificationPart("linkTitle", false) ?? o;
    }
    let f = e.assets.getAssetByName("layout_notification_popup_xml");
    let l = f != null ? (e.windowManager?.buildModalDialogFromXML(f.content) ?? null) : null;
    this._modalDialog = l;
    let b = l?.rootWindow;
    if (b == null) return;
    if (this._parameters.getValue("alertStyle") === "critical") {
      b.color = NotificationPopup.CRITICAL_COLOR;
    }
    b.procedure = this.windowProcedure;
    b.caption = a;
    if (o != null)
      if (d) {
        let p = b.findChildByName("action");
        if (p != null) {
          p.visible = true;
          p.caption = c ?? "";
        }
      } else {
        let p = b.findChildByName("link");
        if (p != null) {
          p.visible = true;
          p.caption = c ?? "";
        }
      }
    let _ = b.findChildByName("message");
    if (_ != null) {
      _.caption = s;
    }
    let u = b.findChildByName("illustration");
    if (u != null) {
      u.assetUri = e.getNotificationImageUrl(r, t);
    }
  }
  get disposed() {
    return this._modalDialog == null;
  }
  dispose() {
    if (!this.disposed) {
      this._modalDialog?.dispose();
      this._modalDialog = null;
      this._notifications = null;
      this._type = null;
      this._parameters = null;
    }
  }
  windowProcedure = __name((e, t) => {
    if (!this.disposed)
      switch (e.type) {
        case WindowMouseEvent.CLICK:
          switch (t.name) {
            case "header_button_close":
              this.dispose();
              break;
            case "action":
              this._notifications?.createLinkEvent((this.getNotificationPart("linkUrl", false) ?? "").substring(6));
              this.dispose();
              break;
            case "link":
              HabboWebTools.openWebPage(this.getNotificationPart("linkUrl", false) ?? "", "habboMain");
              break;
          }
          break;
        case WindowEvent.WINDOW_EVENT_RESIZED:
          if (t.name === "illustration") {
            let r = t.parent;
            if (r?.limits != null) {
              r.limits.minHeight = t.height;
            }
          }
          break;
      }
  }, "windowProcedure");
  getNotificationPart(e, t) {
    return this._notifications?.getNotificationPart(this._parameters, this._type ?? "", e, t) ?? "";
  }
};
