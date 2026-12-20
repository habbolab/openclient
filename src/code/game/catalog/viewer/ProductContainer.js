var ProductContainer = class ProductContainer extends ProductGridItem {
  constructor(offer, products, catalog) {
    super(catalog);
    this._offer = offer;
    this._products = products;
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
    let strippedProducts = Product.stripAddonProducts(this._products);
    return strippedProducts.length > 0 ? strippedProducts[0] : null;
  }
  get offer() {
    return this._offer;
  }
  dispose() {
    if (!this.disposed) {
      for (let product of this._products) product.dispose();
      this._products = [];
      super.dispose();
    }
  }
  get isLazy() {
    return false;
  }
  initProductIcon(roomEngine, stuffData = null) {}
  set view(view) {
    super.view = view;
    if (this._view != null) {
      if (
        this.catalog != null &&
        ((this._offer.badgeCode != null && this._offer.badgeCode !== "") ||
          (this._offer.extraChatStyleCode != null && this._offer.extraChatStyleCode !== "")) &&
        (this._offer.productContainer?.products.length ?? 0) > 1
      )
        this.setAddOnIcon("catalog_icon_badge_included");
      else if ((this._offer.productContainer?.products.length ?? 0) === 2)
        for (let product of this._offer.productContainer?.products ?? [])
          if (
            product.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT &&
            product.productClassId === Product.EFFECT_CLASSID_NINJA_DISAPPEAR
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
  imageReady(imageId, bitmapData) {
    this.setIconImage(bitmapData, true);
  }
  imageFailed(imageId) {}
  setClubIconLevel(clubLevel) {
    if (this.view == null) return;
    let clubLevelIcon = this.view.findChildByName("clubLevelIcon");
    if (clubLevelIcon != null)
      switch (clubLevel) {
        case HabboClubLevelEnum.NO_CLUB:
          clubLevelIcon.visible = false;
          break;
        case HabboClubLevelEnum.CLUB:
          clubLevelIcon.visible = true;
          clubLevelIcon.style = 11;
          clubLevelIcon.x += 3;
          break;
        case HabboClubLevelEnum.VIP:
          clubLevelIcon.visible = true;
          clubLevelIcon.style = 12;
          break;
      }
  }
  avatarImageReady(figure) {
    if (!this.disposed) {
      for (let product of this.products)
        if (product.productType === ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT && product.extraParam === figure) {
          this.setIconImage(this.renderAvatarImage(product.extraParam, this), true);
          return;
        }
    }
  }
  createCurrencyIndicators(catalog) {
    if (this._offer.priceInCredits > 0) {
      let amountText =
        this._offer.priceInActivityPoints > 0
          ? this._view?.findChildByName(ProductContainer.ELEMENT_AMOUNT_TEXT_LEFT)
          : this._view?.findChildByName(ProductContainer.ELEMENT_AMOUNT_TEXT_RIGHT);
      if (amountText != null) {
        amountText.text = `${this._offer.priceInCredits}`;
      }
    }
    if (this._offer.priceInActivityPoints > 0) {
      let amountTextRight = this._view?.findChildByName(ProductContainer.ELEMENT_AMOUNT_TEXT_RIGHT);
      if (amountTextRight != null) {
        let currencyIndicator = this._view?.findChildByName(ProductContainer.ELEMENT_CURRENCY_INDICATOR_BITMAP_RIGHT);
        if (currencyIndicator != null) {
          currencyIndicator.style = ActivityPointTypeEnum.getIconStyleFor(
            this._offer.activityPointType,
            catalog,
            false,
          );
        }
        amountTextRight.text = `${this._offer.priceInActivityPoints}`;
      }
    } else if (this._offer.priceInSilver > 0) {
      let amountTextRight = this._view?.findChildByName(ProductContainer.ELEMENT_AMOUNT_TEXT_RIGHT);
      if (amountTextRight != null) {
        let currencyIndicator = this._view?.findChildByName(ProductContainer.ELEMENT_CURRENCY_INDICATOR_BITMAP_RIGHT);
        if (currencyIndicator != null) {
          currencyIndicator.style = ActivityPointTypeEnum.getIconStyleFor(ActivityPointTypeEnum.SILVER, catalog, false);
        }
        amountTextRight.text = `${this._offer.priceInSilver}`;
      }
    }
    this._view?.findChildByName(ProductContainer.ELEMENT_TOTAL_PRICE_CONTAINER)?.arrangeListItems();
  }
  setAddOnIcon(assetName) {
    let addOnIcon = this._view?.findChildByName("badge_add_on");
    let content = this.catalog?.assets.getAssetByName(assetName)?.content;
    if (!(addOnIcon == null || content == null)) {
      addOnIcon.bitmap = content;
      addOnIcon.width = content.width;
      addOnIcon.height = content.height;
    }
  }
};
