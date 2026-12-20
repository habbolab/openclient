var BuilderCatalogWidget = class extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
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
  onSelectProduct = __name((t) => {
    this._offer = t.offer;
    this.updateButtons();
  }, "onSelectProduct");
  windowProcedure = __name((t, r) => {
    let a = t;
    let s = r;
    if (!(a?.type !== WindowMouseEvent.CLICK || s == null || this._offer == null))
      switch (s.name) {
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
  updateButtons(t = false) {
    if (this._window == null || !this._window.visible) return;
    let r = this._catalog.getBuilderFurniPlaceableStatusForOffer(this._offer);
    if (r === BuilderFurniPlaceableStatus.NOT_ROOM_OWNER_OR_GROUP_ADMIN && t) {
      r = BuilderFurniPlaceableStatus.OKAY;
    }
    let childByName = this._window.findChildByName("place_one");
    let childByName2 = this._window.findChildByName("place_many");
    let childByName3 = this._window.findChildByName("error_container");
    let d = this._window.findChildByName("error_icon");
    let c = this._window.findChildByName("error_message");
    if (r === BuilderFurniPlaceableStatus.OKAY) {
      childByName?.enable();
      childByName2?.enable();
      if (childByName3 != null) {
        childByName3.visible = false;
      }
      return;
    }
    switch (
      (childByName?.disable(), childByName2?.disable(), childByName3 != null && (childByName3.visible = true), r)
    ) {
      case BuilderFurniPlaceableStatus.MISSING_OFFER:
        if (childByName3 != null) {
          childByName3.visible = false;
        }
        break;
      case BuilderFurniPlaceableStatus.FURNI_LIMIT_REACHED:
        if (d) {
          d.assetUri = "icons_builder_error_furnilimit";
        }
        if (c) {
          c.caption = "${builder.placement_widget.error.limit_reached}";
        }
        break;
      case BuilderFurniPlaceableStatus.NOT_IN_ROOM:
        if (d) {
          d.assetUri = "icons_builder_error_notroom";
        }
        if (c) {
          c.caption = "${builder.placement_widget.error.not_in_room}";
        }
        break;
      case BuilderFurniPlaceableStatus.NOT_ROOM_OWNER_OR_GROUP_ADMIN:
        if (d) {
          d.assetUri = "icons_builder_error_room";
        }
        if (c) {
          c.caption = "${builder.placement_widget.error.not_group_admin}";
        }
        break;
      case BuilderFurniPlaceableStatus.GUILD_ROOM:
        if (d) {
          d.assetUri = "icons_builder_error_grouproom";
        }
        if (c) {
          c.caption = "${builder.placement_widget.error.group_room}";
        }
        break;
      case BuilderFurniPlaceableStatus.VISITORS_IN_ROOM:
        if (d) {
          d.assetUri = "icons_builder_error_userinroom";
        }
        if (c) {
          c.caption = "${builder.placement_widget.error.visitors}";
        }
        break;
    }
  }
};
