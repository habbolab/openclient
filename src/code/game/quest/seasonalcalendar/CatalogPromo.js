var CatalogPromo = class {
  constructor(questEngine) {
    this._questEngine = questEngine;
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
  prepare(frameController) {
    this._window = frameController.findChildByName("catalog_promo_cont");
    let childByName = this._window?.findChildByName("buy_button") ?? null;
    childByName?.disable();
    if (childByName != null) {
      childByName.procedure = this.onBuyButton;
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
    let childByName = this._window?.findChildByName("your_balance_txt");
    let childByName2 = this._window?.findChildByName("currency_icon_cont");
    if (childByName != null && childByName2 != null) {
      childByName2.x = childByName.x + childByName.width;
      for (let i = 0; i < childByName2.numChildren; i++) {
        let o = childByName2.getChildAt(i);
        if (o != null) {
          o.visible = false;
        }
      }
      let childByName3 = childByName2.findChildByName(`currency_icon_${this.getActivityPointType()}`);
      if (childByName3 != null) {
        childByName3.visible = true;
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
  imageReady(e, bitmapData) {
    this.setPromoFurniImage(bitmapData);
  }
  imageFailed(e) {}
  productDataReady() {
    let pendingDailyOfferEvent = this._pendingDailyOfferEvent;
    this._pendingDailyOfferEvent = null;
    if (pendingDailyOfferEvent != null) {
      this.onDailyOfferMessage(pendingDailyOfferEvent);
    }
  }
  getActivityPointType() {
    let property = this._questEngine?.configuration?.getProperty("seasonalQuestCalendar.currency") ?? "";
    let t = Number(property);
    return Number.isNaN(t) ? 0 : t;
  }
  onBuyButton = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._offerId !== -1) {
      this._questEngine?.catalog?.openCatalogPageById(this._pageId, this._offerId, CatalogType.NORMAL);
    }
  }, "onBuyButton");
  onDailyOfferMessage = __name((pendingDailyOfferEvent) => {
    this._window?.findChildByName("buy_button")?.enable();
    let productData =
      this._questEngine?.sessionDataManager.getProductData(pendingDailyOfferEvent.offer.localizationId) ?? null;
    if (productData != null) {
      this.showDailyOffer(productData, pendingDailyOfferEvent);
    } else {
      if (this._pendingDailyOfferEvent == null) {
        this._pendingDailyOfferEvent = pendingDailyOfferEvent;
        this._questEngine?.sessionDataManager.addProductsReadyEventListener(this);
      }
    }
  }, "onDailyOfferMessage");
  showDailyOffer(e, t) {
    let childByName = this._window?.findChildByName("promo_info");
    if (childByName != null) {
      childByName.text = e.name;
    }
    this._pageId = t.pageId;
    this._offerId = t.offer.offerId;
    if (t.offer.products.length > 0) {
      this._productData = t.offer.products[0] ?? null;
      this.refresh();
    }
  }
  setPromoFurniImage(bitmapData) {
    let childByName = this._window?.findChildByName("furni_preview");
    if (childByName == null) return;
    let bitmapData2 = new BitmapData(childByName.width, childByName.height, true, 0);
    let a = bitmapData.rect.clone();
    if (a.width > bitmapData2.rect.width) {
      a.x = (a.width - bitmapData2.rect.width) / 2;
      a.width = bitmapData2.rect.width;
    }
    if (a.height > bitmapData2.rect.height) {
      a.y = (a.height - bitmapData2.rect.height) / 2;
      a.height = bitmapData2.rect.height;
    }
    let flashPoint = new FlashPoint(0, 0);
    if (bitmapData2.rect.width > a.width) {
      flashPoint.x = (bitmapData2.rect.width - a.width) / 2;
    }
    if (bitmapData2.rect.height > a.height) {
      flashPoint.y = (bitmapData2.rect.height - a.height) / 2;
    }
    bitmapData2.copyPixels(bitmapData, a, flashPoint);
    childByName.bitmap = bitmapData2;
  }
  onCatalogPublished = __name((e) => {
    this._connection?.send(new GetSeasonalCalendarDailyComposer());
  }, "onCatalogPublished");
};
