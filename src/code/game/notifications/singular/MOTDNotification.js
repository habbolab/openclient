var MOTDNotification = class MOTDNotification {
  static {
    __name(this, "MOTDNotification");
  }
  static MESSAGE_ITEM_HEIGHT_PADDING = 20;
  _window = null;
  _messages;
  constructor(messages, assetLibraryCollection, windowManagerComponent) {
    this._messages = messages;
    if (windowManagerComponent == null || assetLibraryCollection == null) return;
    let motdNotificationXml = assetLibraryCollection.getAssetByName("motd_notification_xml");
    if (
      motdNotificationXml == null ||
      ((this._window = windowManagerComponent.buildFromXML(xmlFactory(String(motdNotificationXml.content ?? "")))),
      this._window == null)
    )
      return;
    this._window.procedure = this.eventHandler;
    this._window.center();
    let motdNotificationItemXml = assetLibraryCollection.getAssetByName("motd_notification_item_xml");
    if (motdNotificationItemXml == null) return;
    let itemTemplate = windowManagerComponent.buildFromXML(xmlFactory(String(motdNotificationItemXml.content ?? "")));
    let messageList = this._window.findChildByName("message_list");
    if (!(itemTemplate == null || messageList == null))
      for (let message of this._messages) {
        let itemWindow = itemTemplate.clone();
        let messageText = itemWindow?.findChildByName("message_text");
        if (!(itemWindow == null || messageText == null)) {
          messageText.text = message;
          itemWindow.height = messageText.textHeight + MOTDNotification.MESSAGE_ITEM_HEIGHT_PADDING;
          messageList.addListItem(itemWindow);
        }
      }
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
  }
  eventHandler = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (window.name) {
        case "close":
        case "header_button_close":
          this.dispose();
          return;
      }
  }, "eventHandler");
};
