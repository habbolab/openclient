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
  createWindow(e, t = 1, map = null) {
    if (this._catalog?.windowManager == null || this._catalog.assets == null) return null;
    let assetByName = this._catalog.assets.getAssetByName(e);
    if (assetByName?.content == null) return null;
    let s = this._catalog.windowManager.buildFromXML(assetByName.content, t, map);
    let o = s;
    if (o != null) {
      let d = [];
      o.groupChildrenWithTag("bitmap", d, -1);
      for (let c of d) {
        let f = c;
        if (f != null) {
          f.disposesBitmap = false;
          this.setCatalogItemImage(f, f.bitmapAssetName);
        }
      }
    }
    return s;
  }
  showPriceInContainer(e, unknownIHabboCatalog1, r = 1, a = false, s = false) {
    if (unknownIHabboCatalog1 == null) return;
    let priceArray = this.getPriceArray(unknownIHabboCatalog1, r, a);
    this.renderPriceInContainer(e, priceArray, a, s, false);
  }
  showPriceOnProduct(unknownIHabboCatalog1, t, r, a, s, o, d, c = false, f = false) {
    if (r != null) {
      t.removeChild(r);
      r.dispose();
    }
    if (this._catalog?.catalogType === "BUILDERS_CLUB" || ((r = this.createWindow("priceDisplayWidget")), r == null))
      return null;
    t.addChild(r);
    let childByName = t.findChildByName("price_box_new");
    if (childByName != null) {
      this.showPriceInContainer(childByName, unknownIHabboCatalog1, 1, c, f);
      let b = t.findChildByName("room_canvas_container");
      if (b == null) {
        b = a;
      }
      if (b != null) {
        r.x = b.x + b.width + s - r.width;
        if (o) {
          r.y = b.y + d;
        } else {
          r.y = b.y + b.height - (r.height + d);
        }
      }
      if (unknownIHabboCatalog1.priceInActivityPoints === 0) {
        r.color = 14992765;
      }
      if (unknownIHabboCatalog1.priceInCredits === 0) {
        if (unknownIHabboCatalog1.activityPointType === ActivityPointTypeEnum.DUCKET) {
          r.color = 11257559;
        } else {
          if (ActivityPointTypeEnum.isSeasonal(unknownIHabboCatalog1.activityPointType)) {
            r.color = this.getSeasonalCurrencyPriceColor(unknownIHabboCatalog1.activityPointType);
          } else {
            r.color = HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR;
          }
        }
      }
      if (unknownIHabboCatalog1.priceInSilver > 0) {
        r.color = 15790320;
      }
    }
    return r;
  }
  getSeasonalCurrencyPriceColor(e) {
    if (!ActivityPointTypeEnum.isSeasonal(e)) return HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR;
    let property = this._catalog?.getProperty(`seasonalcurrency.id.${e}`) ?? "";
    if (property === "") return HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR;
    let property2 = this._catalog?.getProperty(`seasonalcurrency.${property}.color`) ?? "";
    return property2 === ""
      ? HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR
      : ColorConverter.hexToUint(this._catalog?.getProperty(`seasonalcurrency.preset.${property2}.border`) ?? "");
  }
  showExtraOnProduct(e, t, r, a, s, o = true, d = true) {
    let c = r.findChildByName(HabboCatalogUtils.DYNAMIC_BADGE_NAME);
    if (c == null) {
      c = this.createWindow("badgeDisplayWidget");
      if (c == null) return;
      c.name = HabboCatalogUtils.DYNAMIC_BADGE_NAME;
    }
    let childByName = c.findChildByName("asset_image");
    let childByName2 = c.findChildByName("badge_image");
    let widget = childByName2?.widget;
    let childByName3 = c.findChildByName("chat_style");
    if (e === ProductCategoryEnum.CHAT_STYLE) {
      if (childByName != null) {
        childByName.assetUri = "catalogue_chatstyle_background";
      }
      if (childByName2 != null) {
        childByName2.visible = false;
      }
      if (childByName3 != null) {
        childByName3.visible = true;
        let u =
          this._catalog?.freeFlowChat?.chatStyleLibrary?.getStyle(Number.parseInt(t, 10))?.selectorPreview?.clone() ??
          null;
        childByName3.bitmap = u;
      }
    } else if (e === ProductCategoryEnum.BADGE) {
      if (childByName != null) {
        childByName.assetUri = "catalogue_badge_background";
      }
      if (childByName2 != null) {
        childByName2.visible = true;
      }
      if (childByName3 != null) {
        childByName3.visible = false;
      }
      if (widget != null) {
        widget.badgeId = t;
      }
    }
    if (childByName != null) {
      c.width = childByName.width;
      c.height = childByName.height;
    }
    if (!r.windowIsChild(c)) {
      r.addChild(c);
    }
    c.x = d ? a : r.width - c.width - a;
    c.y = o ? s : r.height - c.height - s;
  }
  hideExtraFromProduct(e) {
    let childByName = e.findChildByName(HabboCatalogUtils.DYNAMIC_BADGE_NAME);
    if (childByName != null) {
      e.removeChild(childByName)?.dispose();
    }
  }
  showAssetImageAsBadgeOnProduct(e, t, r, a, s = true, o = true) {
    let d = t.findChildByName(HabboCatalogUtils.DYNAMIC_BADGE_NAME);
    if (d == null) {
      d = this.createWindow("badgeDisplayWidget");
      if (d == null) return;
      d.name = HabboCatalogUtils.DYNAMIC_BADGE_NAME;
    }
    let childByName = d.findChildByName("chat_style");
    let childByName2 = d.findChildByName("badge_image");
    if (childByName != null) {
      childByName.visible = false;
    }
    if (childByName2 != null) {
      childByName2.visible = false;
    }
    let childByName3 = d.findChildByName("badge_image");
    if (childByName3 != null) {
      childByName3.assetUri = e;
      d.width = childByName3.width;
      d.height = childByName3.height;
    }
    if (!t.windowIsChild(d)) {
      t.addChild(d);
    }
    d.x = o ? r : t.width - d.width - r;
    d.y = s ? a : t.height - d.height - a;
  }
  openLink(e) {
    if (e !== "") {
      this._catalog?.windowManager.alert(
        "${catalog.alert.external.link.title}",
        "${catalog.alert.external.link.desc}",
        0,
        this.onExternalLinkAlertClose,
      );
      HabboWebTools.openWebPage(e, "habboMain");
    }
  }
  calculateBundlePrice(e, t, r) {
    return t * r;
  }
  resolveBundleDiscountFlatPriceSteps() {
    this._bundleDiscountFlatPriceSteps = [];
    this._bundleDiscountHighestFlatPriceStep = 0;
    for (let i = 0; i < 99; i++) {
      let t = this.calculateBundlePrice(true, 1, i);
      let r = this.calculateBundlePrice(true, 1, i + 1);
      if (t === r) {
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
  displayProductIcon(e, t, bitmapWrapperController) {
    if (this._catalog == null) return;
    let a = null;
    switch (e) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        a = this._catalog.roomEngine?.getFurnitureIcon(t, this) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        a = this._catalog.roomEngine?.getWallItemIcon(t, this) ?? null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_EFFECT:
        bitmapWrapperController.bitmap = this._catalog.getPixelEffectIcon(t);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CLUB:
        bitmapWrapperController.bitmap = this._catalog.getSubscriptionProductIcon(t);
        break;
      default:
        break;
    }
    if (a != null && ((bitmapWrapperController.bitmap = a.data), a.id > 0)) {
      let s = this._productBitmapWrappers.get(a.id) ?? [];
      s.push(bitmapWrapperController);
      this._productBitmapWrappers.set(a.id, s);
    }
  }
  imageReady(e, bitmapData) {
    let r = this._productBitmapWrappers.get(e);
    this._productBitmapWrappers.delete(e);
    let a = false;
    for (let s of r ?? [])
      if (!s.disposed) {
        s.bitmap = bitmapData;
        a = true;
      }
    if (!a) {
      bitmapData.dispose();
    }
  }
  imageFailed(e) {
    this._productBitmapWrappers.delete(e);
  }
  setCatalogItemImage(bitmapWrapperController, t) {
    if (bitmapWrapperController == null) return;
    let content = this._catalog?.assets.getAssetByName(t)?.content;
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
    let s = (bitmapWrapperController.width - content.width) * 0.5;
    let o = (bitmapWrapperController.height - content.height) * 0.5;
    bitmapWrapperController.bitmap.draw(content, new FlashMatrix(1, 0, 0, 1, s, o));
  }
  getPriceMap(unknownIHabboCatalog1, t) {
    let habboMap = new HabboMap();
    if (unknownIHabboCatalog1.priceInCredits > 0) {
      habboMap.add(HabboCatalogUtils.PRICE_CREDIT, {
        amount: this.calculateBundlePrice(
          unknownIHabboCatalog1.bundlePurchaseAllowed,
          unknownIHabboCatalog1.priceInCredits,
          t,
        ),
      });
    }
    if (unknownIHabboCatalog1.priceInActivityPoints > 0) {
      habboMap.add(HabboCatalogUtils.PRICE_ACTIVITY_POINT, {
        amount: this.calculateBundlePrice(
          unknownIHabboCatalog1.bundlePurchaseAllowed,
          unknownIHabboCatalog1.priceInActivityPoints,
          t,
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
  getDiscountItemsCount(e) {
    return (
      this.getBasicBundleDiscountSize(e) + this.getBonusBundleDiscountSize(e) + this.getThresholdBundleDiscountSize(e)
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
  static buildersClub(e) {
    return isBuildersClubProductCode(e);
  }
  static replaceCenteredImage(bitmapWrapperController, bitmapData, r = null) {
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
    let s = r ?? bitmapData.rect;
    bitmap.copyPixels(
      bitmapData,
      s,
      new FlashPoint((bitmap.width - s.width) / 2, (bitmap.height - s.height) / 2),
      null,
      null,
      true,
    );
    bitmapWrapperController.invalidate();
  }
  onExternalLinkAlertClose = __name((...e) => {
    (e[0] ?? null)?.dispose?.();
  }, "onExternalLinkAlertClose");
  renderPriceInContainer(e, t, r, a, s) {
    let priceContainer = this.createPriceContainer(e);
    if (priceContainer == null) return;
    let d = 0;
    for (; d < t.length; d++) this.renderPriceItem(priceContainer, d, t[d], r, a, s);
    let c = d * 2 + 2;
    for (; priceContainer.numListItems > c;) priceContainer.removeListItemAt(c - 1)?.dispose();
    e.addChild(priceContainer);
  }
  renderPriceItem(itemListWindow, t, r, a, s, o) {
    let listItemByName = itemListWindow.getListItemByName(`amount_${t}`);
    let listItemByName2 = itemListWindow.getListItemByName(`unit_${t}`);
    if (!(listItemByName == null || listItemByName2 == null)) {
      listItemByName.text = o ? "" : `${t > 0 ? "+ " : ""}${r.amount}`;
      listItemByName2.style = ActivityPointTypeEnum.getIconStyleFor(r.unit, this._catalog, true, s);
      listItemByName2.width = a && s ? 53 : 22;
      listItemByName2.fitToSize();
    }
  }
  createPriceContainer(e) {
    let window = this.createWindow("price_display");
    if (e == null || window == null) return null;
    for (; e.numChildren > 0;) e.removeChildAt(0)?.dispose();
    return window;
  }
  getPriceArray(unknownIHabboCatalog1, t, r) {
    let a = -1;
    let s = [];
    if (unknownIHabboCatalog1.priceInCredits > 0) {
      a = r ? (this._catalog?.getSeasonalCurrencyActivityPointType() ?? -1) : -1;
      s.push({
        amount: this.calculateBundlePrice(
          unknownIHabboCatalog1.bundlePurchaseAllowed,
          unknownIHabboCatalog1.priceInCredits,
          t,
        ),
        unit: a,
      });
    }
    if (unknownIHabboCatalog1.priceInActivityPoints > 0) {
      s.push({
        amount: this.calculateBundlePrice(
          unknownIHabboCatalog1.bundlePurchaseAllowed,
          unknownIHabboCatalog1.priceInActivityPoints,
          t,
        ),
        unit: unknownIHabboCatalog1.activityPointType,
      });
    }
    if (unknownIHabboCatalog1.priceInSilver > 0) {
      s.push({ amount: unknownIHabboCatalog1.priceInSilver, unit: ActivityPointTypeEnum.SILVER });
    }
    if (unknownIHabboCatalog1.priceInEmerald > 0) {
      s.push({ amount: unknownIHabboCatalog1.priceInEmerald, unit: ActivityPointTypeEnum.EMERALD });
    }
    if (s.length === 0) {
      s.push({ amount: 0, unit: -1 });
    }
    return s;
  }
  getBasicBundleDiscountSize(e) {
    let bundleDiscountRuleset = this._catalog?.bundleDiscountRuleset ?? null;
    return bundleDiscountRuleset == null || bundleDiscountRuleset.bundleSize <= 0
      ? 0
      : Math.floor(e / bundleDiscountRuleset.bundleSize) * bundleDiscountRuleset.bundleDiscountSize;
  }
  getBonusBundleDiscountSize(e) {
    let bundleDiscountRuleset = this._catalog?.bundleDiscountRuleset ?? null;
    if (bundleDiscountRuleset == null || bundleDiscountRuleset.bundleSize <= 0) return 0;
    let r = 0;
    let a = Math.floor(e / bundleDiscountRuleset.bundleSize);
    if (a >= bundleDiscountRuleset.bonusThreshold) {
      if (e % bundleDiscountRuleset.bundleSize === bundleDiscountRuleset.bundleSize - 1) {
        r++;
      }
      r += a - bundleDiscountRuleset.bonusThreshold;
    }
    return r;
  }
  getThresholdBundleDiscountSize(e) {
    let bundleDiscountRuleset = this._catalog?.bundleDiscountRuleset ?? null;
    let r = 0;
    if (bundleDiscountRuleset != null)
      for (let a of bundleDiscountRuleset.additionalBonusDiscountThresholdQuantities)
        if (e >= a) {
          r++;
        }
    return r;
  }
};
