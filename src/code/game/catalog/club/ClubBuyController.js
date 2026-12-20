var ClubBuyController = class {
  constructor(catalog) {
    this._catalog = catalog;
  }
  static {
    __name(this, "ClubBuyController");
  }
  _visualization = null;
  _offers = [];
  _confirmationDialog = null;
  _disposed = false;
  dispose() {
    if (!this._disposed) {
      this._visualization?.dispose();
      this._visualization = null;
      this.reset();
      this.closeConfirmation();
      this._catalog = null;
      this._disposed = true;
    }
  }
  get catalog() {
    return this._catalog;
  }
  reset() {
    for (let e of this._offers) e.dispose();
    this._offers = [];
  }
  onOffers(clubOffersMessageParser) {
    if (this._disposed) return;
    this.reset();
    let t = 0;
    let r = null;
    for (let s of clubOffersMessageParser.offers) {
      let clubBuyOfferData = new ClubBuyOfferData(
        s.offerId,
        s.productCode,
        s.priceCredits,
        s.priceActivityPoints,
        s.priceActivityPointType,
        s.vip,
        s.months,
        s.extraDays,
        s.daysLeftAfterPurchase,
        s.year,
        s.month,
        s.day,
        s.isGiftable,
      );
      this._offers.push(clubBuyOfferData);
      if (s.vip) {
        t++;
        r = clubBuyOfferData;
      }
    }
    if (t === 1 && r != null) {
      r.upgradeHcPeriodToVip = true;
    }
    this._offers.sort((s, o) => s.months - o.months);
    if (this._visualization == null) return;
    this._visualization.reset();
    this._visualization.initClubType(this.getClubType());
    let promotedMonths = this.getPromotedMonths(this._visualization.isGift);
    for (let s of this._offers)
      if (!(s.months <= 0 || (promotedMonths.length > 0 && promotedMonths.indexOf(s.months) === -1))) {
        this._visualization.showOffer(s);
      }
  }
  unRegisterVisualization(vipBuyCatalogWidget) {
    if (this._visualization === vipBuyCatalogWidget) {
      this._visualization = null;
    }
  }
  registerVisualization(visualization) {
    this._visualization = visualization;
  }
  requestOffers(e) {
    this._catalog?.getHabboClubOffers(e);
  }
  showConfirmation(clubBuyOfferData, t) {
    this.closeConfirmation();
    this._confirmationDialog = new ClubBuyConfirmationDialog(this, clubBuyOfferData, t);
  }
  confirmSelection(clubBuyOfferData, t) {
    if (this._catalog?.connection != null) {
      this._catalog.purchaseProduct(t, clubBuyOfferData.offerId);
      this.closeConfirmation();
    }
  }
  closeConfirmation() {
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }
  getClubType() {
    let purse = this.getPurse();
    let t = HabboClubLevelEnum.NO_CLUB;
    if ((purse?.hasClubLeft ?? false) || (purse?.clubDays ?? 0) > 0) {
      t = purse?.isVIP ? HabboClubLevelEnum.VIP : HabboClubLevelEnum.CLUB;
    }
    return t;
  }
  get hasClub() {
    return (this.getPurse()?.clubDays ?? 0) > 0;
  }
  get windowManager() {
    return this._catalog?.windowManager ?? null;
  }
  get localization() {
    return this._catalog?.localization ?? null;
  }
  get assets() {
    return this._catalog?.assets ?? null;
  }
  get roomEngine() {
    return this._catalog?.roomEngine ?? null;
  }
  getProductData(e) {
    return this._catalog?.getProductData(e) ?? null;
  }
  getPurse() {
    return this._catalog?.getPurse() ?? null;
  }
  getPromotedMonths(e) {
    let t = [];
    let r = e ? "catalog.vip.gift.promo" : "catalog.vip.buy.promo";
    if (!this._catalog?.propertyExists(r)) return t;
    let property = this._catalog.getProperty(r, null);
    if (property.length === 0) return t;
    for (let s of property.split(",")) {
      let o = Number.parseInt(s, 10);
      if (!Number.isNaN(o) && o > 0) {
        t.push(o);
      }
    }
    return t;
  }
};
