var DoorbellView = class {
  static {
    __name(this, "DoorbellView");
  }
  _doorbell;
  _frame = null;
  _list = null;
  constructor(e) {
    this._doorbell = e;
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
      for (let e = 0; e < this._doorbell.users.length; e++)
        this._list.addListItem(this.createListItem(this._doorbell.users[e], e));
    }
  }
  get mainWindow() {
    return this._frame;
  }
  createListItem(e, t) {
    let r = this._doorbell?.assets?.getAssetByName("doorbell_list_entry");
    let a = this._doorbell?.windowManager?.buildFromXML(r?.content);
    if (a == null) throw new Error("Failed to construct window from XML!");
    let s = a.findChildByName("user_name");
    if (s != null) {
      s.caption = e;
    }
    a.name = e;
    if (t % 2 === 0) {
      a.color = 4294967295;
    }
    let o = a.findChildByName("accept");
    o?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    o = a.findChildByName("deny");
    o?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    return a;
  }
  hide() {
    this._frame?.dispose();
    this._frame = null;
    this._list = null;
  }
  createMainWindow() {
    if (this._frame != null) return;
    let e = this._doorbell?.assets?.getAssetByName("doorbell");
    this._frame = this._doorbell?.windowManager?.buildFromXML(e?.content);
    if (this._frame == null) throw new Error("Failed to construct window from XML!");
    this._list = this._frame.findChildByName("user_list");
    this._frame.visible = false;
    let t = this._frame.findChildByTag("close");
    t?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
  }
  onClose = __name((e) => {
    this._doorbell?.denyAll();
  }, "onClose");
  onButtonClicked = __name((e) => {
    let t = e.window;
    if (t == null) return;
    let r = t.parent?.name ?? "";
    switch (t.name) {
      case "accept":
        this._doorbell?.accept(r);
        break;
      case "deny":
        this._doorbell?.deny(r);
        break;
    }
  }, "onButtonClicked");
};
