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
  constructor(wrapper) {
    if (wrapper == null) return;
    switch (
      ((this.position = wrapper.readInteger()),
      (this.itemName = wrapper.readString()),
      (this._itemPromoImage = wrapper.readString()),
      (this.type = wrapper.readInteger()),
      this.type)
    ) {
      case FrontPageItem.ITEM_CATALOGUE_PAGE:
        this.cataloguePageLocation = wrapper.readString();
        break;
      case FrontPageItem.ITEM_IAP:
        this.productCode = wrapper.readString();
        break;
      case FrontPageItem.ITEM_PRODUCT_OFFER:
        this.productOfferID = wrapper.readInteger();
        break;
    }
    let expirationSeconds = wrapper.readInteger();
    this._expirationTime = expirationSeconds > 0 ? expirationSeconds * 1e3 + getTimer() : 0;
  }
  get hasExpiration() {
    return this._expirationTime > 0;
  }
  get secondsToExpiration() {
    return this._expirationTime - getTimer();
  }
};
