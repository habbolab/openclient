var RentableSpaceDisplayWidget = class RentableSpaceDisplayWidget extends RoomWidgetBase {
  static {
    __name(this, "RentableSpaceDisplayWidget");
  }
  static errorCodesToMessages = new Map([
    [100, "${rentablespace.widget.error_reason_already_rented}"],
    [101, "${rentablespace.widget.error_reason_not_rented}"],
    [102, "${rentablespace.widget.error_reason_not_rented_by_you}"],
    [103, "${rentablespace.widget.error_reason_can_rent_only_one_space}"],
    [200, "${rentablespace.widget.error_reason_not_enough_credits}"],
    [201, "${rentablespace.widget.error_reason_not_enough_duckets}"],
    [202, "${rentablespace.widget.error_reason_no_permission}"],
    [203, "${rentablespace.widget.error_reason_no_habboclub}"],
    [300, "${rentablespace.widget.error_reason_disabled}"],
    [400, "${rentablespace.widget.error_reason_generic}"],
  ]);
  _window = null;
  _roomObject = null;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this.ownHandler.widget = this;
  }
  get mainWindow() {
    return this._window;
  }
  get ownHandler() {
    return this._widgetHandler;
  }
  hide(roomObject) {
    if (this._roomObject === roomObject) {
      this._window?.dispose();
      this._window = null;
      this._roomObject = null;
    }
  }
  dispose() {
    if (!this.disposed) {
      this.hide(this._roomObject);
      super.dispose();
    }
  }
  show(roomObject) {
    this._roomObject = roomObject;
    this.updateWidgetState();
  }
  updateWidgetState() {
    if (this._roomObject != null) {
      this.ownHandler.getRentableSpaceStatus(this._roomObject.getId());
    }
  }
  populateRentInfo(e, t, r, a, s, o, d) {
    if (this._roomObject != null && (this.createWindow(), this._window != null)) {
      if (e) {
        this._window.findChildByName("rent_view").visible = false;
        this._window.findChildByName("error_view").visible = false;
        this._window.findChildByName("rented_view").visible = true;
        this._window.findChildByName("renter_name").caption = s;
        this._window.findChildByName("time_remaining_label").caption = FriendlyTime.getFriendlyTime(
          this.ownHandler.container?.localization ?? this.localizations,
          o,
        );
        this._window.findChildByName("cancel_rent_button").visible =
          (this.ownHandler.container?.isOwnerOfFurniture(this._roomObject) ?? false) ||
          (this.ownHandler.container?.sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false);
        this._window.findChildByName("rented_view")?.arrangeListItems();
      } else {
        this._window.findChildByName("rented_view").visible = false;
        this._window.findChildByName("error_view").visible = false;
        this._window.findChildByName("rent_view").visible = true;
        this._window.findChildByName("price_label").caption = `${d} x`;
        let c = d <= this.ownHandler.getUsersCreditAmount();
        let childByName = this._window.findChildByName("cant_rent_error");
        let childByName2 = this._window.findChildByName("rent_button");
        if (t) {
          if (c) {
            childByName.visible = false;
            childByName2?.enable();
          } else {
            childByName.caption = RentableSpaceDisplayWidget.errorCodesToMessages.get(200) ?? "";
            childByName.visible = true;
          }
        } else {
          childByName.caption = RentableSpaceDisplayWidget.errorCodesToMessages.get(r) ?? "";
          childByName.visible = true;
        }
        this._window.findChildByName("rent_view")?.arrangeListItems();
      }
      if (!this._window.visible) {
        this._window.visible = true;
      }
    }
  }
  showErrorView(e) {
    if (this._window != null) {
      this._window.findChildByName("rent_view").visible = false;
      this._window.findChildByName("rented_view").visible = false;
      this._window.findChildByName("error_view").visible = true;
      this._window.findChildByName("error_message").caption =
        RentableSpaceDisplayWidget.errorCodesToMessages.get(e) ?? "";
    }
  }
  createWindow() {
    if (this._window != null) return;
    let assetByName = this.assets?.getAssetByName("rentablespace_xml");
    if (assetByName?.content != null) {
      this._window = this.windowManager?.buildFromXML(assetByName.content);
      if (this._window != null) {
        this._window.procedure = this.windowProcedure;
        this._window.center();
        this._window.findChildByName("rent_button")?.disable();
        this._window.findChildByName("rented_view").visible = false;
        this._window.findChildByName("error_view").visible = false;
      }
    }
  }
  windowProcedure = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._roomObject == null))
      switch (t.name) {
        case "header_button_close":
        case "error_button_close":
          this.hide(this._roomObject);
          break;
        case "rent_button":
          this.ownHandler.rentSpace(this._roomObject.getId());
          break;
        case "cancel_rent_button":
          this.ownHandler.cancelRent(this._roomObject.getId());
          break;
      }
  }, "windowProcedure");
};
