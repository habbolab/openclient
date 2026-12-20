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
    let message = this.getNotificationPart("message", true).replace(/\\r/g, "\r");
    let notificationPart2 = this.getNotificationPart("linkUrl", false);
    let isEventLink = notificationPart2 != null && notificationPart2.substring(0, 6) === "event:";
    let linkTitle = null;
    if (notificationPart2 != null) {
      linkTitle = this.getNotificationPart("linkTitle", false) ?? notificationPart2;
    }
    let assetByName = notifications.assets.getAssetByName("layout_notification_popup_xml");
    let modalDialog =
      assetByName != null ? (notifications.windowManager?.buildModalDialogFromXML(assetByName.content) ?? null) : null;
    this._modalDialog = modalDialog;
    let rootWindow = modalDialog?.rootWindow;
    if (rootWindow == null) return;
    if (this._parameters.getValue("alertStyle") === "critical") {
      rootWindow.color = NotificationPopup.CRITICAL_COLOR;
    }
    rootWindow.procedure = this.windowProcedure;
    rootWindow.caption = notificationPart;
    if (notificationPart2 != null)
      if (isEventLink) {
        let childByName = rootWindow.findChildByName("action");
        if (childByName != null) {
          childByName.visible = true;
          childByName.caption = linkTitle ?? "";
        }
      } else {
        let childByName = rootWindow.findChildByName("link");
        if (childByName != null) {
          childByName.visible = true;
          childByName.caption = linkTitle ?? "";
        }
      }
    let childByName = rootWindow.findChildByName("message");
    if (childByName != null) {
      childByName.caption = message;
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
  windowProcedure = __name((event, window) => {
    if (!this.disposed)
      switch (event.type) {
        case WindowMouseEvent.CLICK:
          switch (window.name) {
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
          if (window.name === "illustration") {
            let parent = window.parent;
            if (parent?.limits != null) {
              parent.limits.minHeight = window.height;
            }
          }
          break;
      }
  }, "windowProcedure");
  getNotificationPart(partName, required) {
    return this._notifications?.getNotificationPart(this._parameters, this._type ?? "", partName, required) ?? "";
  }
};
