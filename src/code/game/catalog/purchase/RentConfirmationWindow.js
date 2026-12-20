var RentConfirmationWindow = class RentConfirmationWindow {
  constructor(catalog) {
    this._catalog = catalog;
    this._offerMessageEvent = new FurniRentOrBuyoutOfferMessageEvent(this.onFurniRentOrBuyoutOffer);
    this._catalog.connection?.addMessageEvent(this._offerMessageEvent);
  }
  static {
    __name(this, "RentConfirmationWindow");
  }
  static MODE_INFOSTAND = 1;
  static MODE_INVENTORY = 2;
  static MODE_CATALOGUE = 3;
  _disposed = false;
  _offerMessageEvent = null;
  _window = null;
  _isBuyout = false;
  _id = -1;
  _furniData = null;
  _mode = 0;
  _rentRoomObjectId = -1;
  _stripId = -1;
  dispose() {
    if (!this._disposed) {
      this.close();
      if (this._offerMessageEvent != null) {
        this._catalog.connection?.removeMessageEvent(this._offerMessageEvent);
        this._offerMessageEvent = null;
      }
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  show(furniData, t, rentRoomObjectId = -1, stripId = -1, s = false) {
    this.close();
    this._furniData = furniData;
    this._rentRoomObjectId = rentRoomObjectId;
    this._stripId = stripId;
    if (s) {
      this._mode = RentConfirmationWindow.MODE_CATALOGUE;
    } else {
      this._mode =
        this._rentRoomObjectId > -1 ? RentConfirmationWindow.MODE_INFOSTAND : RentConfirmationWindow.MODE_INVENTORY;
    }
    let o = furniData.type === ProductTypeEnum.PRODUCT_TYPE_ITEM;
    this._catalog.connection?.send(new GetRentOrBuyoutOfferMessageComposer(o, furniData.fullName, t));
  }
  imageReady(e, bitmapData) {
    if (this._window != null && e === this._id) {
      this._window.findChildByName("image").bitmap = bitmapData;
    }
  }
  imageFailed(e) {}
  onFurniRentOrBuyoutOffer = __name((e) => {
    if (this._furniData == null) return;
    let parser = e.getParser();
    if (this._furniData.fullName !== parser.furniTypeName) return;
    this._isBuyout = parser.buyout;
    if (this._catalog.getPurse().credits < parser.priceInCredits) {
      this._catalog.showNotEnoughCreditsAlert();
      return;
    }
    if (this._catalog.getPurse().getActivityPointsForType(parser.activityPointType) < parser.priceInActivityPoints) {
      this._catalog.showNotEnoughActivityPointsAlert(parser.activityPointType);
      return;
    }
    this._window = this._catalog.windowManager.buildFromXML(
      this._catalog.assets.getAssetByName("rent_confirmation")?.content,
    );
    if (this._window == null) return;
    if (parser.priceInCredits > 0) {
      this._window.findChildByName("price_amount").caption = parser.priceInCredits.toString();
      this._window.findChildByName("price_type").assetUri = "toolbar_credit_icon_0";
    } else {
      this._window.findChildByName("price_amount").caption = parser.priceInActivityPoints.toString();
    }
    if (this._isBuyout) {
      this._window.caption = "${rent.confirmation.title.buyout}";
      this._window.findChildByName("rental_description").visible = false;
      this._window.findChildByName("ok_button").caption = "${catalog.purchase_confirmation.buy}";
    }
    this._window.findChildByName("furni_name").caption = this._furniData.localizedName;
    this._window.findChildByName("content_list")?.arrangeListItems();
    this._window.center();
    this._window.procedure = this.windowProcedure;
    let r = null;
    switch (this._furniData.type) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        r = this._catalog.roomEngine?.getFurnitureImage(this._furniData.id, new Vector3d(90, 0, 0), 64, this) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        r = this._catalog.roomEngine?.getWallItemImage(this._furniData.id, new Vector3d(90, 0, 0), 64, this) ?? null;
        break;
      default:
        break;
    }
    if (r != null) {
      this._window.findChildByName("image").bitmap = r.data;
      this._id = r.id;
    }
  }, "onFurniRentOrBuyoutOffer");
  windowProcedure = __name((e, t) => {
    let r = e;
    let a = t;
    if (!(r?.type !== WindowMouseEvent.CLICK || this._window == null || a == null))
      switch (a.name) {
        case "cancel_button":
        case "header_button_close":
          this.close();
          break;
        case "ok_button":
          switch (this._mode) {
            case RentConfirmationWindow.MODE_INFOSTAND:
              this._catalog.connection?.send(
                new ExtendRentOrBuyoutFurniMessageComposer(
                  this._furniData?.type === ProductTypeEnum.PRODUCT_TYPE_ITEM,
                  this._rentRoomObjectId,
                  this._isBuyout,
                ),
              );
              break;
            case RentConfirmationWindow.MODE_INVENTORY:
              this._catalog.connection?.send(
                new ExtendRentOrBuyoutStripItemMessageComposer(this._stripId, this._isBuyout),
              );
              break;
            case RentConfirmationWindow.MODE_CATALOGUE:
              if (this._furniData != null) {
                this._catalog.purchaseOffer(this._furniData.rentOfferId);
              }
              break;
          }
          this.close();
          break;
        default:
          break;
      }
  }, "windowProcedure");
  close() {
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
      this._id = -1;
    }
  }
};
