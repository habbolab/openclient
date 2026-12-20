var HabboCatalogUtils = class HabboCatalogUtils {
  constructor(catalog) {
    this._catalog = catalog;
  }
  static {
    __name(this, "HabboCatalogUtils");
  }
  static DYNAMIC_BADGE_NAME = "HCU_dynamic_badge";
  static PRICE_CREDIT = "credit";
  static PRICE_SILVER = "silver";
  static PRICE_ACTIVITY_POINT = "activityPoint";
  static DEFAULT_ACTIVITY_POINTS_PRICE_COLOR = 9032648;
  _disposed = false;
  _bundleDiscountFlatPriceSteps = [];
  _bundleDiscountHighestFlatPriceStep = 0;
  _productBitmapWrappers = new Map();
  _spinnerValueChangedTracked = false;
  _bundlesInfoShownTracked = false;
  _discountShownTracked = false;
  _vipBenefitsWindow = null;
  get disposed() {
    return this._disposed;
  }
  get bundleDiscountFlatPriceSteps() {
    return this._bundleDiscountFlatPriceSteps;
  }
  get bundleDiscountHighestFlatPriceStep() {
    return this._bundleDiscountHighestFlatPriceStep;
  }
  dispose() {
    if (!this._disposed) {
      this._vipBenefitsWindow?.dispose();
      this._vipBenefitsWindow = null;
      this._catalog = null;
      this._productBitmapWrappers.clear();
      this._disposed = true;
    }
  }
  createWindow(assetName, layer = 1, map = null) {
    if (this._catalog?.windowManager == null || this._catalog.assets == null) return null;
    let windowAsset = this._catalog.assets.getAssetByName(assetName);
    if (windowAsset?.content == null) return null;
    let builtWindow = this._catalog.windowManager.buildFromXML(windowAsset.content, layer, map);
    let windowContainer = builtWindow;
    if (windowContainer != null) {
      let bitmapWindows = [];
      windowContainer.groupChildrenWithTag("bitmap", bitmapWindows, -1);
      for (let bitmapWindow of bitmapWindows) {
        let bitmapWrapper = bitmapWindow;
        if (bitmapWrapper != null) {
          bitmapWrapper.disposesBitmap = false;
          this.setCatalogItemImage(bitmapWrapper, bitmapWrapper.bitmapAssetName);
        }
      }
    }
    return builtWindow;
  }
  showPriceInContainer(container, unknownIHabboCatalog1, quantity = 1, useSeasonalCurrency = false, isCombo = false) {
    if (unknownIHabboCatalog1 == null) return;
    let priceArray = this.getPriceArray(unknownIHabboCatalog1, quantity, useSeasonalCurrency);
    this.renderPriceInContainer(container, priceArray, useSeasonalCurrency, isCombo, false);
  }
  showPriceOnProduct(
    unknownIHabboCatalog1,
    productContainer,
    priceWindow,
    fallbackAnchor,
    offsetX,
    alignTop,
    offsetY,
    useSeasonalCurrency = false,
    isCombo = false,
  ) {
    if (priceWindow != null) {
      productContainer.removeChild(priceWindow);
      priceWindow.dispose();
    }
    if (
      this._catalog?.catalogType === "BUILDERS_CLUB" ||
      ((priceWindow = this.createWindow("priceDisplayWidget")), priceWindow == null)
    )
      return null;
    productContainer.addChild(priceWindow);
    let priceBoxNew = productContainer.findChildByName("price_box_new");
    if (priceBoxNew != null) {
      this.showPriceInContainer(priceBoxNew, unknownIHabboCatalog1, 1, useSeasonalCurrency, isCombo);
      let anchorWindow = productContainer.findChildByName("room_canvas_container");
      if (anchorWindow == null) {
        anchorWindow = fallbackAnchor;
      }
      if (anchorWindow != null) {
        priceWindow.x = anchorWindow.x + anchorWindow.width + offsetX - priceWindow.width;
        if (alignTop) {
          priceWindow.y = anchorWindow.y + offsetY;
        } else {
          priceWindow.y = anchorWindow.y + anchorWindow.height - (priceWindow.height + offsetY);
        }
      }
      if (unknownIHabboCatalog1.priceInActivityPoints === 0) {
        priceWindow.color = 14992765;
      }
      if (unknownIHabboCatalog1.priceInCredits === 0) {
        if (unknownIHabboCatalog1.activityPointType === ActivityPointTypeEnum.DUCKET) {
          priceWindow.color = 11257559;
        } else {
          if (ActivityPointTypeEnum.isSeasonal(unknownIHabboCatalog1.activityPointType)) {
            priceWindow.color = this.getSeasonalCurrencyPriceColor(unknownIHabboCatalog1.activityPointType);
          } else {
            priceWindow.color = HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR;
          }
        }
      }
      if (unknownIHabboCatalog1.priceInSilver > 0) {
        priceWindow.color = 15790320;
      }
    }
    return priceWindow;
  }
  getSeasonalCurrencyPriceColor(activityPointType) {
    if (!ActivityPointTypeEnum.isSeasonal(activityPointType))
      return HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR;
    let property = this._catalog?.getProperty(`seasonalcurrency.id.${activityPointType}`) ?? "";
    if (property === "") return HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR;
    let colorPreset = this._catalog?.getProperty(`seasonalcurrency.${property}.color`) ?? "";
    return colorPreset === ""
      ? HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR
      : ColorConverter.hexToUint(this._catalog?.getProperty(`seasonalcurrency.preset.${colorPreset}.border`) ?? "");
  }
  showExtraOnProduct(productCategory, extraId, productWindow, offsetX, offsetY, alignTop = true, alignLeft = true) {
    let badgeWindow = productWindow.findChildByName(HabboCatalogUtils.DYNAMIC_BADGE_NAME);
    if (badgeWindow == null) {
      badgeWindow = this.createWindow("badgeDisplayWidget");
      if (badgeWindow == null) return;
      badgeWindow.name = HabboCatalogUtils.DYNAMIC_BADGE_NAME;
    }
    let assetImage = badgeWindow.findChildByName("asset_image");
    let badgeImage = badgeWindow.findChildByName("badge_image");
    let widget = badgeImage?.widget;
    let chatStyle = badgeWindow.findChildByName("chat_style");
    if (productCategory === ProductCategoryEnum.CHAT_STYLE) {
      if (assetImage != null) {
        assetImage.assetUri = "catalogue_chatstyle_background";
      }
      if (badgeImage != null) {
        badgeImage.visible = false;
      }
      if (chatStyle != null) {
        chatStyle.visible = true;
        let chatStyleBitmap =
          this._catalog?.freeFlowChat?.chatStyleLibrary
            ?.getStyle(Number.parseInt(extraId, 10))
            ?.selectorPreview?.clone() ?? null;
        chatStyle.bitmap = chatStyleBitmap;
      }
    } else if (productCategory === ProductCategoryEnum.BADGE) {
      if (assetImage != null) {
        assetImage.assetUri = "catalogue_badge_background";
      }
      if (badgeImage != null) {
        badgeImage.visible = true;
      }
      if (chatStyle != null) {
        chatStyle.visible = false;
      }
      if (widget != null) {
        widget.badgeId = extraId;
      }
    }
    if (assetImage != null) {
      badgeWindow.width = assetImage.width;
      badgeWindow.height = assetImage.height;
    }
    if (!productWindow.windowIsChild(badgeWindow)) {
      productWindow.addChild(badgeWindow);
    }
    badgeWindow.x = alignLeft ? offsetX : productWindow.width - badgeWindow.width - offsetX;
    badgeWindow.y = alignTop ? offsetY : productWindow.height - badgeWindow.height - offsetY;
  }
  hideExtraFromProduct(productWindow) {
    let badgeWindow = productWindow.findChildByName(HabboCatalogUtils.DYNAMIC_BADGE_NAME);
    if (badgeWindow != null) {
      productWindow.removeChild(badgeWindow)?.dispose();
    }
  }
  showAssetImageAsBadgeOnProduct(assetUri, productWindow, offsetX, offsetY, alignTop = true, alignLeft = true) {
    let badgeWindow = productWindow.findChildByName(HabboCatalogUtils.DYNAMIC_BADGE_NAME);
    if (badgeWindow == null) {
      badgeWindow = this.createWindow("badgeDisplayWidget");
      if (badgeWindow == null) return;
      badgeWindow.name = HabboCatalogUtils.DYNAMIC_BADGE_NAME;
    }
    let chatStyle = badgeWindow.findChildByName("chat_style");
    let badgeImage = badgeWindow.findChildByName("badge_image");
    if (chatStyle != null) {
      chatStyle.visible = false;
    }
    if (badgeImage != null) {
      badgeImage.visible = false;
    }
    let badgeImageElement = badgeWindow.findChildByName("badge_image");
    if (badgeImageElement != null) {
      badgeImageElement.assetUri = assetUri;
      badgeWindow.width = badgeImageElement.width;
      badgeWindow.height = badgeImageElement.height;
    }
    if (!productWindow.windowIsChild(badgeWindow)) {
      productWindow.addChild(badgeWindow);
    }
    badgeWindow.x = alignLeft ? offsetX : productWindow.width - badgeWindow.width - offsetX;
    badgeWindow.y = alignTop ? offsetY : productWindow.height - badgeWindow.height - offsetY;
  }
  openLink(url) {
    if (url !== "") {
      this._catalog?.windowManager.alert(
        "${catalog.alert.external.link.title}",
        "${catalog.alert.external.link.desc}",
        0,
        this.onExternalLinkAlertClose,
      );
      HabboWebTools.openWebPage(url, "habboMain");
    }
  }
  calculateBundlePrice(isBundle, unitPrice, quantity) {
    return unitPrice * quantity;
  }
  resolveBundleDiscountFlatPriceSteps() {
    this._bundleDiscountFlatPriceSteps = [];
    this._bundleDiscountHighestFlatPriceStep = 0;
    for (let i = 0; i < 99; i++) {
      let currentPrice = this.calculateBundlePrice(true, 1, i);
      let nextPrice = this.calculateBundlePrice(true, 1, i + 1);
      if (currentPrice === nextPrice) {
        this._bundleDiscountFlatPriceSteps.push(i);
        this._bundleDiscountHighestFlatPriceStep = i;
      }
    }
  }
  spinnerValueChangedEventTrack() {
    if (!this._spinnerValueChangedTracked) {
      HabboTracking.getInstance().trackEventLog("Catalog", "spinnerValueChanged", "client.bundle.discounts");
      this._spinnerValueChangedTracked = true;
    }
  }
  bundlesInfoShownEventTrack() {
    if (!this._bundlesInfoShownTracked) {
      HabboTracking.getInstance().trackEventLog("Catalog", "bundlesInfoOpened", "client.bundle.discounts");
      this._bundlesInfoShownTracked = true;
    }
  }
  discountShownEventTrack() {
    if (!this._discountShownTracked) {
      HabboTracking.getInstance().trackEventLog("Catalog", "discountItemShown", "client.bundle.discounts");
      this._discountShownTracked = true;
    }
  }
  displayProductIcon(productType, typeId, bitmapWrapperController) {
    if (this._catalog == null) return;
    let iconResult = null;
    switch (productType) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        iconResult = this._catalog.roomEngine?.getFurnitureIcon(typeId, this) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        iconResult = this._catalog.roomEngine?.getWallItemIcon(typeId, this) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_EFFECT:
        bitmapWrapperController.bitmap = this._catalog.getPixelEffectIcon(typeId);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CLUB:
        bitmapWrapperController.bitmap = this._catalog.getSubscriptionProductIcon(typeId);
        break;
      default:
        break;
    }
    if (iconResult != null && ((bitmapWrapperController.bitmap = iconResult.data), iconResult.id > 0)) {
      let wrappers = this._productBitmapWrappers.get(iconResult.id) ?? [];
      wrappers.push(bitmapWrapperController);
      this._productBitmapWrappers.set(iconResult.id, wrappers);
    }
  }
  imageReady(imageId, bitmapData) {
    let wrappers = this._productBitmapWrappers.get(imageId);
    this._productBitmapWrappers.delete(imageId);
    let applied = false;
    for (let wrapper of wrappers ?? [])
      if (!wrapper.disposed) {
        wrapper.bitmap = bitmapData;
        applied = true;
      }
    if (!applied) {
      bitmapData.dispose();
    }
  }
  imageFailed(imageId) {
    this._productBitmapWrappers.delete(imageId);
  }
  setCatalogItemImage(bitmapWrapperController, assetName) {
    if (bitmapWrapperController == null) return;
    let content = this._catalog?.assets.getAssetByName(assetName)?.content;
    if (content == null) return;
    if (bitmapWrapperController.bitmap != null) {
      bitmapWrapperController.bitmap.dispose();
      bitmapWrapperController.bitmap = null;
    }
    if (bitmapWrapperController.bitmap == null) {
      bitmapWrapperController.bitmap = new BitmapData(
        bitmapWrapperController.width,
        bitmapWrapperController.height,
        true,
        0,
      );
    }
    let offsetX = (bitmapWrapperController.width - content.width) * 0.5;
    let offsetY = (bitmapWrapperController.height - content.height) * 0.5;
    bitmapWrapperController.bitmap.draw(content, new FlashMatrix(1, 0, 0, 1, offsetX, offsetY));
  }
  getPriceMap(unknownIHabboCatalog1, quantity) {
    let habboMap = new HabboMap();
    if (unknownIHabboCatalog1.priceInCredits > 0) {
      habboMap.add(HabboCatalogUtils.PRICE_CREDIT, {
        amount: this.calculateBundlePrice(
          unknownIHabboCatalog1.bundlePurchaseAllowed,
          unknownIHabboCatalog1.priceInCredits,
          quantity,
        ),
      });
    }
    if (unknownIHabboCatalog1.priceInActivityPoints > 0) {
      habboMap.add(HabboCatalogUtils.PRICE_ACTIVITY_POINT, {
        amount: this.calculateBundlePrice(
          unknownIHabboCatalog1.bundlePurchaseAllowed,
          unknownIHabboCatalog1.priceInActivityPoints,
          quantity,
        ),
        activityPointType: unknownIHabboCatalog1.activityPointType,
      });
    }
    if (unknownIHabboCatalog1.priceInSilver > 0) {
      habboMap.add(HabboCatalogUtils.PRICE_SILVER, { amount: unknownIHabboCatalog1.priceInSilver });
    }
    if (habboMap.length === 0) {
      habboMap.add(HabboCatalogUtils.PRICE_CREDIT, { amount: 0 });
    }
    return habboMap;
  }
  getDiscountItemsCount(quantity) {
    return (
      this.getBasicBundleDiscountSize(quantity) +
      this.getBonusBundleDiscountSize(quantity) +
      this.getThresholdBundleDiscountSize(quantity)
    );
  }
  showVipBenefits() {
    if (this._catalog != null) {
      if (this._catalog.getBoolean("catalog.vip.benefits.enabled")) {
        if (this._vipBenefitsWindow == null || this._vipBenefitsWindow.disposed) {
          this._vipBenefitsWindow = new VipBenefitsWindow(this._catalog);
        }
        return;
      }
      this.openLink(this._catalog.getProperty("link.format.club"));
    }
  }
  static buildersClub(productCode) {
    return isBuildersClubProductCode(productCode);
  }
  static replaceCenteredImage(bitmapWrapperController, bitmapData, sourceRect = null) {
    if (bitmapWrapperController.bitmap == null) {
      bitmapWrapperController.bitmap = new BitmapData(
        bitmapWrapperController.width,
        bitmapWrapperController.height,
        true,
        0,
      );
    } else {
      bitmapWrapperController.bitmap.fillRect(bitmapWrapperController.bitmap.rect, 0);
    }
    let bitmap = bitmapWrapperController.bitmap;
    let copyRect = sourceRect ?? bitmapData.rect;
    bitmap.copyPixels(
      bitmapData,
      copyRect,
      new FlashPoint((bitmap.width - copyRect.width) / 2, (bitmap.height - copyRect.height) / 2),
      null,
      null,
      true,
    );
    bitmapWrapperController.invalidate();
  }
  onExternalLinkAlertClose = __name((...args) => {
    (args[0] ?? null)?.dispose?.();
  }, "onExternalLinkAlertClose");
  renderPriceInContainer(container, prices, useSeasonalCurrency, isCombo, hideAmount) {
    let priceContainer = this.createPriceContainer(container);
    if (priceContainer == null) return;
    let index = 0;
    for (; index < prices.length; index++)
      this.renderPriceItem(priceContainer, index, prices[index], useSeasonalCurrency, isCombo, hideAmount);
    let keptListItems = index * 2 + 2;
    for (; priceContainer.numListItems > keptListItems;) priceContainer.removeListItemAt(keptListItems - 1)?.dispose();
    container.addChild(priceContainer);
  }
  renderPriceItem(itemListWindow, index, price, unit, prices, hideAmount) {
    let amountItem = itemListWindow.getListItemByName(`amount_${index}`);
    let unitItem = itemListWindow.getListItemByName(`unit_${index}`);
    if (!(amountItem == null || unitItem == null)) {
      amountItem.text = hideAmount ? "" : `${index > 0 ? "+ " : ""}${price.amount}`;
      unitItem.style = ActivityPointTypeEnum.getIconStyleFor(price.unit, this._catalog, true, prices);
      unitItem.width = unit && prices ? 53 : 22;
      unitItem.fitToSize();
    }
  }
  createPriceContainer(parent) {
    let window = this.createWindow("price_display");
    if (parent == null || window == null) return null;
    for (; parent.numChildren > 0;) parent.removeChildAt(0)?.dispose();
    return window;
  }
  getPriceArray(unknownIHabboCatalog1, quantity, useSeasonalCurrency) {
    let unit = -1;
    let prices = [];
    if (unknownIHabboCatalog1.priceInCredits > 0) {
      unit = useSeasonalCurrency ? (this._catalog?.getSeasonalCurrencyActivityPointType() ?? -1) : -1;
      prices.push({
        amount: this.calculateBundlePrice(
          unknownIHabboCatalog1.bundlePurchaseAllowed,
          unknownIHabboCatalog1.priceInCredits,
          quantity,
        ),
        unit,
      });
    }
    if (unknownIHabboCatalog1.priceInActivityPoints > 0) {
      prices.push({
        amount: this.calculateBundlePrice(
          unknownIHabboCatalog1.bundlePurchaseAllowed,
          unknownIHabboCatalog1.priceInActivityPoints,
          quantity,
        ),
        unit: unknownIHabboCatalog1.activityPointType,
      });
    }
    if (unknownIHabboCatalog1.priceInSilver > 0) {
      prices.push({ amount: unknownIHabboCatalog1.priceInSilver, unit: ActivityPointTypeEnum.SILVER });
    }
    if (unknownIHabboCatalog1.priceInEmerald > 0) {
      prices.push({ amount: unknownIHabboCatalog1.priceInEmerald, unit: ActivityPointTypeEnum.EMERALD });
    }
    if (prices.length === 0) {
      prices.push({ amount: 0, unit: -1 });
    }
    return prices;
  }
  getBasicBundleDiscountSize(quantity) {
    let bundleDiscountRuleset = this._catalog?.bundleDiscountRuleset ?? null;
    return bundleDiscountRuleset == null || bundleDiscountRuleset.bundleSize <= 0
      ? 0
      : Math.floor(quantity / bundleDiscountRuleset.bundleSize) * bundleDiscountRuleset.bundleDiscountSize;
  }
  getBonusBundleDiscountSize(quantity) {
    let bundleDiscountRuleset = this._catalog?.bundleDiscountRuleset ?? null;
    if (bundleDiscountRuleset == null || bundleDiscountRuleset.bundleSize <= 0) return 0;
    let bonusCount = 0;
    let bundleCount = Math.floor(quantity / bundleDiscountRuleset.bundleSize);
    if (bundleCount >= bundleDiscountRuleset.bonusThreshold) {
      if (quantity % bundleDiscountRuleset.bundleSize === bundleDiscountRuleset.bundleSize - 1) {
        bonusCount++;
      }
      bonusCount += bundleCount - bundleDiscountRuleset.bonusThreshold;
    }
    return bonusCount;
  }
  getThresholdBundleDiscountSize(quantity) {
    let bundleDiscountRuleset = this._catalog?.bundleDiscountRuleset ?? null;
    let count = 0;
    if (bundleDiscountRuleset != null)
      for (let threshold of bundleDiscountRuleset.additionalBonusDiscountThresholdQuantities)
        if (quantity >= threshold) {
          count++;
        }
    return count;
  }
};
