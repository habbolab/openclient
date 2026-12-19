var FurnitureOffer = class FurnitureOffer {
  constructor(e, t, r = -1, a = false, s = null) {
    this._furniData = e;
    this._catalog = t;
    if (this._furniData == null) throw new Error("FurnitureOffer requires furniture data.");
    this._explicitOfferId = r;
    this._explicitRentOffer = a;
    let o = s != null && s.length > 0 ? s : this._furniData.className;
    this._productContainer = new FurniProductContainer(this, [], t, this._furniData);
    this._product = new Product(
      this._furniData.type,
      this._furniData.id,
      this._furniData.customParams,
      1,
      t.getProductData(o),
      this._furniData,
      t,
    );
  }
  static {
    __name(this, "FurnitureOffer");
  }
  _previewCallbackId = 0;
  _page = null;
  _productContainer;
  _product;
  _explicitOfferId;
  _explicitRentOffer;
  dispose() {
    this._furniData = null;
    this._page = null;
    this._previewCallbackId = -1;
    this._productContainer = null;
  }
  get disposed() {
    return this._furniData == null;
  }
  get page() {
    return this._page;
  }
  set page(e) {
    this._page = e;
  }
  get offerId() {
    return this._explicitOfferId > -1
      ? this._explicitOfferId
      : this.isRentOffer
        ? (this._furniData?.rentOfferId ?? -1)
        : (this._furniData?.purchaseOfferId ?? -1);
  }
  get localizationId() {
    return `${this._furniData?.type === ProductTypeEnum.PRODUCT_TYPE_ITEM ? "wallItem" : "roomItem"}.name.${this._furniData?.id ?? 0}`;
  }
  get priceInCredits() {
    return 0;
  }
  get priceInActivityPoints() {
    return 0;
  }
  get activityPointType() {
    return 0;
  }
  get priceInSilver() {
    return -1;
  }
  get giftable() {
    return false;
  }
  get productContainer() {
    return this._productContainer;
  }
  get product() {
    return this._product;
  }
  get gridItem() {
    return this._productContainer;
  }
  get pricingModel() {
    return "pricing_model_furniture";
  }
  get priceType() {
    return "";
  }
  get previewCallbackId() {
    return this._previewCallbackId;
  }
  set previewCallbackId(e) {
    this._previewCallbackId = e;
  }
  get bundlePurchaseAllowed() {
    return false;
  }
  get isRentOffer() {
    return this._explicitOfferId > -1
      ? this._explicitRentOffer
      : (this._furniData?.rentOfferId ?? -1) > -1 && !(this._page?.isBuilderPage ?? false);
  }
  get clubLevel() {
    return 0;
  }
  get badgeCode() {
    return "";
  }
  get extraChatStyleCode() {
    return "";
  }
  get localizationName() {
    let e = this._furniData?._r3852e66cb6df46;
    if (e != null) return e;
    let t = this._product?.productData ?? null;
    return t?.name != null && t.name.length > 0 ? t.name : (this._furniData?.localizedName ?? "");
  }
  get localizationDescription() {
    return this._furniData?.description ?? "";
  }
  get priceInEmerald() {
    return 0;
  }
  clone() {
    return new FurnitureOffer(
      this._furniData,
      this._catalog,
      this._explicitOfferId,
      this._explicitRentOffer,
      this._product.productData?.type ?? null,
    );
  }
};
