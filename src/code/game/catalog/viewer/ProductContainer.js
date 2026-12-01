var ProductContainer = class ProductContainer extends ProductGridItem {
  constructor(t, r, a) {
    super(a);
    this._offer = t;
    this._products = r;
  }
  static {
    __name(this, "ProductContainer");
  }
  static ELEMENT_TOTAL_PRICE_CONTAINER = "totalprice_container";
  static ELEMENT_AMOUNT_TEXT_LEFT = "amount_text_left";
  static ELEMENT_AMOUNT_TEXT_RIGHT = "amount_text_right";
  static ELEMENT_CURRENCY_INDICATOR_BITMAP_RIGHT = "currency_indicator_bitmap_right";
  get products() {
    return this._products;
  }
  get firstProduct() {
    if (this._products.length === 0) return null;
    if (this._products.length === 1) return this._products[0];
    if (
      this._products.length === 2 &&
      (this._products[0].productType === ProductTypeEnum.PRODUCT_TYPE_BADGE ||
        this._products[1].productType === ProductTypeEnum.PRODUCT_TYPE_BADGE)
    )
      return this._products[0].productType === ProductTypeEnum.PRODUCT_TYPE_BADGE
        ? this._products[1]
        : this._products[0];
    let t = Product.stripAddonProducts(this._products);
    return t.length > 0 ? t[0] : null;
  }
  get offer() {
    return this._offer;
  }
  dispose() {
    if (!this.disposed) {
      for (let t of this._products) t.dispose();
      this._products = [];
      super.dispose();
    }
  }
  get isLazy() {
    return false;
  }
  initProductIcon(t, r = null) {}
  set view(t) {
    super.view = t;
    if (this._view != null) {
      if (
        this.catalog != null &&
        ((this._offer.badgeCode != null && this._offer.badgeCode !== "") ||
          (this._offer.extraChatStyleCode != null && this._offer.extraChatStyleCode !== "")) &&
        (this._offer.productContainer?.products.length ?? 0) > 1
      )
        this.setAddOnIcon("catalog_icon_badge_included");
      else if ((this._offer.productContainer?.products.length ?? 0) === 2)
        for (let r of this._offer.productContainer?.products ?? [])
          if (
            r.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT &&
            r.productClassId === Product.EFFECT_CLASSID_NINJA_DISAPPEAR
          ) {
            this.setAddOnIcon("catalog_icon_ninja_effect_included");
          }
      this.setClubIconLevel(this._offer.clubLevel);
      if (this.catalog?.isDraggable(this._offer)) {
        this.setDraggable(true);
      }
    }
  }
  get view() {
    return super.view;
  }
  imageReady(t, r) {
    this.setIconImage(r, true);
  }
  imageFailed(t) {}
  setClubIconLevel(t) {
    if (this.view == null) return;
    let r = this.view.findChildByName("clubLevelIcon");
    if (r != null)
      switch (t) {
        case HabboClubLevelEnum.NO_CLUB:
          r.visible = false;
          break;
        case HabboClubLevelEnum.CLUB:
          r.visible = true;
          r.style = 11;
          r.x += 3;
          break;
        case HabboClubLevelEnum.VIP:
          r.visible = true;
          r.style = 12;
          break;
      }
  }
  avatarImageReady(t) {
    if (!this.disposed) {
      for (let r of this.products)
        if (r.productType === ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT && r.extraParam === t) {
          this.setIconImage(this.renderAvatarImage(r.extraParam, this), true);
          return;
        }
    }
  }
  createCurrencyIndicators(t) {
    if (this._offer.priceInCredits > 0) {
      let a =
        this._offer.priceInActivityPoints > 0
          ? this._view?.findChildByName(ProductContainer.ELEMENT_AMOUNT_TEXT_LEFT)
          : this._view?.findChildByName(ProductContainer.ELEMENT_AMOUNT_TEXT_RIGHT);
      if (a != null) {
        a.text = `${this._offer.priceInCredits}`;
      }
    }
    if (this._offer.priceInActivityPoints > 0) {
      let a = this._view?.findChildByName(ProductContainer.ELEMENT_AMOUNT_TEXT_RIGHT);
      if (a != null) {
        let s = this._view?.findChildByName(ProductContainer.ELEMENT_CURRENCY_INDICATOR_BITMAP_RIGHT);
        if (s != null) {
          s.style = ActivityPointTypeEnum.getIconStyleFor(this._offer.activityPointType, t, false);
        }
        a.text = `${this._offer.priceInActivityPoints}`;
      }
    } else if (this._offer.priceInSilver > 0) {
      let a = this._view?.findChildByName(ProductContainer.ELEMENT_AMOUNT_TEXT_RIGHT);
      if (a != null) {
        let s = this._view?.findChildByName(ProductContainer.ELEMENT_CURRENCY_INDICATOR_BITMAP_RIGHT);
        if (s != null) {
          s.style = ActivityPointTypeEnum.getIconStyleFor(ActivityPointTypeEnum.SILVER, t, false);
        }
        a.text = `${this._offer.priceInSilver}`;
      }
    }
    this._view?.findChildByName(ProductContainer.ELEMENT_TOTAL_PRICE_CONTAINER)?.arrangeListItems();
  }
  setAddOnIcon(t) {
    let r = this._view?.findChildByName("badge_add_on");
    let s = this.catalog?.assets.getAssetByName(t)?.content;
    if (!(r == null || s == null)) {
      r.bitmap = s;
      r.width = s.width;
      r.height = s.height;
    }
  }
};
