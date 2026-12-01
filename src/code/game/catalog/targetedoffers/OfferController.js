var OfferController = class {
  constructor(e) {
    this._catalog = e;
    this._catalog?.connection?.addMessageEvent(new TargetedOfferEvent(this.onTargetedOffer));
    this._catalog?.connection?.addMessageEvent(new TargetedOfferNotFoundEvent(this.onTargetedOfferNotFound));
    this._catalog?.events.addEventListener?.(PurseUpdateEvent.CATALOG_PURSE_UPDATE, this.onPurseUpdate);
    this._catalog?.sessionDataManager?.addProductsReadyEventListener(this);
  }
  static {
    __name(this, "OfferController");
  }
  _offerDialog = null;
  _mallOfferDialogView = null;
  _extension = null;
  _confirmWindow = null;
  _mallOfferExternalInterfaceHelper = null;
  _disposed = false;
  get catalog() {
    if (this._catalog == null) throw new Error("OfferController catalog is not available.");
    return this._catalog;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.destroyView();
      this._mallOfferExternalInterfaceHelper?.dispose();
      this._mallOfferExternalInterfaceHelper = null;
      this._catalog?.events.removeEventListener?.(PurseUpdateEvent.CATALOG_PURSE_UPDATE, this.onPurseUpdate);
      this._catalog = null;
    }
  }
  productDataReady() {
    this._catalog?.connection?.send(new GetNextTargetedOfferComposer());
  }
  onHabboMallOffer(e) {
    if (e.trackingState !== TargetedOfferTrackingState.REJECTED)
      switch (e.trackingState) {
        case 0:
        case TargetedOfferTrackingState.PREVIEWED:
        case TargetedOfferTrackingState.SELECTED:
          this.maximizeMallOffer(e);
          break;
        default:
          this.minimizeMallOffer(e);
          break;
      }
  }
  maximizeMallOffer(e) {
    if (this._mallOfferDialogView == null) {
      this.destroyView();
      this._mallOfferDialogView = new MallOfferDialogView(this, e);
      this._catalog?.connection?.send(
        new ShopTargetedOfferViewedComposer(e.targetedOfferId, TargetedOfferTrackingState.PREVIEWED),
      );
    }
  }
  minimizeMallOffer(e, t = false) {
    this.destroyView();
    this._extension = new MallOfferMinimizedView(this, e);
  }
  onHabboMallOfferOpened(e) {
    this._catalog?.connection?.send(
      new ShopTargetedOfferViewedComposer(e.targetedOfferId, TargetedOfferTrackingState.OFFER_OPENED),
    );
    this._catalog?.openCreditsHabblet();
    this.minimizeMallOffer(e);
  }
  onHabboMallOfferClosed(e) {
    this._catalog?.connection?.send(
      new ShopTargetedOfferViewedComposer(e.targetedOfferId, TargetedOfferTrackingState.MINIMIZED),
    );
    this.minimizeMallOffer(e);
  }
  minimizeOffer(e) {
    this.destroyView();
    this._extension = new TargetedOfferMinimizedView(this, e);
    this._catalog?.connection?.send(new SetTargetedOfferStateComposer(e.id, TargetedOfferTrackingState.MINIMIZED));
  }
  maximizeOffer(e) {
    if (this._offerDialog != null || (this.destroyView(), e.isExpired())) return;
    let t = this.getLayoutOverride(e);
    this._offerDialog = new TargetedOfferDialogView(this, e);
    if (t.length > 0 && this._catalog?.assets.hasAsset(t)) {
      this._offerDialog.buildWindow(t);
    } else {
      this._offerDialog.buildWindow("targeted_offer_dialog_xml");
    }
    this._catalog?.connection?.send(new SetTargetedOfferStateComposer(e.id, TargetedOfferTrackingState.OFFER_OPENED));
  }
  purchaseTargetedOffer(e, t) {
    this._catalog?.connection?.send(new PurchaseTargetedOfferComposer(e.id, t));
    e.purchased(t);
    if (e.purchaseLimit > 0) {
      this.minimizeOffer(e);
    } else {
      this.destroyView();
    }
  }
  sendLogEvent(e, t = "") {
    this._catalog?.connection?.send(new EventLogMessageComposer("TargetedOffers", "FLASH.UNKNOWN", e, t));
  }
  purchaseCredits(e) {
    this.sendLogEvent(TargetedOfferLogEventEnum.TARGETED_OFFER_OPEN_CREDITS_PAGE_CLICKED, e.identifier);
    this._catalog?.openCreditsHabblet();
  }
  attachExtension(e) {
    this._catalog?.toolbar?.extensionView?.attachExtension(
      ToolbarDisplayExtensionIds.TARGETED_OFFER,
      e,
      ExtensionFixedSlotsEnum.SLOT_TARGETED_OFFER,
    );
  }
  showConfirmation(e, t) {
    if (this._confirmWindow == null) {
      this.destroyView();
      this._confirmWindow = new TargetedOfferPurchaseConfirmationView(this, e, t);
    }
  }
  destroyView() {
    this._offerDialog?.dispose();
    this._offerDialog = null;
    this._mallOfferDialogView?.dispose();
    this._mallOfferDialogView = null;
    if (this._extension != null) {
      this._catalog?.toolbar?.extensionView?.detachExtension(ToolbarDisplayExtensionIds.TARGETED_OFFER);
      this._extension.dispose();
      this._extension = null;
    }
    this._confirmWindow?.dispose();
    this._confirmWindow = null;
  }
  onTargetedOffer = __name((e) => {
    let t = ClassUtils.getParserAs(e, TargetedOfferParser);
    if (t == null) return;
    let r = t?.data != null ? new TargetedOffer(t.data) : null;
    if (r != null) {
      if (r.trackingState === TargetedOfferTrackingState.MINIMIZED) {
        this.minimizeOffer(r);
      } else {
        this.maximizeOffer(r);
      }
    }
  }, "onTargetedOffer");
  onTargetedOfferNotFound = __name((e) => {
    this._mallOfferExternalInterfaceHelper?.dispose();
    this._mallOfferExternalInterfaceHelper = new MallOfferExternalInterfaceHelper(this);
  }, "onTargetedOfferNotFound");
  onPurseUpdate = __name(() => {
    this._offerDialog?.updateButtonStates();
  }, "onPurseUpdate");
  getLayoutOverride(e) {
    return this._catalog?.getProperty(`targeted.offer.override.layout.${e.id}`) ?? "";
  }
};
