var NotificationPopup = class NotificationPopup {
  static {
    __name(this, "NotificationPopup");
  }
  static CRITICAL_COLOR = 4291047229;
  _notifications;
  _modalDialog;
  _type;
  _parameters;
  constructor(notifications, type, parameters) {
    this._notifications = notifications;
    this._type = type;
    this._parameters = parameters;
    let notificationPart = this.getNotificationPart("title", true);
    let s = this.getNotificationPart("message", true).replace(/\\r/g, "\r");
    let notificationPart2 = this.getNotificationPart("linkUrl", false);
    let d = notificationPart2 != null && notificationPart2.substring(0, 6) === "event:";
    let c = null;
    if (notificationPart2 != null) {
      c = this.getNotificationPart("linkTitle", false) ?? notificationPart2;
    }
    let assetByName = notifications.assets.getAssetByName("layout_notification_popup_xml");
    let l =
      assetByName != null ? (notifications.windowManager?.buildModalDialogFromXML(assetByName.content) ?? null) : null;
    this._modalDialog = l;
    let rootWindow = l?.rootWindow;
    if (rootWindow == null) return;
    if (this._parameters.getValue("alertStyle") === "critical") {
      rootWindow.color = NotificationPopup.CRITICAL_COLOR;
    }
    rootWindow.procedure = this.windowProcedure;
    rootWindow.caption = notificationPart;
    if (notificationPart2 != null)
      if (d) {
        let childByName = rootWindow.findChildByName("action");
        if (childByName != null) {
          childByName.visible = true;
          childByName.caption = c ?? "";
        }
      } else {
        let childByName = rootWindow.findChildByName("link");
        if (childByName != null) {
          childByName.visible = true;
          childByName.caption = c ?? "";
        }
      }
    let childByName = rootWindow.findChildByName("message");
    if (childByName != null) {
      childByName.caption = s;
    }
    let childByName2 = rootWindow.findChildByName("illustration");
    if (childByName2 != null) {
      childByName2.assetUri = notifications.getNotificationImageUrl(parameters, type);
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
            let parent = t.parent;
            if (parent?.limits != null) {
              parent.limits.minHeight = t.height;
            }
          }
          break;
      }
  }, "windowProcedure");
  getNotificationPart(e, t) {
    return this._notifications?.getNotificationPart(this._parameters, this._type ?? "", e, t) ?? "";
  }
};
