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
  static stripAddonProducts(t) {
    return t.length === 1
      ? t
      : t.filter(
          (r) =>
            r.productType !== ProductTypeEnum.PRODUCT_TYPE_BADGE &&
            !(
              r.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT &&
              r.productClassId === Product.EFFECT_CLASSID_NINJA_DISAPPEAR
            ) &&
            r.productType !== ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE,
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
    let f = null;
    let l = null;
    let b = unknownIHabboRoom1 ?? this;
    let roomEngine =
      unknownIHabboCatalog1?.page?.viewer.roomEngine ??
      productContainer.offer.page?.viewer.roomEngine ??
      this.catalog?.roomEngine ??
      null;
    if (roomEngine == null || this.catalog == null) return null;
    switch (this._productType) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        l = roomEngine.getFurnitureIcon(this._productClassId, b, null, stuffData);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        if (unknownIHabboCatalog1 != null && this._furnitureData != null) {
          let u = "";
          switch (this._furnitureData.className) {
            case "floor":
              u = ["th", this._furnitureData.className, unknownIHabboCatalog1.product?.extraParam ?? ""].join("_");
              break;
            case "wallpaper":
              u = ["th", "wall", unknownIHabboCatalog1.product?.extraParam ?? ""].join("_");
              break;
            case "landscape":
              u = [
                "th",
                this._furnitureData.className,
                (unknownIHabboCatalog1.product?.extraParam ?? "").replace(".", "_"),
                "001",
              ].join("_");
              break;
            default:
              l = roomEngine.getWallItemIcon(this._productClassId, b, this._extraParam);
              break;
          }
          if (u !== "") {
            this.catalog.setImageFromAsset(bitmapWrapperController, u, callback);
          }
        } else l = roomEngine.getWallItemIcon(this._productClassId, b, this._extraParam);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_EFFECT:
        f = this.catalog.getPixelEffectIcon(this._productClassId);
        if (b === this) {
          this.setIconImage(f, true);
        }
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CLUB:
        f = this.catalog.getSubscriptionProductIcon(this._productClassId);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_BADGE:
        this.catalog.sessionDataManager?.events.addEventListener?.(
          BadgeImageReadyEvent.BADGE_READY,
          this.onBadgeImageReady,
        );
        f = this.catalog.sessionDataManager?.getBadgeImage(this._extraParam) ?? null;
        this._productContainer = productContainer;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT:
        f = this.renderAvatarImage(this._extraParam, unknownIHabboAvatar1);
        this.setIconImage(f, false);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE:
        f =
          this.catalog.freeFlowChat?.chatStyleLibrary?.getStyle(Number(this._extraParam))?.selectorPreview?.clone() ??
          null;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_HABBICON:
        f = this.getHabbiconPreviewBitmap();
        if (f == null) {
          HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
          f = new BitmapData(40, 40, false, 9408399);
        }
        if (b === this) {
          this.setIconImage(f, true);
        }
        break;
      default:
        break;
    }
    if (l != null) {
      f = l.data;
      if (b === this) {
        this.setIconImage(f, true);
      }
    }
    return f;
  }
  imageReady(t, bitmapData) {
    if (!this.disposed) {
      this.setIconImage(bitmapData, true);
    }
  }
  onProductHabbiconAssetsLoaded = __name((t) => {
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
  imageFailed(t) {}
  get isColorable() {
    return (this._furnitureData?.fullName?.indexOf("*") ?? -1) !== -1;
  }
  set view(t) {
    if (t != null && ((super.view = t), this._productCount > 1)) {
      let childByName = this._view?.findChildByName("multiContainer");
      if (childByName != null) {
        childByName.visible = true;
      }
      let childByName2 = this._view?.findChildByName("multiCounter");
      if (childByName2 != null) {
        childByName2.text = `x${this.productCount}`;
      }
    }
  }
  get view() {
    return super.view;
  }
  onBadgeImageReady = __name((t) => {
    if (!this.disposed) {
      if (this._productType === ProductTypeEnum.PRODUCT_TYPE_BADGE && t.badgeId === this._extraParam) {
        this._productContainer?.setIconImage(t.badgeImage, false);
        this.catalog?.sessionDataManager?.events.removeEventListener?.(
          BadgeImageReadyEvent.BADGE_READY,
          this.onBadgeImageReady,
        );
      }
    }
  }, "onBadgeImageReady");
};
