var RentUtils = class {
  static {
    __name(this, "RentUtils");
  }
  static updateBuyCaption(unknownIHabboCatalog1, windowModel) {
    if (!(unknownIHabboCatalog1 == null || windowModel == null)) {
      windowModel.caption = unknownIHabboCatalog1.isRentOffer
        ? "${catalog.purchase_confirmation.rent}"
        : "${catalog.purchase_confirmation.buy}";
    }
  }
};
