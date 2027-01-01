var ClubBuyController = class {
  constructor(e) {
    this._catalog = e;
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
  onOffers(e) {
    if (this._disposed) return;
    this.reset();
    let vipOfferCount = 0;
    let lastVipOffer = null;
    for (let s of e.offers) {
      let o = new ClubBuyOfferData(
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
      this._offers.push(o);
      if (s.vip) {
        vipOfferCount++;
        lastVipOffer = o;
      }
    }
    if (vipOfferCount === 1 && lastVipOffer != null) {
      lastVipOffer.upgradeHcPeriodToVip = true;
    }
<<<<<<< ours
    this._offers.sort((offerA, offerB) => offerA.months - offerB.months);
||||||| old release
    this._offers.sort((s, o) => s.months - o.months);
=======
    this._offers.sort((n, o) => n.months - o.months);
>>>>>>> new release
    if (this._visualization == null) return;
    this._visualization.reset();
    this._visualization.initClubType(this.getClubType());
    let a = this.getPromotedMonths(this._visualization.isGift);
    for (let s of this._offers)
      if (!(s.months <= 0 || (a.length > 0 && a.indexOf(s.months) === -1))) {
        this._visualization.showOffer(s);
      }
  }
  unRegisterVisualization(e) {
    if (this._visualization === e) {
      this._visualization = null;
    }
  }
  registerVisualization(e) {
    this._visualization = e;
  }
  requestOffers(e) {
    this._catalog?.getHabboClubOffers(e);
  }
  showConfirmation(e, pageId) {
    this.closeConfirmation();
    this._confirmationDialog = new ClubBuyConfirmationDialog(this, e, pageId);
  }
  confirmSelection(e, pageId) {
    if (this._catalog?.connection != null) {
      this._catalog.purchaseProduct(pageId, e.offerId);
      this.closeConfirmation();
    }
  }
  closeConfirmation() {
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }
  getClubType() {
    let e = this.getPurse();
    let clubType = HabboClubLevelEnum.NO_CLUB;
    if ((e?.hasClubLeft ?? false) || (e?.clubDays ?? 0) > 0) {
      clubType = e?.isVIP ? HabboClubLevelEnum.VIP : HabboClubLevelEnum.CLUB;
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
  getProductData(e) {
    return this._catalog?.getProductData(e) ?? null;
  }
  getPurse() {
    return this._catalog?.getPurse() ?? null;
  }
  getPromotedMonths(isGift) {
    let promotedMonths = [];
    let propertyKey = isGift ? "catalog.vip.gift.promo" : "catalog.vip.buy.promo";
    if (!this._catalog?.propertyExists(propertyKey)) return promotedMonths;
    let a = this._catalog.getProperty(propertyKey, null);
    if (a.length === 0) return promotedMonths;
    for (let part of a.split(",")) {
      let monthCount = Number.parseInt(part, 10);
      if (!Number.isNaN(monthCount) && monthCount > 0) {
        promotedMonths.push(monthCount);
      }
    }
    return promotedMonths;
  }
};
