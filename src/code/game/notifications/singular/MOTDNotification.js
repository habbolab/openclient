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
    let assetByName = assetLibraryCollection.getAssetByName("motd_notification_xml");
    if (
      assetByName == null ||
      ((this._window = windowManagerComponent.buildFromXML(xmlFactory(String(assetByName.content ?? "")))),
      this._window == null)
    )
      return;
    this._window.procedure = this.eventHandler;
    this._window.center();
    let assetByName2 = assetLibraryCollection.getAssetByName("motd_notification_item_xml");
    if (assetByName2 == null) return;
    let itemTemplate = windowManagerComponent.buildFromXML(xmlFactory(String(assetByName2.content ?? "")));
    let childByName = this._window.findChildByName("message_list");
    if (!(itemTemplate == null || childByName == null))
      for (let message of this._messages) {
        let itemWindow = itemTemplate.clone();
        let childByName2 = itemWindow?.findChildByName("message_text");
        if (!(itemWindow == null || childByName2 == null)) {
          childByName2.text = message;
          itemWindow.height = childByName2.textHeight + MOTDNotification.MESSAGE_ITEM_HEIGHT_PADDING;
          childByName.addListItem(itemWindow);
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
