var Offer = class Offer {
  constructor(
    offerId,
    localizationId,
    isRentOffer,
    priceInCredits,
    priceInActivityPoints,
    activityPointType,
    priceInSilver,
    giftable,
    clubLevel = HabboClubLevelEnum.NO_CLUB,
    l,
    bundlePurchaseAllowed,
    catalog,
  ) {
    this._offerId = offerId;
    this._localizationId = localizationId;
    this._isRentOffer = isRentOffer;
    this._priceInCredits = priceInCredits;
    this._priceInActivityPoints = priceInActivityPoints;
    this._activityPointType = activityPointType;
    this._priceInSilver = priceInSilver;
    this._giftable = giftable;
    this._clubLevel = clubLevel;
    this._bundlePurchaseAllowed = bundlePurchaseAllowed;
    this._catalog = catalog;
    this._isSingleChatStyle =
      (l.length === 1 && l[0].productType === ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE) ||
      (l.length === 2 &&
        ((l[0].productType === ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE &&
          l[1].productType === ProductTypeEnum.PRODUCT_TYPE_BADGE) ||
          (l[0].productType === ProductTypeEnum.PRODUCT_TYPE_BADGE &&
            l[1].productType === ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE)));
    this.analyzePricingModel(l);
    this.analyzePriceType();
    this.createProductContainer(l);
    for (let u of l) {
      if (u.productType === ProductTypeEnum.PRODUCT_TYPE_BADGE) {
        this._badgeCode = u.extraParam;
        break;
      }
      if (!this._isSingleChatStyle && u.productType === ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE) {
        this._extraChatBubbleCode = u.extraParam;
        break;
      }
    }
  }
  static {
    __name(this, "Offer");
  }
  static PRICING_MODEL_UNKNOWN = "pricing_model_unknown";
  static PRICING_MODEL_SINGLE = "pricing_model_single";
  static PRICING_MODEL_MULTI = "pricing_model_multi";
  static PRICING_MODEL_BUNDLE = "pricing_model_bundle";
  static PRICING_MODEL_FURNI = "pricing_model_furniture";
  static PRICE_TYPE_NONE = "price_type_none";
  static PRICE_TYPE_CREDITS = "price_type_credits";
  static PRICE_TYPE_ACTIVITYPOINTS = "price_type_activitypoints";
  static PRICE_TYPE_CREDITS_AND_ACTIVITYPOINTS = "price_type_credits_and_activitypoints";
  static PRICE_TYPE_SILVER = "price_type_silver";
  _pricingModel = Offer.PRICING_MODEL_UNKNOWN;
  _priceType = Offer.PRICE_TYPE_NONE;
  _page = null;
  _productContainer = null;
  _disposed = false;
  _badgeCode = null;
  _extraChatBubbleCode = null;
  _previewCallbackId = 0;
  _isSingleChatStyle = false;
  get clubLevel() {
    return this._clubLevel;
  }
  get page() {
    return this._page;
  }
  set page(page) {
    this._page = page;
  }
  get offerId() {
    return this._offerId;
  }
  get localizationId() {
    return this._localizationId;
  }
  get priceInCredits() {
    return this._priceInCredits;
  }
  get priceInActivityPoints() {
    return this._priceInActivityPoints;
  }
  get activityPointType() {
    return this._activityPointType;
  }
  get priceInSilver() {
    return this._priceInSilver;
  }
  get giftable() {
    return this._giftable;
  }
  get productContainer() {
    return this._productContainer;
  }
  get product() {
    return this._productContainer?.firstProduct ?? null;
  }
  get gridItem() {
    return this._productContainer;
  }
  get pricingModel() {
    return this._pricingModel;
  }
  get priceType() {
    return this._priceType;
  }
  get previewCallbackId() {
    return this._previewCallbackId;
  }
  set previewCallbackId(previewCallbackId) {
    this._previewCallbackId = previewCallbackId;
  }
  get bundlePurchaseAllowed() {
    return this._bundlePurchaseAllowed;
  }
  get isRentOffer() {
    return this._isRentOffer;
  }
  get isSingleChatStyle() {
    return this._isSingleChatStyle;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._offerId = 0;
      this._localizationId = "";
      this._priceInCredits = 0;
      this._priceInActivityPoints = 0;
      this._activityPointType = 0;
      this._page = null;
      this._catalog = null;
      if (this._productContainer != null) {
        this._productContainer.dispose();
        this._productContainer = null;
      }
    }
  }
  get disposed() {
    return this._disposed;
  }
  clone() {
    let e = [];
    let productData = this._catalog.getProductData(this.localizationId);
    for (let a of this._productContainer?.products ?? []) {
      let furnitureData = this._catalog.getFurnitureData(a.productClassId, a.productType);
      let product = new Product(
        a.productType,
        a.productClassId,
        a.extraParam,
        a.productCount,
        productData,
        furnitureData,
        this._catalog,
        a.isUniqueLimitedItem,
        a.uniqueLimitedItemSeriesSize,
        a.uniqueLimitedItemsLeft,
      );
      e.push(product);
    }
    let offer = new Offer(
      this.offerId,
      this.localizationId,
      this.isRentOffer,
      this.priceInCredits,
      this.priceInActivityPoints,
      this.activityPointType,
      this.priceInSilver,
      this.giftable,
      this.clubLevel,
      e,
      this.bundlePurchaseAllowed,
      this._catalog,
    );
    offer.page = this.page;
    return offer;
  }
  get badgeCode() {
    return this._badgeCode;
  }
  get extraChatStyleCode() {
    return this._extraChatBubbleCode;
  }
  get localizationName() {
    let e = this._pricingModel === Offer.PRICING_MODEL_SINGLE ? this.product?.furnitureData?._r3852e66cb6df46 : void 0;
    return e ?? this._catalog.getProductData(this._localizationId)?.name ?? `\${${this._localizationId}}`;
  }
  get localizationDescription() {
    return this._catalog.getProductData(this._localizationId)?.description ?? `\${${this._localizationId}}`;
  }
  get priceInEmerald() {
    return 0;
  }
  createProductContainer(e) {
    switch (this._pricingModel) {
      case Offer.PRICING_MODEL_SINGLE:
        this._productContainer = new SingleProductContainer(this, e, this._catalog);
        break;
      case Offer.PRICING_MODEL_MULTI:
        this._productContainer = new MultiProductContainer(this, e, this._catalog);
        break;
      case Offer.PRICING_MODEL_BUNDLE:
        this._productContainer = new BundleProductContainer(this, e, this._catalog);
        break;
      default:
        this._productContainer = new ProductContainer(this, e, this._catalog);
        break;
    }
  }
  analyzePricingModel(e) {
    if (this._isSingleChatStyle) {
      this._pricingModel = Offer.PRICING_MODEL_SINGLE;
      return;
    }
    let t = Product.stripAddonProducts(e);
    if (t.length === 1) {
      this._pricingModel = t[0].productCount === 1 ? Offer.PRICING_MODEL_SINGLE : Offer.PRICING_MODEL_MULTI;
    } else {
      if (t.length > 1) {
        this._pricingModel = Offer.PRICING_MODEL_BUNDLE;
      } else {
        this._pricingModel = Offer.PRICING_MODEL_UNKNOWN;
      }
    }
  }
  analyzePriceType() {
    if (this._priceInCredits > 0 && this._priceInActivityPoints > 0) {
      this._priceType = Offer.PRICE_TYPE_CREDITS_AND_ACTIVITYPOINTS;
    } else {
      if (this._priceInCredits > 0) {
        this._priceType = Offer.PRICE_TYPE_CREDITS;
      } else {
        if (this._priceInActivityPoints > 0) {
          this._priceType = Offer.PRICE_TYPE_ACTIVITYPOINTS;
        } else {
          if (this._priceInSilver > 0) {
            this._priceType = Offer.PRICE_TYPE_SILVER;
          } else {
            this._priceType = Offer.PRICE_TYPE_NONE;
          }
        }
      }
    }
  }
};
