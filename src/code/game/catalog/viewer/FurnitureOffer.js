var FurnitureOffer = class FurnitureOffer {
  constructor(furniData, catalog, explicitOfferId = -1, explicitRentOffer = false, productCode = null) {
    this._furniData = furniData;
    this._catalog = catalog;
    if (this._furniData == null) throw new Error("FurnitureOffer requires furniture data.");
    this._explicitOfferId = explicitOfferId;
    this._explicitRentOffer = explicitRentOffer;
    let productDataKey = productCode != null && productCode.length > 0 ? productCode : this._furniData.className;
    this._productContainer = new FurniProductContainer(this, [], catalog, this._furniData);
    this._product = new Product(
      this._furniData.type,
      this._furniData.id,
      this._furniData.customParams,
      1,
      catalog.getProductData(productDataKey),
      this._furniData,
      catalog,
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
  set page(page) {
    this._page = page;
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
  set previewCallbackId(previewCallbackId) {
    this._previewCallbackId = previewCallbackId;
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
    let localizedNameTranslation = this._furniData?.localizedNameTranslation;
    if (localizedNameTranslation != null) return localizedNameTranslation;
    let productData = this._product?.productData ?? null;
    return productData?.name != null && productData.name.length > 0
      ? productData.name
      : (this._furniData?.localizedName ?? "");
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
