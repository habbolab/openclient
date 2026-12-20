var ClubGiftController = class {
  constructor(catalog) {
    this._catalog = catalog;
  }
  static {
    __name(this, "ClubGiftController");
  }
  _widget = null;
  _daysUntilNextGift = 0;
  _giftsAvailable = 0;
  _offers = [];
  _giftData = null;
  _confirmationDialog = null;
  dispose() {
    this._catalog = null;
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
    this._widget = null;
  }
  set widget(widget) {
    this._widget = widget;
    this._catalog?.connection?.send(new GetClubGiftMessageComposer());
  }
  get daysUntilNextGift() {
    return this._daysUntilNextGift;
  }
  get giftsAvailable() {
    return this._giftsAvailable;
  }
  setInfo(daysUntilNextGift, giftsAvailable, offers, giftData) {
    this._daysUntilNextGift = daysUntilNextGift;
    this._giftsAvailable = giftsAvailable;
    this._offers = offers;
    this._giftData = giftData;
    this._widget?.update();
  }
  selectGift(unknownIHabboCatalog1) {
    this.closeConfirmation();
    this._confirmationDialog = new ClubGiftConfirmationDialog(this, unknownIHabboCatalog1);
  }
  confirmSelection(localizationId) {
    if (!(localizationId === "" || this._catalog?.connection == null)) {
      this._catalog.connection.send(new SelectClubGiftComposer(localizationId));
      this._giftsAvailable--;
      this._widget?.update();
      this.closeConfirmation();
    }
  }
  closeConfirmation() {
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }
  getOffers() {
    return this._offers;
  }
  getGiftData() {
    return this._giftData;
  }
  get hasClub() {
    return (this.purse?.clubDays ?? 0) > 0;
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
  get purse() {
    return this._catalog?.getPurse() ?? null;
  }
  get catalog() {
    return this._catalog;
  }
};
