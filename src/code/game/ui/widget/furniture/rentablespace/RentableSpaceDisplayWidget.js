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
  populateRentInfo(rented, canRent, canRentErrorCode, renterId, renterName, timeRemaining, price) {
    if (this._roomObject != null && (this.createWindow(), this._window != null)) {
      if (rented) {
        this._window.findChildByName("rent_view").visible = false;
        this._window.findChildByName("error_view").visible = false;
        this._window.findChildByName("rented_view").visible = true;
        this._window.findChildByName("renter_name").caption = renterName;
        this._window.findChildByName("time_remaining_label").caption = FriendlyTime.getFriendlyTime(
          this.ownHandler.container?.localization ?? this.localizations,
          timeRemaining,
        );
        this._window.findChildByName("cancel_rent_button").visible =
          (this.ownHandler.container?.isOwnerOfFurniture(this._roomObject) ?? false) ||
          (this.ownHandler.container?.sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false);
        this._window.findChildByName("rented_view")?.arrangeListItems();
      } else {
        this._window.findChildByName("rented_view").visible = false;
        this._window.findChildByName("error_view").visible = false;
        this._window.findChildByName("rent_view").visible = true;
        this._window.findChildByName("price_label").caption = `${price} x`;
        let canAfford = price <= this.ownHandler.getUsersCreditAmount();
        let cantRentError = this._window.findChildByName("cant_rent_error");
        let rentButton = this._window.findChildByName("rent_button");
        if (canRent) {
          if (canAfford) {
            cantRentError.visible = false;
            rentButton?.enable();
          } else {
            cantRentError.caption = RentableSpaceDisplayWidget.errorCodesToMessages.get(200) ?? "";
            cantRentError.visible = true;
          }
        } else {
          cantRentError.caption = RentableSpaceDisplayWidget.errorCodesToMessages.get(canRentErrorCode) ?? "";
          cantRentError.visible = true;
        }
        this._window.findChildByName("rent_view")?.arrangeListItems();
      }
      if (!this._window.visible) {
        this._window.visible = true;
      }
    }
  }
  showErrorView(errorCode) {
    if (this._window != null) {
      this._window.findChildByName("rent_view").visible = false;
      this._window.findChildByName("rented_view").visible = false;
      this._window.findChildByName("error_view").visible = true;
      this._window.findChildByName("error_message").caption =
        RentableSpaceDisplayWidget.errorCodesToMessages.get(errorCode) ?? "";
    }
  }
  createWindow() {
    if (this._window != null) return;
    let rentablespaceXml = this.assets?.getAssetByName("rentablespace_xml");
    if (rentablespaceXml?.content != null) {
      this._window = this.windowManager?.buildFromXML(rentablespaceXml.content);
      if (this._window != null) {
        this._window.procedure = this.windowProcedure;
        this._window.center();
        this._window.findChildByName("rent_button")?.disable();
        this._window.findChildByName("rented_view").visible = false;
        this._window.findChildByName("error_view").visible = false;
      }
    }
  }
  windowProcedure = __name((windowEvent, windowModel) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._roomObject == null))
      switch (windowModel.name) {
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
