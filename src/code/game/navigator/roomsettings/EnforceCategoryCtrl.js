var EnforceCategoryCtrl = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "EnforceCategoryCtrl");
  }
  _window = null;
  _modalDialog = null;
  _categorySelection = 0;
  _tradeModeSelection = 0;
  _visibleAndSelectableCategories = [];
  show(e) {
    if (this._navigator == null) return;
    this.close();
    let content = this._navigator.assets.getAssetByName("enforce_category_xml")?.content;
    if (
      content == null ||
      ((this._modalDialog = this._navigator.windowManager.buildModalDialogFromXML(content)),
      (this._window = this._modalDialog?.rootWindow),
      this._window == null)
    )
      return;
    this._window.procedure = this.windowProcedure;
    this._window.center();
    this._window.findChildByName("header_button_close").visible = false;
    let childByName = this._window.findChildByName("trade_mode");
    childByName?.populate([
      "${navigator.roomsettings.trade_not_allowed}",
      "${navigator.roomsettings.trade_not_with_Controller}",
      "${navigator.roomsettings.trade_allowed}",
    ]);
    if (childByName != null) {
      childByName.selection = 0;
    }
    let childByName2 = this._window.findChildByName("category");
    this._visibleAndSelectableCategories = [];
    for (let category of this._navigator.data.visibleCategories)
      if (
        !category.automatic &&
        (!category.staffOnly || this._navigator.sessionData.hasSecurity(SecurityLevelEnum.COMMUNITY))
      ) {
        this._visibleAndSelectableCategories.push(category);
      }
    childByName2?.populate(this._visibleAndSelectableCategories.map((category) => category.visibleName));
    if (childByName2 != null) {
      childByName2.selection = 0;
    }
  }
  close() {
    this._modalDialog?.dispose();
    this._modalDialog = null;
    this._window = null;
  }
  windowProcedure = __name((event, target) => {
    if (this._navigator != null) {
      if (event.type === WindowMouseEvent.CLICK) {
        if (target.name === "ok") {
          let category = this._visibleAndSelectableCategories[Math.max(0, this._categorySelection)] ?? null;
          if (category != null) {
            this._navigator.communication.connection.send(
              new UpdateRoomCategoryAndTradeSettingsComposer(
                this._navigator.data.currentRoomId,
                category.nodeId,
                this._tradeModeSelection,
              ),
            );
          }
          this.close();
        }
        return;
      }
      if (event.type === WindowEvent.WINDOW_EVENT_SELECTED)
        switch (target.name) {
          case "category":
            this._categorySelection = target.selection;
            break;
          case "trade_mode":
            this._tradeModeSelection = target.selection;
            break;
        }
    }
  }, "windowProcedure");
};
