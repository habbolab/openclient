var Product = class Product extends ProductGridItem {
  constructor(
    productType,
    productClassId,
    extraParam,
    productCount,
    productData,
    furnitureData,
    catalog,
    isUniqueLimitedItem = false,
    uniqueLimitedItemSeriesSize = 0,
    uniqueLimitedItemsLeft = 0,
  ) {
    super(catalog);
    this._productType = productType;
    this._productClassId = productClassId;
    this._extraParam = extraParam;
    this._productCount = productCount;
    this._productData = productData;
    this._furnitureData = furnitureData;
    this._isUniqueLimitedItem = isUniqueLimitedItem;
    this._uniqueLimitedItemSeriesSize = uniqueLimitedItemSeriesSize;
    this._uniqueLimitedItemsLeft = uniqueLimitedItemsLeft;
  }
  static {
    __name(this, "Product");
  }
  static EFFECT_CLASSID_NINJA_DISAPPEAR = 108;
  _productContainer = null;
  get productType() {
    return this._productType;
  }
  get productClassId() {
    return this._productClassId;
  }
  set extraParam(extraParam) {
    this._extraParam = extraParam;
  }
  get extraParam() {
    return this._extraParam;
  }
  get productCount() {
    return this._productCount;
  }
  get productData() {
    return this._productData;
  }
  get furnitureData() {
    return this._furnitureData;
  }
  get isUniqueLimitedItem() {
    return this._isUniqueLimitedItem;
  }
  get uniqueLimitedItemSeriesSize() {
    return this._uniqueLimitedItemSeriesSize;
  }
  get uniqueLimitedItemsLeft() {
    return this._uniqueLimitedItemsLeft;
  }
  set uniqueLimitedItemsLeft(uniqueLimitedItemsLeft) {
    this._uniqueLimitedItemsLeft = uniqueLimitedItemsLeft;
  }
  dispose() {
    if (!this.disposed) {
      this.catalog?.sessionDataManager?.events.removeEventListener?.(
        BadgeImageReadyEvent.BADGE_READY,
        this.onBadgeImageReady,
      );
      HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
      this._productType = "";
      this._productClassId = 0;
      this._extraParam = "";
      this._productCount = 0;
      this._productData = null;
      this._furnitureData = null;
      this._productContainer = null;
      super.dispose();
    }
  }
  static stripAddonProducts(products) {
    return products.length === 1
      ? products
      : products.filter(
          (product) =>
            product.productType !== ProductTypeEnum.PRODUCT_TYPE_BADGE &&
            !(
              product.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT &&
              product.productClassId === Product.EFFECT_CLASSID_NINJA_DISAPPEAR
            ) &&
            product.productType !== ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE,
        );
  }
  initIcon(
    productContainer,
    unknownIHabboRoom1 = null,
    unknownIHabboAvatar1 = null,
    unknownIHabboCatalog1 = null,
    bitmapWrapperController = null,
    stuffData = null,
    callback = null,
  ) {
    if (this.disposed) return null;
    let iconImage = null;
    let furnitureIcon = null;
    let imageListener = unknownIHabboRoom1 ?? this;
    let roomEngine =
      unknownIHabboCatalog1?.page?.viewer.roomEngine ??
      productContainer.offer.page?.viewer.roomEngine ??
      this.catalog?.roomEngine ??
      null;
    if (roomEngine == null || this.catalog == null) return null;
    switch (this._productType) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        furnitureIcon = roomEngine.getFurnitureIcon(this._productClassId, imageListener, null, stuffData);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        if (unknownIHabboCatalog1 != null && this._furnitureData != null) {
          let thumbnailAssetName = "";
          switch (this._furnitureData.className) {
            case "floor":
              thumbnailAssetName = [
                "th",
                this._furnitureData.className,
                unknownIHabboCatalog1.product?.extraParam ?? "",
              ].join("_");
              break;
            case "wallpaper":
              thumbnailAssetName = ["th", "wall", unknownIHabboCatalog1.product?.extraParam ?? ""].join("_");
              break;
            case "landscape":
              thumbnailAssetName = [
                "th",
                this._furnitureData.className,
                (unknownIHabboCatalog1.product?.extraParam ?? "").replace(".", "_"),
                "001",
              ].join("_");
              break;
            default:
              furnitureIcon = roomEngine.getWallItemIcon(this._productClassId, imageListener, this._extraParam);
              break;
          }
          if (thumbnailAssetName !== "") {
            this.catalog.setImageFromAsset(bitmapWrapperController, thumbnailAssetName, callback);
          }
        } else furnitureIcon = roomEngine.getWallItemIcon(this._productClassId, imageListener, this._extraParam);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_EFFECT:
        iconImage = this.catalog.getPixelEffectIcon(this._productClassId);
        if (imageListener === this) {
          this.setIconImage(iconImage, true);
        }
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CLUB:
        iconImage = this.catalog.getSubscriptionProductIcon(this._productClassId);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_BADGE:
        this.catalog.sessionDataManager?.events.addEventListener?.(
          BadgeImageReadyEvent.BADGE_READY,
          this.onBadgeImageReady,
        );
        iconImage = this.catalog.sessionDataManager?.getBadgeImage(this._extraParam) ?? null;
        this._productContainer = productContainer;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT:
        iconImage = this.renderAvatarImage(this._extraParam, unknownIHabboAvatar1);
        this.setIconImage(iconImage, false);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE:
        iconImage =
          this.catalog.freeFlowChat?.chatStyleLibrary?.getStyle(Number(this._extraParam))?.selectorPreview?.clone() ??
          null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_HABBICON:
        iconImage = this.getHabbiconPreviewBitmap();
        if (iconImage == null) {
          HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
          iconImage = new BitmapData(40, 40, false, 9408399);
        }
        if (imageListener === this) {
          this.setIconImage(iconImage, true);
        }
        break;
      default:
        break;
    }
    if (furnitureIcon != null) {
      iconImage = furnitureIcon.data;
      if (imageListener === this) {
        this.setIconImage(iconImage, true);
      }
    }
    return iconImage;
  }
  imageReady(imageId, bitmapData) {
    if (!this.disposed) {
      this.setIconImage(bitmapData, true);
    }
  }
  onProductHabbiconAssetsLoaded = __name((event) => {
    if (this.disposed || this._productType !== ProductTypeEnum.PRODUCT_TYPE_HABBICON) return;
    let habbiconPreviewBitmap = this.getHabbiconPreviewBitmap();
    if (habbiconPreviewBitmap != null) {
      this.setIconImage(habbiconPreviewBitmap, true);
      HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
    }
  }, "onProductHabbiconAssetsLoaded");
  getHabbiconPreviewBitmap() {
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(Number(this._extraParam) | 0, false);
    return previewBitmap != null ? previewBitmap.clone() : null;
  }
  imageFailed(imageId) {}
  get isColorable() {
    return (this._furnitureData?.fullName?.indexOf("*") ?? -1) !== -1;
  }
  set view(view) {
    if (view != null && ((super.view = view), this._productCount > 1)) {
      let multiContainer = this._view?.findChildByName("multiContainer");
      if (multiContainer != null) {
        multiContainer.visible = true;
      }
      let multiCounter = this._view?.findChildByName("multiCounter");
      if (multiCounter != null) {
        multiCounter.text = `x${this.productCount}`;
      }
    }
  }
  get view() {
    return super.view;
  }
  onBadgeImageReady = __name((event) => {
    if (!this.disposed) {
      if (this._productType === ProductTypeEnum.PRODUCT_TYPE_BADGE && event.badgeId === this._extraParam) {
        this._productContainer?.setIconImage(event.badgeImage, false);
        this.catalog?.sessionDataManager?.events.removeEventListener?.(
          BadgeImageReadyEvent.BADGE_READY,
          this.onBadgeImageReady,
        );
      }
    }
  }, "onBadgeImageReady");
};
