var DoorbellView = class {
  static {
    __name(this, "DoorbellView");
  }
  _doorbell;
  _frame = null;
  _list = null;
  constructor(doorbell) {
    this._doorbell = doorbell;
  }
  dispose() {
    this._list = null;
    this._doorbell = null;
    this._frame?.dispose();
    this._frame = null;
  }
  update() {
    if ((this._doorbell?.users.length ?? 0) === 0) {
      this.hide();
      return;
    }
    if (this._frame == null) {
      this.createMainWindow();
    }
    if (this._frame != null && ((this._frame.visible = true), this._list != null && this._doorbell != null)) {
      this._list.destroyListItems();
      for (let i = 0; i < this._doorbell.users.length; i++)
        this._list.addListItem(this.createListItem(this._doorbell.users[i], i));
    }
  }
  get mainWindow() {
    return this._frame;
  }
  createListItem(userName, index) {
    let assetByName = this._doorbell?.assets?.getAssetByName("doorbell_list_entry");
    let listItem = this._doorbell?.windowManager?.buildFromXML(assetByName?.content);
    if (listItem == null) throw new Error("Failed to construct window from XML!");
    let childByName = listItem.findChildByName("user_name");
    if (childByName != null) {
      childByName.caption = userName;
    }
    listItem.name = userName;
    if (index % 2 === 0) {
      listItem.color = 4294967295;
    }
    let button = listItem.findChildByName("accept");
    button?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    button = listItem.findChildByName("deny");
    button?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    return listItem;
  }
  hide() {
    this._frame?.dispose();
    this._frame = null;
    this._list = null;
  }
  createMainWindow() {
    if (this._frame != null) return;
    let assetByName = this._doorbell?.assets?.getAssetByName("doorbell");
    this._frame = this._doorbell?.windowManager?.buildFromXML(assetByName?.content);
    if (this._frame == null) throw new Error("Failed to construct window from XML!");
    this._list = this._frame.findChildByName("user_list");
    this._frame.visible = false;
    let childByTag = this._frame.findChildByTag("close");
    childByTag?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
  }
  onClose = __name((event) => {
    this._doorbell?.denyAll();
  }, "onClose");
  onButtonClicked = __name((event) => {
    let window = event.window;
    if (window == null) return;
    let name = window.parent?.name ?? "";
    switch (window.name) {
      case "accept":
        this._doorbell?.accept(name);
        break;
      case "deny":
        this._doorbell?.deny(name);
        break;
    }
  }, "onButtonClicked");
};
