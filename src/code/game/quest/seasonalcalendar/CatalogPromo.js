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
  onActivityPoints(activityPointType, amount) {
    if (activityPointType === this.getActivityPointType()) {
      this._questEngine?.localization.registerParameter("quests.seasonalcalendar.promo.balance", "amount", `${amount}`);
      if (this._window != null) {
        this.refresh();
      }
    }
  }
  prepare(frameController) {
    this._window = frameController.findChildByName("catalog_promo_cont");
    let buyButton = this._window?.findChildByName("buy_button") ?? null;
    buyButton?.disable();
    if (buyButton != null) {
      buyButton.procedure = this.onBuyButton;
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
    let yourBalanceText = this._window?.findChildByName("your_balance_txt");
    let currencyIconContainer = this._window?.findChildByName("currency_icon_cont");
    if (yourBalanceText != null && currencyIconContainer != null) {
      currencyIconContainer.x = yourBalanceText.x + yourBalanceText.width;
      for (let i = 0; i < currencyIconContainer.numChildren; i++) {
        let child = currencyIconContainer.getChildAt(i);
        if (child != null) {
          child.visible = false;
        }
      }
      let activeCurrencyIcon = currencyIconContainer.findChildByName(`currency_icon_${this.getActivityPointType()}`);
      if (activeCurrencyIcon != null) {
        activeCurrencyIcon.visible = true;
      }
    }
    if (this._productData == null) return;
    let furniImage = null;
    if (this._productData.productType === CatalogPageMessageProductData.PRODUCT_TYPE_ITEM) {
      furniImage =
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
        furniImage =
          this._questEngine?.roomEngine?.getFurnitureImage(
            this._productData.furniClassId,
            new Vector3d(90, 0, 0),
            64,
            this,
          ) ?? null;
      }
    }
    if (furniImage?.data != null) {
      this.setPromoFurniImage(furniImage.data);
    }
  }
  imageReady(imageId, bitmapData) {
    this.setPromoFurniImage(bitmapData);
  }
  imageFailed(imageId) {}
  productDataReady() {
    let pendingDailyOfferEvent = this._pendingDailyOfferEvent;
    this._pendingDailyOfferEvent = null;
    if (pendingDailyOfferEvent != null) {
      this.onDailyOfferMessage(pendingDailyOfferEvent);
    }
  }
  getActivityPointType() {
    let property = this._questEngine?.configuration?.getProperty("seasonalQuestCalendar.currency") ?? "";
    let currency = Number(property);
    return Number.isNaN(currency) ? 0 : currency;
  }
  onBuyButton = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK && this._offerId !== -1) {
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
  showDailyOffer(productData, event) {
    let promoInfo = this._window?.findChildByName("promo_info");
    if (promoInfo != null) {
      promoInfo.text = productData.name;
    }
    this._pageId = event.pageId;
    this._offerId = event.offer.offerId;
    if (event.offer.products.length > 0) {
      this._productData = event.offer.products[0] ?? null;
      this.refresh();
    }
  }
  setPromoFurniImage(bitmapData) {
    let furniPreview = this._window?.findChildByName("furni_preview");
    if (furniPreview == null) return;
    let previewBitmap = new BitmapData(furniPreview.width, furniPreview.height, true, 0);
    let sourceRect = bitmapData.rect.clone();
    if (sourceRect.width > previewBitmap.rect.width) {
      sourceRect.x = (sourceRect.width - previewBitmap.rect.width) / 2;
      sourceRect.width = previewBitmap.rect.width;
    }
    if (sourceRect.height > previewBitmap.rect.height) {
      sourceRect.y = (sourceRect.height - previewBitmap.rect.height) / 2;
      sourceRect.height = previewBitmap.rect.height;
    }
    let flashPoint = new FlashPoint(0, 0);
    if (previewBitmap.rect.width > sourceRect.width) {
      flashPoint.x = (previewBitmap.rect.width - sourceRect.width) / 2;
    }
    if (previewBitmap.rect.height > sourceRect.height) {
      flashPoint.y = (previewBitmap.rect.height - sourceRect.height) / 2;
    }
    previewBitmap.copyPixels(bitmapData, sourceRect, flashPoint);
    furniPreview.bitmap = previewBitmap;
  }
  onCatalogPublished = __name((event) => {
    this._connection?.send(new GetSeasonalCalendarDailyComposer());
  }, "onCatalogPublished");
};
