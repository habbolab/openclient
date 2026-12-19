var DetailsWindowCtrl = class {
  static {
    __name(this, "DetailsWindowCtrl");
  }
  _manager;
  _window = null;
  _groupDetailsCtrl;
  _groupId = 0;
  constructor(e) {
    this._manager = e;
    this._groupDetailsCtrl = new GroupDetailsCtrl(e, true);
  }
  dispose() {
    this._manager = null;
    this._window?.dispose();
    this._window = null;
    this._groupDetailsCtrl?.dispose();
    this._groupDetailsCtrl = null;
  }
  get disposed() {
    return this._manager == null;
  }
  isDisplayingGroup(e) {
    return this._window != null && this._window.visible && e === this._groupId;
  }
  onGroupDetails(e) {
    if ((this._window != null && this._window.visible && e.groupId === this._groupId) || e.openDetails) {
      this._groupId = e.groupId;
      let t = this._window == null;
      this.prepareWindow();
      let r = this._window?.findChildByName("group_cont");
      if (r == null) return;
      this._groupDetailsCtrl?.onGroupDetails(r, e);
      this._window?.resizeToFitContent();
      if (t) {
        this._window?.center();
      }
      if (e.openDetails && this._window != null) {
        this._window.visible = true;
        this._window.activate();
      }
    }
  }
  onJoinFailed() {
    this._groupDetailsCtrl?.onJoinFailed();
  }
  close() {
    if (this._window != null) {
      this._groupId = 0;
      this._window.visible = false;
    }
  }
  onGroupDeactivated(e) {
    if (this._groupId === e) {
      this.close();
    }
  }
  prepareWindow() {
    if (this._window == null) {
      this._window = this._manager?.getXmlWindow("group_info_window");
      if (this._window != null) {
        this._window.findChildByTag("close").procedure = this.onClose;
      }
    }
  }
  onClose = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }, "onClose");
};
