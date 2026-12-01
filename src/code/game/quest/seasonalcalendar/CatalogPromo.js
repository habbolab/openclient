var CatalogPromo = class {
  constructor(e) {
    this._questEngine = e;
  }
  static {
    __name(this, "CatalogPromo");
  }
  _window = null;
  _connection = null;
  _productData = null;
  _offerId = -1;
  _pageId = -1;
  _pendingDailyOfferEvent = null;
  _dailyOfferMessageEvent = null;
  _catalogPublishedMessageEvent = null;
  dispose() {
    if (this._connection != null) {
      if (this._dailyOfferMessageEvent != null) {
        this._connection.removeMessageEvent(this._dailyOfferMessageEvent);
        this._dailyOfferMessageEvent = null;
      }
      if (this._catalogPublishedMessageEvent != null) {
        this._connection.removeMessageEvent(this._catalogPublishedMessageEvent);
        this._catalogPublishedMessageEvent = null;
      }
    }
    this._connection = null;
    this._productData = null;
    this._pendingDailyOfferEvent = null;
    this._window = null;
    this._questEngine = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  onActivityPoints(e, t) {
    if (e === this.getActivityPointType()) {
      this._questEngine?.localization.registerParameter("quests.seasonalcalendar.promo.balance", "amount", `${t}`);
      if (this._window != null) {
        this.refresh();
      }
    }
  }
  prepare(e) {
    this._window = e.findChildByName("catalog_promo_cont");
    let t = this._window?.findChildByName("buy_button") ?? null;
    t?.disable();
    if (t != null) {
      t.procedure = this.onBuyButton;
    }
    this._connection = this._questEngine?.communication?.connection ?? null;
    if (this._connection != null) {
      this._dailyOfferMessageEvent = new SeasonalCalendarDailyOfferMessageEvent(this.onDailyOfferMessage);
      this._catalogPublishedMessageEvent = new CatalogPublishedMessageEvent(this.onCatalogPublished);
      this._connection.addMessageEvent(this._dailyOfferMessageEvent);
      this._connection.addMessageEvent(this._catalogPublishedMessageEvent);
      this._connection.send(new GetSeasonalCalendarDailyComposer());
    }
  }
  refresh() {
    let e = this._window?.findChildByName("your_balance_txt");
    let t = this._window?.findChildByName("currency_icon_cont");
    if (e != null && t != null) {
      t.x = e.x + e.width;
      for (let s = 0; s < t.numChildren; s++) {
        let o = t.getChildAt(s);
        if (o != null) {
          o.visible = false;
        }
      }
      let a = t.findChildByName(`currency_icon_${this.getActivityPointType()}`);
      if (a != null) {
        a.visible = true;
      }
    }
    if (this._productData == null) return;
    let r = null;
    if (this._productData.productType === CatalogPageMessageProductData.PRODUCT_TYPE_ITEM) {
      r =
        this._questEngine?.roomEngine?.getWallItemImage(
          this._productData.furniClassId,
          new Vector3d(90, 0, 0),
          64,
          this,
          0,
          this._productData.extraParam,
        ) ?? null;
    } else {
      if (this._productData.productType === CatalogPageMessageProductData.PRODUCT_TYPE_STUFF) {
        r =
          this._questEngine?.roomEngine?.getFurnitureImage(
            this._productData.furniClassId,
            new Vector3d(90, 0, 0),
            64,
            this,
          ) ?? null;
      }
    }
    if (r?.data != null) {
      this.setPromoFurniImage(r.data);
    }
  }
  imageReady(e, t) {
    this.setPromoFurniImage(t);
  }
  imageFailed(e) {}
  productDataReady() {
    let e = this._pendingDailyOfferEvent;
    this._pendingDailyOfferEvent = null;
    if (e != null) {
      this.onDailyOfferMessage(e);
    }
  }
  getActivityPointType() {
    let e = this._questEngine?.configuration?.getProperty("seasonalQuestCalendar.currency") ?? "";
    let t = Number(e);
    return Number.isNaN(t) ? 0 : t;
  }
  onBuyButton = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._offerId !== -1) {
      this._questEngine?.catalog?.openCatalogPageById(this._pageId, this._offerId, CatalogType.NORMAL);
    }
  }, "onBuyButton");
  onDailyOfferMessage = __name((e) => {
    this._window?.findChildByName("buy_button")?.enable();
    let t = this._questEngine?.sessionDataManager.getProductData(e.offer.localizationId) ?? null;
    if (t != null) {
      this.showDailyOffer(t, e);
    } else {
      if (this._pendingDailyOfferEvent == null) {
        this._pendingDailyOfferEvent = e;
        this._questEngine?.sessionDataManager.addProductsReadyEventListener(this);
      }
    }
  }, "onDailyOfferMessage");
  showDailyOffer(e, t) {
    let r = this._window?.findChildByName("promo_info");
    if (r != null) {
      r.text = e.name;
    }
    this._pageId = t.pageId;
    this._offerId = t.offer.offerId;
    if (t.offer.products.length > 0) {
      this._productData = t.offer.products[0] ?? null;
      this.refresh();
    }
  }
  setPromoFurniImage(e) {
    let t = this._window?.findChildByName("furni_preview");
    if (t == null) return;
    let r = new BitmapData(t.width, t.height, true, 0);
    let a = e.rect.clone();
    if (a.width > r.rect.width) {
      a.x = (a.width - r.rect.width) / 2;
      a.width = r.rect.width;
    }
    if (a.height > r.rect.height) {
      a.y = (a.height - r.rect.height) / 2;
      a.height = r.rect.height;
    }
    let s = new FlashPoint(0, 0);
    if (r.rect.width > a.width) {
      s.x = (r.rect.width - a.width) / 2;
    }
    if (r.rect.height > a.height) {
      s.y = (r.rect.height - a.height) / 2;
    }
    r.copyPixels(e, a, s);
    t.bitmap = r;
  }
  onCatalogPublished = __name((e) => {
    this._connection?.send(new GetSeasonalCalendarDailyComposer());
  }, "onCatalogPublished");
};
