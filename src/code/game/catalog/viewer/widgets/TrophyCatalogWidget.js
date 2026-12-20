var TrophyCatalogWidget = class TrophyCatalogWidget extends CatalogWidget {
  constructor(widgetWindow, catalog) {
    super(widgetWindow);
    this._catalog = catalog;
  }
  static {
    __name(this, "TrophyCatalogWidget");
  }
  static GOLD = 16763904;
  static SILVER = 13421772;
  static BRONZE = 13395456;
  _teaserImage = null;
  _trophyOffers = new Map();
  _trophyIndex = 0;
  _trophyGradeCode = "g";
  _priceOnProductWindow = null;
  dispose() {
    this._trophyOffers.clear();
    this._catalog = null;
    this._priceOnProductWindow = null;
    this._teaserImage = null;
    super.dispose();
  }
  init() {
    if (!super.init()) return false;
    this._teaserImage = this.window?.findChildByName("ctlg_teaserimg_1");
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.COLOUR_INDEX, this.onColourIndex);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.TEXT_INPUT, this.onTextInput);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
    let ctlgNextmodelButton = this.window?.findChildByName("ctlg_nextmodel_button");
    let ctlgPrevmodelButton = this.window?.findChildByName("ctlg_prevmodel_button");
    ctlgNextmodelButton?.addEventListener(WindowMouseEvent.CLICK, this.onClickNext);
    ctlgPrevmodelButton?.addEventListener(WindowMouseEvent.CLICK, this.onClickPrev);
    for (let pageOffer of this.page?.offers ?? []) {
      let offer = pageOffer;
      let baseNameFromProduct = this.getBaseNameFromProduct(offer.localizationId);
      let trophyTypeFromProduct = this.getTrophyTypeFromProduct(offer.localizationId);
      let trophyTypeOffers = this._trophyOffers.get(baseNameFromProduct);
      if (trophyTypeOffers == null) {
        trophyTypeOffers = new Map();
        this._trophyOffers.set(baseNameFromProduct, trophyTypeOffers);
      }
      trophyTypeOffers.set(trophyTypeFromProduct, offer);
    }
    if (
      (this.page?.offers.length ?? 0) === 1 &&
      (ctlgNextmodelButton != null && (ctlgNextmodelButton.visible = false),
      ctlgPrevmodelButton != null && (ctlgPrevmodelButton.visible = false),
      (this.page?.offers[0] ?? null)?.product?.isColorable === false)
    ) {
      let colourGridWidget = this.window?.parent?.findChildByName("colourGridWidget");
      if (colourGridWidget != null) {
        colourGridWidget.visible = false;
      }
    }
    return true;
  }
  imageReady(callbackId, bitmapData) {
    if (!(this.disposed || this.page?.offers == null))
      for (let pageOffer of this.page.offers) {
        let offer = pageOffer;
        if (offer.previewCallbackId === callbackId) {
          offer.previewCallbackId = 0;
          this.setPreviewImage(bitmapData, true);
          break;
        }
      }
  }
  imageFailed(callbackId) {}
  onWidgetsInitialized = __name((event) => {
    let trophyColours = [TrophyCatalogWidget.GOLD, TrophyCatalogWidget.SILVER, TrophyCatalogWidget.BRONZE];
    let selectedTrophyOffer = this.getSelectedTrophyOffer();
    if (selectedTrophyOffer != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(selectedTrophyOffer));
    }
    this.events?.dispatchEvent?.(
      new CatalogWidgetColoursEvent(trophyColours, "ctlg_clr_40x32_1", "ctlg_clr_40x32_2", "ctlg_clr_40x32_3"),
    );
  }, "onWidgetsInitialized");
  onSelectProduct = __name((event) => {
    let offer = event.offer;
    let product = offer.product;
    let roomEngine = this.page?.viewer.roomEngine ?? null;
    if (ProductImageConfiguration.hasProductImage(offer.localizationId))
      this.setPreviewFromAsset(ProductImageConfiguration.PRODUCT_IMAGES[offer.localizationId]);
    else {
      let furnitureImage =
        product == null || roomEngine == null
          ? null
          : (roomEngine.getFurnitureImage(
              product.productClassId,
              new Vector3d(2, 0, 0),
              64,
              this,
              0,
              product.extraParam,
            ) ?? null);
      offer.previewCallbackId = furnitureImage?.id ?? 0;
      this.setPreviewImage(furnitureImage?.data ?? null, true);
    }
    if (this._catalog != null && this.window != null) {
      this._priceOnProductWindow = this._catalog.utils.showPriceOnProduct(
        offer,
        this.window,
        this._priceOnProductWindow,
        this._teaserImage,
        0,
        false,
        0,
      );
    }
  }, "onSelectProduct");
  onColourIndex = __name((event) => {
    switch (event.index) {
      case 0:
        this._trophyGradeCode = "g";
        break;
      case 1:
        this._trophyGradeCode = "s";
        break;
      case 2:
        this._trophyGradeCode = "b";
        break;
    }
    let selectedTrophyOffer = this.getSelectedTrophyOffer();
    if (selectedTrophyOffer != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(selectedTrophyOffer));
    }
  }, "onColourIndex");
  onTextInput = __name((event) => {
    this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(event.text));
  }, "onTextInput");
  getBaseNameFromProduct(localizationId) {
    let trophyTypeFromProduct = this.getTrophyTypeFromProduct(localizationId);
    return trophyTypeFromProduct.length > 0
      ? localizationId.slice(0, localizationId.length - 1 - trophyTypeFromProduct.length)
      : localizationId;
  }
  getTrophyTypeFromProduct(localizationId) {
    if (localizationId.indexOf("prizetrophy_2011_") !== -1) return "";
    let typeStart = localizationId.lastIndexOf("_") + 1;
    if (typeStart <= 0) return "";
    let trophyType = localizationId.substring(typeStart);
    return trophyType.length > 1 || (trophyType !== "g" && trophyType !== "s" && trophyType !== "b") ? "" : trophyType;
  }
  getSelectedTrophyOffer() {
    let trophyGradeOffers = [...this._trophyOffers.values()][this._trophyIndex] ?? null;
    return trophyGradeOffers == null
      ? null
      : (trophyGradeOffers.get(this._trophyGradeCode) ?? [...trophyGradeOffers.values()][0] ?? null);
  }
  onClickNext = __name((event) => {
    let trophyGroups = [...this._trophyOffers.values()];
    this._trophyIndex++;
    if (this._trophyIndex >= trophyGroups.length) {
      this._trophyIndex = 0;
    }
    let selectedTrophyOffer = this.getSelectedTrophyOffer();
    if (selectedTrophyOffer != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(selectedTrophyOffer));
    }
  }, "onClickNext");
  onClickPrev = __name((event) => {
    let trophyGroups = [...this._trophyOffers.values()];
    this._trophyIndex--;
    if (this._trophyIndex < 0) {
      this._trophyIndex = trophyGroups.length - 1;
    }
    let selectedTrophyOffer = this.getSelectedTrophyOffer();
    if (selectedTrophyOffer != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(selectedTrophyOffer));
    }
  }, "onClickPrev");
  setPreviewImage(bitmapData, disposeAfterUse) {
    if (this.window == null || this.window.disposed || this._teaserImage == null) {
      bitmapData?.dispose();
      return;
    }
    let previewImage = bitmapData;
    let disposePreviewImage = disposeAfterUse;
    if (previewImage == null) {
      previewImage = new BitmapData(1, 1);
      disposePreviewImage = true;
    }
    if (this._teaserImage.bitmap == null) {
      this._teaserImage.bitmap = new BitmapData(this._teaserImage.width, this._teaserImage.height, true, 16777215);
    }
    this._teaserImage.bitmap.fillRect(this._teaserImage.bitmap.rect, 16777215);
    let flashPoint = new FlashPoint(
      (this._teaserImage.width - previewImage.width) / 2,
      (this._teaserImage.height - previewImage.height) / 2,
    );
    this._teaserImage.bitmap.copyPixels(previewImage, previewImage.rect, flashPoint, null, null, true);
    this._teaserImage.invalidate();
    if (disposePreviewImage) {
      previewImage.dispose();
    }
  }
  setPreviewFromAsset(assetName) {
    let assetByName = this.page?.viewer.catalog?.assets.getAssetByName(assetName);
    if (assetByName == null) {
      this.retrievePreviewAsset(assetName);
      return;
    }
    this.setPreviewImage(assetByName.content, false);
  }
  retrievePreviewAsset(assetName) {
    let catalog = this.page?.viewer.catalog;
    if (catalog == null) return;
    catalog.assets
      .loadAssetFromFile(assetName, new URLRequest(`${catalog.imageGalleryHost}${assetName}.gif`), "image/gif")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onPreviewImageReady);
  }
  onPreviewImageReady = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.setPreviewFromAsset(target.assetName);
    }
  }, "onPreviewImageReady");
};
