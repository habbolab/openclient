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
    for (let offer of this._offers) offer.dispose();
    this._offers = [];
  }
  onOffers(clubOffersMessageParser) {
    if (this._disposed) return;
    this.reset();
    let vipOfferCount = 0;
    let lastVipOffer = null;
    for (let offer of clubOffersMessageParser.offers) {
      let clubBuyOfferData = new ClubBuyOfferData(
        offer.offerId,
        offer.productCode,
        offer.priceCredits,
        offer.priceActivityPoints,
        offer.priceActivityPointType,
        offer.vip,
        offer.months,
        offer.extraDays,
        offer.daysLeftAfterPurchase,
        offer.year,
        offer.month,
        offer.day,
        offer.isGiftable,
      );
      this._offers.push(clubBuyOfferData);
      if (offer.vip) {
        vipOfferCount++;
        lastVipOffer = clubBuyOfferData;
      }
    }
    if (vipOfferCount === 1 && lastVipOffer != null) {
      lastVipOffer.upgradeHcPeriodToVip = true;
    }
    this._offers.sort((offerA, offerB) => offerA.months - offerB.months);
    if (this._visualization == null) return;
    this._visualization.reset();
    this._visualization.initClubType(this.getClubType());
    let promotedMonths = this.getPromotedMonths(this._visualization.isGift);
    for (let offerData of this._offers)
      if (!(offerData.months <= 0 || (promotedMonths.length > 0 && promotedMonths.indexOf(offerData.months) === -1))) {
        this._visualization.showOffer(offerData);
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
  requestOffers(requestSource) {
    this._catalog?.getHabboClubOffers(requestSource);
  }
  showConfirmation(clubBuyOfferData, pageId) {
    this.closeConfirmation();
    this._confirmationDialog = new ClubBuyConfirmationDialog(this, clubBuyOfferData, pageId);
  }
  confirmSelection(clubBuyOfferData, pageId) {
    if (this._catalog?.connection != null) {
      this._catalog.purchaseProduct(pageId, clubBuyOfferData.offerId);
      this.closeConfirmation();
    }
  }
  closeConfirmation() {
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }
  getClubType() {
    let purse = this.getPurse();
    let clubType = HabboClubLevelEnum.NO_CLUB;
    if ((purse?.hasClubLeft ?? false) || (purse?.clubDays ?? 0) > 0) {
      clubType = purse?.isVIP ? HabboClubLevelEnum.VIP : HabboClubLevelEnum.CLUB;
    }
    return clubType;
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
  getProductData(localizationId) {
    return this._catalog?.getProductData(localizationId) ?? null;
  }
  getPurse() {
    return this._catalog?.getPurse() ?? null;
  }
  getPromotedMonths(isGift) {
    let promotedMonths = [];
    let propertyKey = isGift ? "catalog.vip.gift.promo" : "catalog.vip.buy.promo";
    if (!this._catalog?.propertyExists(propertyKey)) return promotedMonths;
    let property = this._catalog.getProperty(propertyKey, null);
    if (property.length === 0) return promotedMonths;
    for (let part of property.split(",")) {
      let monthCount = Number.parseInt(part, 10);
      if (!Number.isNaN(monthCount) && monthCount > 0) {
        promotedMonths.push(monthCount);
      }
    }
    return promotedMonths;
  }
};
