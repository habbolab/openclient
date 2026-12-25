var OfferController = class {
  constructor(catalog) {
    this._catalog = catalog;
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
  onHabboMallOffer(mallOffer) {
    if (mallOffer.trackingState !== TargetedOfferTrackingState.REJECTED)
      switch (mallOffer.trackingState) {
        case 0:
        case TargetedOfferTrackingState.PREVIEWED:
        case TargetedOfferTrackingState.SELECTED:
          this.maximizeMallOffer(mallOffer);
          break;
        default:
          this.minimizeMallOffer(mallOffer);
          break;
      }
  }
  maximizeMallOffer(mallOffer) {
    if (this._mallOfferDialogView == null) {
      this.destroyView();
      this._mallOfferDialogView = new MallOfferDialogView(this, mallOffer);
      this._catalog?.connection?.send(
        new ShopTargetedOfferViewedComposer(mallOffer.targetedOfferId, TargetedOfferTrackingState.PREVIEWED),
      );
    }
  }
  minimizeMallOffer(mallOffer, unused = false) {
    this.destroyView();
    this._extension = new MallOfferMinimizedView(this, mallOffer);
  }
  onHabboMallOfferOpened(mallOffer) {
    this._catalog?.connection?.send(
      new ShopTargetedOfferViewedComposer(mallOffer.targetedOfferId, TargetedOfferTrackingState.OFFER_OPENED),
    );
    this._catalog?.openCreditsHabblet();
    this.minimizeMallOffer(mallOffer);
  }
  onHabboMallOfferClosed(mallOffer) {
    this._catalog?.connection?.send(
      new ShopTargetedOfferViewedComposer(mallOffer.targetedOfferId, TargetedOfferTrackingState.MINIMIZED),
    );
    this.minimizeMallOffer(mallOffer);
  }
  minimizeOffer(targetedOffer) {
    this.destroyView();
    this._extension = new TargetedOfferMinimizedView(this, targetedOffer);
    this._catalog?.connection?.send(
      new SetTargetedOfferStateComposer(targetedOffer.id, TargetedOfferTrackingState.MINIMIZED),
    );
  }
  maximizeOffer(targetedOffer) {
    if (this._offerDialog != null || (this.destroyView(), targetedOffer.isExpired())) return;
    let layoutOverride = this.getLayoutOverride(targetedOffer);
    this._offerDialog = new TargetedOfferDialogView(this, targetedOffer);
    if (layoutOverride.length > 0 && this._catalog?.assets.hasAsset(layoutOverride)) {
      this._offerDialog.buildWindow(layoutOverride);
    } else {
      this._offerDialog.buildWindow("targeted_offer_dialog_xml");
    }
    this._catalog?.connection?.send(
      new SetTargetedOfferStateComposer(targetedOffer.id, TargetedOfferTrackingState.OFFER_OPENED),
    );
  }
  purchaseTargetedOffer(targetedOffer, quantity) {
    this._catalog?.connection?.send(new PurchaseTargetedOfferComposer(targetedOffer.id, quantity));
    targetedOffer.purchased(quantity);
    if (targetedOffer.purchaseLimit > 0) {
      this.minimizeOffer(targetedOffer);
    } else {
      this.destroyView();
    }
  }
  sendLogEvent(action, extraString = "") {
    this._catalog?.connection?.send(
      new EventLogMessageComposer("TargetedOffers", "FLASH.UNKNOWN", action, extraString),
    );
  }
  purchaseCredits(targetedOffer) {
    this.sendLogEvent(TargetedOfferLogEventEnum.TARGETED_OFFER_OPEN_CREDITS_PAGE_CLICKED, targetedOffer.identifier);
    this._catalog?.openCreditsHabblet();
  }
  attachExtension(windowModel) {
    this._catalog?.toolbar?.extensionView?.attachExtension(
      ToolbarDisplayExtensionIds.TARGETED_OFFER,
      windowModel,
      ExtensionFixedSlotsEnum.SLOT_TARGETED_OFFER,
    );
  }
  showConfirmation(targetedOffer, quantity) {
    if (this._confirmWindow == null) {
      this.destroyView();
      this._confirmWindow = new TargetedOfferPurchaseConfirmationView(this, targetedOffer, quantity);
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
  onTargetedOffer = __name((event) => {
    let parser = ClassUtils.getParserAs(event, TargetedOfferParser);
    if (parser == null) return;
    let offer = parser?.data != null ? new TargetedOffer(parser.data) : null;
    if (offer != null) {
      if (offer.trackingState === TargetedOfferTrackingState.MINIMIZED) {
        this.minimizeOffer(offer);
      } else {
        this.maximizeOffer(offer);
      }
    }
  }, "onTargetedOffer");
  onTargetedOfferNotFound = __name((event) => {
    this._mallOfferExternalInterfaceHelper?.dispose();
    this._mallOfferExternalInterfaceHelper = new MallOfferExternalInterfaceHelper(this);
  }, "onTargetedOfferNotFound");
  onPurseUpdate = __name(() => {
    this._offerDialog?.updateButtonStates();
  }, "onPurseUpdate");
  getLayoutOverride(targetedOffer) {
    return this._catalog?.getProperty(`targeted.offer.override.layout.${targetedOffer.id}`) ?? "";
  }
};
