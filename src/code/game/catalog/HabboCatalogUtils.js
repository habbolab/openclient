var HabboCatalogUtils = class HabboCatalogUtils {
  constructor(e) {
    this._catalog = e;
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
  createWindow(e, t = 1, r = null) {
    if (this._catalog?.windowManager == null || this._catalog.assets == null) return null;
    let a = this._catalog.assets.getAssetByName(e);
    if (a?.content == null) return null;
    let s = this._catalog.windowManager.buildFromXML(a.content, t, r);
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
  showPriceInContainer(e, t, r = 1, a = false, s = false) {
    if (t == null) return;
    let o = this.getPriceArray(t, r, a);
    this.renderPriceInContainer(e, o, a, s, false);
  }
  showPriceOnProduct(e, t, r, a, s, o, d, c = false, f = false) {
    if (r != null) {
      t.removeChild(r);
      r.dispose();
    }
    if (this._catalog?.catalogType === "BUILDERS_CLUB" || ((r = this.createWindow("priceDisplayWidget")), r == null))
      return null;
    t.addChild(r);
    let l = t.findChildByName("price_box_new");
    if (l != null) {
      this.showPriceInContainer(l, e, 1, c, f);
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
      if (e.priceInActivityPoints === 0) {
        r.color = 14992765;
      }
      if (e.priceInCredits === 0) {
        if (e.activityPointType === ActivityPointTypeEnum.DUCKET) {
          r.color = 11257559;
        } else {
          if (ActivityPointTypeEnum.isSeasonal(e.activityPointType)) {
            r.color = this.getSeasonalCurrencyPriceColor(e.activityPointType);
          } else {
            r.color = HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR;
          }
        }
      }
      if (e.priceInSilver > 0) {
        r.color = 15790320;
      }
    }
    return r;
  }
  getSeasonalCurrencyPriceColor(e) {
    if (!ActivityPointTypeEnum.isSeasonal(e)) return HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR;
    let t = this._catalog?.getProperty(`seasonalcurrency.id.${e}`) ?? "";
    if (t === "") return HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR;
    let r = this._catalog?.getProperty(`seasonalcurrency.${t}.color`) ?? "";
    return r === ""
      ? HabboCatalogUtils.DEFAULT_ACTIVITY_POINTS_PRICE_COLOR
      : ColorConverter.hexToUint(this._catalog?.getProperty(`seasonalcurrency.preset.${r}.border`) ?? "");
  }
  showExtraOnProduct(e, t, r, a, s, o = true, d = true) {
    let c = r.findChildByName(HabboCatalogUtils.DYNAMIC_BADGE_NAME);
    if (c == null) {
      c = this.createWindow("badgeDisplayWidget");
      if (c == null) return;
      c.name = HabboCatalogUtils.DYNAMIC_BADGE_NAME;
    }
    let f = c.findChildByName("asset_image");
    let l = c.findChildByName("badge_image");
    let b = l?.widget;
    let _ = c.findChildByName("chat_style");
    if (e === ProductCategoryEnum.CHAT_STYLE) {
      if (f != null) {
        f.assetUri = "catalogue_chatstyle_background";
      }
      if (l != null) {
        l.visible = false;
      }
      if (_ != null) {
        _.visible = true;
        let u =
          this._catalog?.freeFlowChat?.chatStyleLibrary?.getStyle(Number.parseInt(t, 10))?.selectorPreview?.clone() ??
          null;
        _.bitmap = u;
      }
    } else if (e === ProductCategoryEnum.BADGE) {
      if (f != null) {
        f.assetUri = "catalogue_badge_background";
      }
      if (l != null) {
        l.visible = true;
      }
      if (_ != null) {
        _.visible = false;
      }
      if (b != null) {
        b.badgeId = t;
      }
    }
    if (f != null) {
      c.width = f.width;
      c.height = f.height;
    }
    if (!r.windowIsChild(c)) {
      r.addChild(c);
    }
    c.x = d ? a : r.width - c.width - a;
    c.y = o ? s : r.height - c.height - s;
  }
  hideExtraFromProduct(e) {
    let t = e.findChildByName(HabboCatalogUtils.DYNAMIC_BADGE_NAME);
    if (t != null) {
      e.removeChild(t)?.dispose();
    }
  }
  showAssetImageAsBadgeOnProduct(e, t, r, a, s = true, o = true) {
    let d = t.findChildByName(HabboCatalogUtils.DYNAMIC_BADGE_NAME);
    if (d == null) {
      d = this.createWindow("badgeDisplayWidget");
      if (d == null) return;
      d.name = HabboCatalogUtils.DYNAMIC_BADGE_NAME;
    }
    let c = d.findChildByName("chat_style");
    let f = d.findChildByName("badge_image");
    if (c != null) {
      c.visible = false;
    }
    if (f != null) {
      f.visible = false;
    }
    let l = d.findChildByName("badge_image");
    if (l != null) {
      l.assetUri = e;
      d.width = l.width;
      d.height = l.height;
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
    for (let e = 0; e < 99; e++) {
      let t = this.calculateBundlePrice(true, 1, e);
      let r = this.calculateBundlePrice(true, 1, e + 1);
      if (t === r) {
        this._bundleDiscountFlatPriceSteps.push(e);
        this._bundleDiscountHighestFlatPriceStep = e;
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
  displayProductIcon(e, t, r) {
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
        r.bitmap = this._catalog.getPixelEffectIcon(t);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CLUB:
        r.bitmap = this._catalog.getSubscriptionProductIcon(t);
        break;
      default:
        break;
    }
    if (a != null && ((r.bitmap = a.data), a.id > 0)) {
      let s = this._productBitmapWrappers.get(a.id) ?? [];
      s.push(r);
      this._productBitmapWrappers.set(a.id, s);
    }
  }
  imageReady(e, t) {
    let r = this._productBitmapWrappers.get(e);
    this._productBitmapWrappers.delete(e);
    let a = false;
    for (let s of r ?? [])
      if (!s.disposed) {
        s.bitmap = t;
        a = true;
      }
    if (!a) {
      t.dispose();
    }
  }
  imageFailed(e) {
    this._productBitmapWrappers.delete(e);
  }
  setCatalogItemImage(e, t) {
    if (e == null) return;
    let a = this._catalog?.assets.getAssetByName(t)?.content;
    if (a == null) return;
    if (e.bitmap != null) {
      e.bitmap.dispose();
      e.bitmap = null;
    }
    if (e.bitmap == null) {
      e.bitmap = new BitmapData(e.width, e.height, true, 0);
    }
    let s = (e.width - a.width) * 0.5;
    let o = (e.height - a.height) * 0.5;
    e.bitmap.draw(a, new FlashMatrix(1, 0, 0, 1, s, o));
  }
  getPriceMap(e, t) {
    let r = new HabboMap();
    if (e.priceInCredits > 0) {
      r.add(HabboCatalogUtils.PRICE_CREDIT, {
        amount: this.calculateBundlePrice(e.bundlePurchaseAllowed, e.priceInCredits, t),
      });
    }
    if (e.priceInActivityPoints > 0) {
      r.add(HabboCatalogUtils.PRICE_ACTIVITY_POINT, {
        amount: this.calculateBundlePrice(e.bundlePurchaseAllowed, e.priceInActivityPoints, t),
        activityPointType: e.activityPointType,
      });
    }
    if (e.priceInSilver > 0) {
      r.add(HabboCatalogUtils.PRICE_SILVER, { amount: e.priceInSilver });
    }
    if (r.length === 0) {
      r.add(HabboCatalogUtils.PRICE_CREDIT, { amount: 0 });
    }
    return r;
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
  static replaceCenteredImage(e, t, r = null) {
    if (e.bitmap == null) {
      e.bitmap = new BitmapData(e.width, e.height, true, 0);
    } else {
      e.bitmap.fillRect(e.bitmap.rect, 0);
    }
    let a = e.bitmap;
    let s = r ?? t.rect;
    a.copyPixels(t, s, new FlashPoint((a.width - s.width) / 2, (a.height - s.height) / 2), null, null, true);
    e.invalidate();
  }
  onExternalLinkAlertClose = __name((...e) => {
    (e[0] ?? null)?.dispose?.();
  }, "onExternalLinkAlertClose");
  renderPriceInContainer(e, t, r, a, s) {
    let o = this.createPriceContainer(e);
    if (o == null) return;
    let d = 0;
    for (; d < t.length; d++) this.renderPriceItem(o, d, t[d], r, a, s);
    let c = d * 2 + 2;
    for (; o.numListItems > c;) o.removeListItemAt(c - 1)?.dispose();
    e.addChild(o);
  }
  renderPriceItem(e, t, r, a, s, o) {
    let d = e.getListItemByName(`amount_${t}`);
    let c = e.getListItemByName(`unit_${t}`);
    if (!(d == null || c == null)) {
      d.text = o ? "" : `${t > 0 ? "+ " : ""}${r.amount}`;
      c.style = ActivityPointTypeEnum.getIconStyleFor(r.unit, this._catalog, true, s);
      c.width = a && s ? 53 : 22;
      c.fitToSize();
    }
  }
  createPriceContainer(e) {
    let t = this.createWindow("price_display");
    if (e == null || t == null) return null;
    for (; e.numChildren > 0;) e.removeChildAt(0)?.dispose();
    return t;
  }
  getPriceArray(e, t, r) {
    let a = -1;
    let s = [];
    if (e.priceInCredits > 0) {
      a = r ? (this._catalog?.getSeasonalCurrencyActivityPointType() ?? -1) : -1;
      s.push({ amount: this.calculateBundlePrice(e.bundlePurchaseAllowed, e.priceInCredits, t), unit: a });
    }
    if (e.priceInActivityPoints > 0) {
      s.push({
        amount: this.calculateBundlePrice(e.bundlePurchaseAllowed, e.priceInActivityPoints, t),
        unit: e.activityPointType,
      });
    }
    if (e.priceInSilver > 0) {
      s.push({ amount: e.priceInSilver, unit: ActivityPointTypeEnum.SILVER });
    }
    if (e.priceInEmerald > 0) {
      s.push({ amount: e.priceInEmerald, unit: ActivityPointTypeEnum.EMERALD });
    }
    if (s.length === 0) {
      s.push({ amount: 0, unit: -1 });
    }
    return s;
  }
  getBasicBundleDiscountSize(e) {
    let t = this._catalog?.bundleDiscountRuleset ?? null;
    return t == null || t.bundleSize <= 0 ? 0 : Math.floor(e / t.bundleSize) * t.bundleDiscountSize;
  }
  getBonusBundleDiscountSize(e) {
    let t = this._catalog?.bundleDiscountRuleset ?? null;
    if (t == null || t.bundleSize <= 0) return 0;
    let r = 0;
    let a = Math.floor(e / t.bundleSize);
    if (a >= t.bonusThreshold) {
      if (e % t.bundleSize === t.bundleSize - 1) {
        r++;
      }
      r += a - t.bonusThreshold;
    }
    return r;
  }
  getThresholdBundleDiscountSize(e) {
    let t = this._catalog?.bundleDiscountRuleset ?? null;
    let r = 0;
    if (t != null)
      for (let a of t.additionalBonusDiscountThresholdQuantities)
        if (e >= a) {
          r++;
        }
    return r;
  }
};
