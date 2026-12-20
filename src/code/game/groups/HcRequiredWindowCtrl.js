var HcRequiredWindowCtrl = class {
  static {
    __name(this, "HcRequiredWindowCtrl");
  }
  _manager;
  _window = null;
  constructor(manager) {
    this._manager = manager;
  }
  dispose() {
    this._manager = null;
    this._window?.dispose();
    this._window = null;
  }
  get disposed() {
    return this._manager == null;
  }
  show(forManage) {
    this.prepareWindow();
    if (this._window != null) {
      this._window.findChildByName("info_txt").caption = forManage
        ? "${group.hcrequired.info.manage}"
        : "${group.hcrequired.info.join}";
      this._window.visible = true;
      this._window.activate();
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  prepareWindow() {
    if (this._window == null) {
      this._window = this._manager?.getXmlWindow("club_required");
      if (this._window != null) {
        this._window.findChildByTag("close").procedure = this.onClose;
        this._window.findChildByName("cancel_link_region").procedure = this.onClose;
        this._window.findChildByName("join_button").procedure = this.onOpenCatalog;
        this._window.findChildByName("more_info_link_region").procedure = this.onOpenCatalog;
        this._window.center();
      }
    }
  }
  onClose = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }, "onClose");
  onOpenCatalog = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._manager?.openVipPurchase("HcRequiredWindowCtrl");
      this.close();
    }
  }, "onOpenCatalog");
};
