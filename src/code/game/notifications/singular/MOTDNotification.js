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
    let o = windowManagerComponent.buildFromXML(xmlFactory(String(assetByName2.content ?? "")));
    let childByName = this._window.findChildByName("message_list");
    if (!(o == null || childByName == null))
      for (let c of this._messages) {
        let f = o.clone();
        let childByName2 = f?.findChildByName("message_text");
        if (!(f == null || childByName2 == null)) {
          childByName2.text = c;
          f.height = childByName2.textHeight + MOTDNotification.MESSAGE_ITEM_HEIGHT_PADDING;
          childByName.addListItem(f);
        }
      }
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
  }
  eventHandler = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "close":
        case "header_button_close":
          this.dispose();
          return;
      }
  }, "eventHandler");
};
