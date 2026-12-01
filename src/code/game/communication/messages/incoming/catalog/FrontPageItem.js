var FrontPageItem = class FrontPageItem {
  static {
    __name(this, "FrontPageItem");
  }
  static ITEM_CATALOGUE_PAGE = 0;
  static ITEM_IAP = 2;
  static ITEM_PRODUCT_OFFER = 1;
  position = 0;
  itemName = "";
  _itemPromoImage = "";
  type = 0;
  cataloguePageLocation = "";
  productCode = "";
  productOfferID = 0;
  _expirationTime = 0;
  constructor(e) {
    if (e == null) return;
    switch (
      ((this.position = e.readInteger()),
      (this.itemName = e.readString()),
      (this._itemPromoImage = e.readString()),
      (this.type = e.readInteger()),
      this.type)
    ) {
      case FrontPageItem.ITEM_CATALOGUE_PAGE:
        this.cataloguePageLocation = e.readString();
        break;
      case FrontPageItem.ITEM_IAP:
        this.productCode = e.readString();
        break;
      case FrontPageItem.ITEM_PRODUCT_OFFER:
        this.productOfferID = e.readInteger();
        break;
    }
    let t = e.readInteger();
    this._expirationTime = t > 0 ? t * 1e3 + getTimer() : 0;
  }
  get hasExpiration() {
    return this._expirationTime > 0;
  }
  get secondsToExpiration() {
    return this._expirationTime - getTimer();
  }
};
