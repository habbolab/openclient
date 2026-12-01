var TrophyCatalogWidget = class TrophyCatalogWidget extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._catalog = r;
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
    let t = this.window?.findChildByName("ctlg_nextmodel_button");
    let r = this.window?.findChildByName("ctlg_prevmodel_button");
    t?.addEventListener(WindowMouseEvent.CLICK, this.onClickNext);
    r?.addEventListener(WindowMouseEvent.CLICK, this.onClickPrev);
    for (let a of this.page?.offers ?? []) {
      let s = a;
      let o = this.getBaseNameFromProduct(s.localizationId);
      let d = this.getTrophyTypeFromProduct(s.localizationId);
      let c = this._trophyOffers.get(o);
      if (c == null) {
        c = new Map();
        this._trophyOffers.set(o, c);
      }
      c.set(d, s);
    }
    if (
      (this.page?.offers.length ?? 0) === 1 &&
      (t != null && (t.visible = false),
      r != null && (r.visible = false),
      (this.page?.offers[0] ?? null)?.product?.isColorable === false)
    ) {
      let s = this.window?.parent?.findChildByName("colourGridWidget");
      if (s != null) {
        s.visible = false;
      }
    }
    return true;
  }
  imageReady(t, r) {
    if (!(this.disposed || this.page?.offers == null))
      for (let a of this.page.offers) {
        let s = a;
        if (s.previewCallbackId === t) {
          s.previewCallbackId = 0;
          this.setPreviewImage(r, true);
          break;
        }
      }
  }
  imageFailed(t) {}
  onWidgetsInitialized = __name((t) => {
    let r = [TrophyCatalogWidget.GOLD, TrophyCatalogWidget.SILVER, TrophyCatalogWidget.BRONZE];
    let a = this.getSelectedTrophyOffer();
    if (a != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(a));
    }
    this.events?.dispatchEvent?.(
      new CatalogWidgetColoursEvent(r, "ctlg_clr_40x32_1", "ctlg_clr_40x32_2", "ctlg_clr_40x32_3"),
    );
  }, "onWidgetsInitialized");
  onSelectProduct = __name((t) => {
    let r = t.offer;
    let a = r.product;
    let s = this.page?.viewer.roomEngine ?? null;
    if (ProductImageConfiguration.hasProductImage(r.localizationId))
      this.setPreviewFromAsset(ProductImageConfiguration.PRODUCT_IMAGES[r.localizationId]);
    else {
      let o =
        a == null || s == null
          ? null
          : (s.getFurnitureImage(a.productClassId, new Vector3d(2, 0, 0), 64, this, 0, a.extraParam) ?? null);
      r.previewCallbackId = o?.id ?? 0;
      this.setPreviewImage(o?.data ?? null, true);
    }
    if (this._catalog != null && this.window != null) {
      this._priceOnProductWindow = this._catalog.utils.showPriceOnProduct(
        r,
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
    let r = this.getSelectedTrophyOffer();
    if (r != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(r));
    }
  }, "onColourIndex");
  onTextInput = __name((t) => {
    this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(t.text));
  }, "onTextInput");
  getBaseNameFromProduct(t) {
    let r = this.getTrophyTypeFromProduct(t);
    return r.length > 0 ? t.slice(0, t.length - 1 - r.length) : t;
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
    let a = this.getSelectedTrophyOffer();
    if (a != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(a));
    }
  }, "onClickNext");
  onClickPrev = __name((t) => {
    let r = [...this._trophyOffers.values()];
    this._trophyIndex--;
    if (this._trophyIndex < 0) {
      this._trophyIndex = r.length - 1;
    }
    let a = this.getSelectedTrophyOffer();
    if (a != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(a));
    }
  }, "onClickPrev");
  setPreviewImage(t, r) {
    if (this.window == null || this.window.disposed || this._teaserImage == null) {
      t?.dispose();
      return;
    }
    let a = t;
    let s = r;
    if (a == null) {
      a = new BitmapData(1, 1);
      s = true;
    }
    if (this._teaserImage.bitmap == null) {
      this._teaserImage.bitmap = new BitmapData(this._teaserImage.width, this._teaserImage.height, true, 16777215);
    }
    this._teaserImage.bitmap.fillRect(this._teaserImage.bitmap.rect, 16777215);
    let o = new FlashPoint((this._teaserImage.width - a.width) / 2, (this._teaserImage.height - a.height) / 2);
    this._teaserImage.bitmap.copyPixels(a, a.rect, o, null, null, true);
    this._teaserImage.invalidate();
    if (s) {
      a.dispose();
    }
  }
  setPreviewFromAsset(t) {
    let a = this.page?.viewer.catalog?.assets.getAssetByName(t);
    if (a == null) {
      this.retrievePreviewAsset(t);
      return;
    }
    this.setPreviewImage(a.content, false);
  }
  retrievePreviewAsset(t) {
    let r = this.page?.viewer.catalog;
    if (r == null) return;
    r.assets
      .loadAssetFromFile(t, new URLRequest(`${r.imageGalleryHost}${t}.gif`), "image/gif")
      .addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onPreviewImageReady);
  }
  onPreviewImageReady = __name((t) => {
    let r = t.target;
    if (r != null) {
      this.setPreviewFromAsset(r.assetName);
    }
  }, "onPreviewImageReady");
};
