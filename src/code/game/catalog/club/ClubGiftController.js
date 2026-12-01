var ClubGiftController = class {
  constructor(e) {
    this._catalog = e;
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
  set widget(e) {
    this._widget = e;
    this._catalog?.connection?.send(new GetClubGiftMessageComposer());
  }
  get daysUntilNextGift() {
    return this._daysUntilNextGift;
  }
  get giftsAvailable() {
    return this._giftsAvailable;
  }
  setInfo(e, t, r, a) {
    this._daysUntilNextGift = e;
    this._giftsAvailable = t;
    this._offers = r;
    this._giftData = a;
    this._widget?.update();
  }
  selectGift(e) {
    this.closeConfirmation();
    this._confirmationDialog = new ClubGiftConfirmationDialog(this, e);
  }
  confirmSelection(e) {
    if (!(e === "" || this._catalog?.connection == null)) {
      this._catalog.connection.send(new SelectClubGiftComposer(e));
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
  getProductData(e) {
    return this._catalog?.getProductData(e) ?? null;
  }
  get purse() {
    return this._catalog?.getPurse() ?? null;
  }
  get catalog() {
    return this._catalog;
  }
};
