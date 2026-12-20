var DetailsWindowCtrl = class {
  static {
    __name(this, "DetailsWindowCtrl");
  }
  _manager;
  _window = null;
  _groupDetailsCtrl;
  _groupId = 0;
  constructor(manager) {
    this._manager = manager;
    this._groupDetailsCtrl = new GroupDetailsCtrl(manager, true);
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
  isDisplayingGroup(groupId) {
    return this._window != null && this._window.visible && groupId === this._groupId;
  }
  onGroupDetails(groupDetailsData) {
    if (
      (this._window != null && this._window.visible && groupDetailsData.groupId === this._groupId) ||
      groupDetailsData.openDetails
    ) {
      this._groupId = groupDetailsData.groupId;
      let isNewWindow = this._window == null;
      this.prepareWindow();
      let groupContainer = this._window?.findChildByName("group_cont");
      if (groupContainer == null) return;
      this._groupDetailsCtrl?.onGroupDetails(groupContainer, groupDetailsData);
      this._window?.resizeToFitContent();
      if (isNewWindow) {
        this._window?.center();
      }
      if (groupDetailsData.openDetails && this._window != null) {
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
  onGroupDeactivated(event) {
    if (this._groupId === event) {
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
  onClose = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }, "onClose");
};
