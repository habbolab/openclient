var TrophyCatalogWidget = class TrophyCatalogWidget extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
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
    let childByName = this.window?.findChildByName("ctlg_nextmodel_button");
    let childByName2 = this.window?.findChildByName("ctlg_prevmodel_button");
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.onClickNext);
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onClickPrev);
    for (let a of this.page?.offers ?? []) {
      let s = a;
      let baseNameFromProduct = this.getBaseNameFromProduct(s.localizationId);
      let trophyTypeFromProduct = this.getTrophyTypeFromProduct(s.localizationId);
      let c = this._trophyOffers.get(baseNameFromProduct);
      if (c == null) {
        c = new Map();
        this._trophyOffers.set(baseNameFromProduct, c);
      }
      c.set(trophyTypeFromProduct, s);
    }
    if (
      (this.page?.offers.length ?? 0) === 1 &&
      (childByName != null && (childByName.visible = false),
      childByName2 != null && (childByName2.visible = false),
      (this.page?.offers[0] ?? null)?.product?.isColorable === false)
    ) {
      let childByName = this.window?.parent?.findChildByName("colourGridWidget");
      if (childByName != null) {
        childByName.visible = false;
      }
    }
    return true;
  }
  imageReady(t, bitmapData) {
    if (!(this.disposed || this.page?.offers == null))
      for (let a of this.page.offers) {
        let s = a;
        if (s.previewCallbackId === t) {
          s.previewCallbackId = 0;
          this.setPreviewImage(bitmapData, true);
          break;
        }
      }
  }
  imageFailed(t) {}
  onWidgetsInitialized = __name((t) => {
    let r = [TrophyCatalogWidget.GOLD, TrophyCatalogWidget.SILVER, TrophyCatalogWidget.BRONZE];
    let selectedTrophyOffer = this.getSelectedTrophyOffer();
    if (selectedTrophyOffer != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(selectedTrophyOffer));
    }
    this.events?.dispatchEvent?.(
      new CatalogWidgetColoursEvent(r, "ctlg_clr_40x32_1", "ctlg_clr_40x32_2", "ctlg_clr_40x32_3"),
    );
  }, "onWidgetsInitialized");
  onSelectProduct = __name((t) => {
    let offer = t.offer;
    let product = offer.product;
    let roomEngine = this.page?.viewer.roomEngine ?? null;
    if (ProductImageConfiguration.hasProductImage(offer.localizationId))
      this.setPreviewFromAsset(ProductImageConfiguration.PRODUCT_IMAGES[offer.localizationId]);
    else {
      let o =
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
      offer.previewCallbackId = o?.id ?? 0;
      this.setPreviewImage(o?.data ?? null, true);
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
  onColourIndex = __name((t) => {
    switch (t.index) {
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
  onTextInput = __name((t) => {
    this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(t.text));
  }, "onTextInput");
  getBaseNameFromProduct(t) {
    let trophyTypeFromProduct = this.getTrophyTypeFromProduct(t);
    return trophyTypeFromProduct.length > 0 ? t.slice(0, t.length - 1 - trophyTypeFromProduct.length) : t;
  }
  getTrophyTypeFromProduct(t) {
    if (t.indexOf("prizetrophy_2011_") !== -1) return "";
    let r = t.lastIndexOf("_") + 1;
    if (r <= 0) return "";
    let a = t.substring(r);
    return a.length > 1 || (a !== "g" && a !== "s" && a !== "b") ? "" : a;
  }
  getSelectedTrophyOffer() {
    let r = [...this._trophyOffers.values()][this._trophyIndex] ?? null;
    return r == null ? null : (r.get(this._trophyGradeCode) ?? [...r.values()][0] ?? null);
  }
  onClickNext = __name((t) => {
    let r = [...this._trophyOffers.values()];
    this._trophyIndex++;
    if (this._trophyIndex >= r.length) {
      this._trophyIndex = 0;
    }
    let selectedTrophyOffer = this.getSelectedTrophyOffer();
    if (selectedTrophyOffer != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(selectedTrophyOffer));
    }
  }, "onClickNext");
  onClickPrev = __name((t) => {
    let r = [...this._trophyOffers.values()];
    this._trophyIndex--;
    if (this._trophyIndex < 0) {
      this._trophyIndex = r.length - 1;
    }
    let selectedTrophyOffer = this.getSelectedTrophyOffer();
    if (selectedTrophyOffer != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(selectedTrophyOffer));
    }
  }, "onClickPrev");
  setPreviewImage(bitmapData, r) {
    if (this.window == null || this.window.disposed || this._teaserImage == null) {
      bitmapData?.dispose();
      return;
    }
    let a = bitmapData;
    let s = r;
    if (a == null) {
      a = new BitmapData(1, 1);
      s = true;
    }
    if (this._teaserImage.bitmap == null) {
      this._teaserImage.bitmap = new BitmapData(this._teaserImage.width, this._teaserImage.height, true, 16777215);
    }
    this._teaserImage.bitmap.fillRect(this._teaserImage.bitmap.rect, 16777215);
    let flashPoint = new FlashPoint((this._teaserImage.width - a.width) / 2, (this._teaserImage.height - a.height) / 2);
    this._teaserImage.bitmap.copyPixels(a, a.rect, flashPoint, null, null, true);
    this._teaserImage.invalidate();
    if (s) {
      a.dispose();
    }
  }
  setPreviewFromAsset(t) {
    let assetByName = this.page?.viewer.catalog?.assets.getAssetByName(t);
    if (assetByName == null) {
      this.retrievePreviewAsset(t);
      return;
    }
    this.setPreviewImage(assetByName.content, false);
  }
  retrievePreviewAsset(t) {
    let catalog = this.page?.viewer.catalog;
    if (catalog == null) return;
    catalog.assets
      .loadAssetFromFile(t, new URLRequest(`${catalog.imageGalleryHost}${t}.gif`), "image/gif")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onPreviewImageReady);
  }
  onPreviewImageReady = __name((t) => {
    let target = t.target;
    if (target != null) {
      this.setPreviewFromAsset(target.assetName);
    }
  }, "onPreviewImageReady");
};
