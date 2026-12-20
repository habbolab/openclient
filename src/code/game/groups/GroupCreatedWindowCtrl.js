var GroupCreatedWindowCtrl = class {
  static {
    __name(this, "GroupCreatedWindowCtrl");
  }
  _manager;
  _window = null;
  _groupId = 0;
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
  show(groupId) {
    this._groupId = groupId;
    this.prepareWindow();
    this._window.visible = true;
    this._window.activate();
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  prepareWindow() {
    if (this._window == null) {
      this._window = this._manager?.getXmlWindow("group_created_window");
      if (this._window != null) {
        this._window.findChildByTag("close").procedure = this.onClose;
        this._window.findChildByName("ok_button").procedure = this.onClose;
        this._window.center();
      }
    }
  }
  onClose = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.close();
      this._manager?.send(new GetHabboGroupDetailsMessageComposer(this._groupId, false));
    }
  }, "onClose");
};
