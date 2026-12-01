var RentUtils = class {
  static {
    __name(this, "RentUtils");
  }
  static updateBuyCaption(e, t) {
    if (!(e == null || t == null)) {
      t.caption = e.isRentOffer ? "${catalog.purchase_confirmation.rent}" : "${catalog.purchase_confirmation.buy}";
    }
  }
};
