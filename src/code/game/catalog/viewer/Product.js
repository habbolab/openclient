var Product = class Product extends ProductGridItem {
  constructor(t, r, a, s, o, d, c, f = false, l = 0, b = 0) {
    super(c);
    this._productType = t;
    this._productClassId = r;
    this._extraParam = a;
    this._productCount = s;
    this._productData = o;
    this._furnitureData = d;
    this._isUniqueLimitedItem = f;
    this._uniqueLimitedItemSeriesSize = l;
    this._uniqueLimitedItemsLeft = b;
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
  set extraParam(t) {
    this._extraParam = t;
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
  set uniqueLimitedItemsLeft(t) {
    this._uniqueLimitedItemsLeft = t;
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
  initIcon(t, r = null, a = null, s = null, o = null, d = null, c = null) {
    if (this.disposed) return null;
    let f = null;
    let l = null;
    let b = r ?? this;
    let _ = s?.page?.viewer.roomEngine ?? t.offer.page?.viewer.roomEngine ?? this.catalog?.roomEngine ?? null;
    if (_ == null || this.catalog == null) return null;
    switch (this._productType) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        l = _.getFurnitureIcon(this._productClassId, b, null, d);
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        if (s != null && this._furnitureData != null) {
          let u = "";
          switch (this._furnitureData.className) {
            case "floor":
              u = ["th", this._furnitureData.className, s.product?.extraParam ?? ""].join("_");
              break;
            case "wallpaper":
              u = ["th", "wall", s.product?.extraParam ?? ""].join("_");
              break;
            case "landscape":
              u = ["th", this._furnitureData.className, (s.product?.extraParam ?? "").replace(".", "_"), "001"].join(
                "_",
              );
              break;
            default:
              l = _.getWallItemIcon(this._productClassId, b, this._extraParam);
              break;
          }
          if (u !== "") {
            this.catalog.setImageFromAsset(o, u, c);
          }
        } else l = _.getWallItemIcon(this._productClassId, b, this._extraParam);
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
        this._productContainer = t;
        break;
      case ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT:
        f = this.renderAvatarImage(this._extraParam, a);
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
  imageReady(t, r) {
    if (!this.disposed) {
      this.setIconImage(r, true);
    }
  }
  onProductHabbiconAssetsLoaded = __name((t) => {
    if (this.disposed || this._productType !== ProductTypeEnum.PRODUCT_TYPE_HABBICON) return;
    let r = this.getHabbiconPreviewBitmap();
    if (r != null) {
      this.setIconImage(r, true);
      HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
    }
  }, "onProductHabbiconAssetsLoaded");
  getHabbiconPreviewBitmap() {
    let t = HabbiconAssetManager.getPreviewBitmap(Number(this._extraParam) | 0, false);
    return t != null ? t.clone() : null;
  }
  imageFailed(t) {}
  get isColorable() {
    return (this._furnitureData?.fullName?.indexOf("*") ?? -1) !== -1;
  }
  set view(t) {
    if (t != null && ((super.view = t), this._productCount > 1)) {
      let r = this._view?.findChildByName("multiContainer");
      if (r != null) {
        r.visible = true;
      }
      let a = this._view?.findChildByName("multiCounter");
      if (a != null) {
        a.text = `x${this.productCount}`;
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
