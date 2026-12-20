var ClubExtendController = class {
  constructor(catalog) {
    this._catalog = catalog;
  }
  static {
    __name(this, "ClubExtendController");
  }
  _confirmationDialog = null;
  _offer = null;
  _disposed = false;
  dispose() {
    if (!this._disposed) {
      this.closeConfirmation();
      this._offer = null;
      this._catalog = null;
      this._disposed = true;
    }
  }
  onOffer(clubExtendOfferMessageEvent) {
    if (this._disposed) return;
    let parser = clubExtendOfferMessageEvent.getParser();
    this._offer = parser.offer();
    this.showConfirmation();
    !(this._catalog?.connection == null || this._offer == null) &&
      this._catalog.connection.send(
        new EventLogMessageComposer(
          "Catalog",
          "dialog_show",
          this._offer.vip ? "vip.membership.extension.purchase" : "basic.membership.extension.purchase",
        ),
      );
  }
  closeConfirmation() {
    this._confirmationDialog?.dispose();
    this._confirmationDialog = null;
  }
  showConfirmation() {
    this.closeConfirmation();
    if (this._offer != null) {
      this._confirmationDialog = new ClubExtendConfirmationDialog(this, this._offer);
      this._confirmationDialog.showConfirmation();
    }
  }
  confirmSelection() {
    if (!(this._catalog == null || this._catalog.connection == null || this._offer == null)) {
      if (this._catalog.getPurse().credits < this._offer.priceCredits) {
        this._catalog.showNotEnoughCreditsAlert();
        return;
      }
      if (this._offer.vip) {
        this._catalog.purchaseVipMembershipExtension(this._offer.offerId);
      } else {
        this._catalog.purchaseBasicMembershipExtension(this._offer.offerId);
      }
      this.closeConfirmation();
    }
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
  get config() {
    return this._catalog;
  }
};
