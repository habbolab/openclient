var BuilderCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
  }
  static {
    __name(this, "BuilderCatalogWidget");
  }
  _offer = null;
  _youAreOwnerMessageEvent = null;
  dispose() {
    if (this._youAreOwnerMessageEvent != null) {
      this._catalog?.connection?.removeMessageEvent(this._youAreOwnerMessageEvent);
      this._youAreOwnerMessageEvent = null;
    }
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.ROOM_CHANGED, this.onRoomChanged);
    this._offer = null;
    this._catalog = null;
    super.dispose();
  }
  init() {
    return super.init()
      ? this._catalog.catalogType !== CatalogType.BUILDER
        ? (this._window != null && (this._window.visible = false), true)
        : (this._youAreOwnerMessageEvent == null &&
            this._catalog.connection != null &&
            ((this._youAreOwnerMessageEvent = new YouAreOwnerMessageEvent(this.onYouAreOwner)),
            this._catalog.connection.addMessageEvent(this._youAreOwnerMessageEvent)),
          this.attachWidgetView(CatalogWidgetEnum.BUILDER),
          this.updateButtons(),
          this._window != null && (this._window.procedure = this.windowProcedure),
          this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct),
          this.events?.addEventListener?.(CatalogWidgetEventEnum.ROOM_CHANGED, this.onRoomChanged),
          true)
      : false;
  }
  onRoomChanged = __name(() => {
    this.updateButtons();
  }, "onRoomChanged");
  onYouAreOwner = __name(() => {
    this.updateButtons(true);
  }, "onYouAreOwner");
  onSelectProduct = __name((event) => {
    this._offer = event.offer;
    this.updateButtons();
  }, "onSelectProduct");
  windowProcedure = __name((event, targetWindow) => {
    let mouseEvent = event;
    let target = targetWindow;
    if (!(mouseEvent?.type !== WindowMouseEvent.CLICK || target == null || this._offer == null))
      switch (target.name) {
        case "place_one":
          this._catalog.requestSelectedItemToMover(null, this._offer);
          break;
        case "place_many":
          this._catalog.requestSelectedItemToMover(null, this._offer, true);
          break;
        default:
          break;
      }
  }, "windowProcedure");
  updateButtons(isOwner = false) {
    if (this._window == null || !this._window.visible) return;
    let placeableStatus = this._catalog.getBuilderFurniPlaceableStatusForOffer(this._offer);
    if (placeableStatus === BuilderFurniPlaceableStatus.NOT_ROOM_OWNER_OR_GROUP_ADMIN && isOwner) {
      placeableStatus = BuilderFurniPlaceableStatus.OKAY;
    }
    let childByName = this._window.findChildByName("place_one");
    let childByName2 = this._window.findChildByName("place_many");
    let childByName3 = this._window.findChildByName("error_container");
    let errorIcon = this._window.findChildByName("error_icon");
    let errorMessage = this._window.findChildByName("error_message");
    if (placeableStatus === BuilderFurniPlaceableStatus.OKAY) {
      childByName?.enable();
      childByName2?.enable();
      if (childByName3 != null) {
        childByName3.visible = false;
      }
      return;
    }
    switch (
      (childByName?.disable(),
      childByName2?.disable(),
      childByName3 != null && (childByName3.visible = true),
      placeableStatus)
    ) {
      case BuilderFurniPlaceableStatus.MISSING_OFFER:
        if (childByName3 != null) {
          childByName3.visible = false;
        }
        break;
      case BuilderFurniPlaceableStatus.FURNI_LIMIT_REACHED:
        if (errorIcon) {
          errorIcon.assetUri = "icons_builder_error_furnilimit";
        }
        if (errorMessage) {
          errorMessage.caption = "${builder.placement_widget.error.limit_reached}";
        }
        break;
      case BuilderFurniPlaceableStatus.NOT_IN_ROOM:
        if (errorIcon) {
          errorIcon.assetUri = "icons_builder_error_notroom";
        }
        if (errorMessage) {
          errorMessage.caption = "${builder.placement_widget.error.not_in_room}";
        }
        break;
      case BuilderFurniPlaceableStatus.NOT_ROOM_OWNER_OR_GROUP_ADMIN:
        if (errorIcon) {
          errorIcon.assetUri = "icons_builder_error_room";
        }
        if (errorMessage) {
          errorMessage.caption = "${builder.placement_widget.error.not_group_admin}";
        }
        break;
      case BuilderFurniPlaceableStatus.GUILD_ROOM:
        if (errorIcon) {
          errorIcon.assetUri = "icons_builder_error_grouproom";
        }
        if (errorMessage) {
          errorMessage.caption = "${builder.placement_widget.error.group_room}";
        }
        break;
      case BuilderFurniPlaceableStatus.VISITORS_IN_ROOM:
        if (errorIcon) {
          errorIcon.assetUri = "icons_builder_error_userinroom";
        }
        if (errorMessage) {
          errorMessage.caption = "${builder.placement_widget.error.visitors}";
        }
        break;
    }
  }
};
