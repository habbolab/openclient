var ProductIconWidget = class {
  constructor(e, t) {
    this._widgetWindow = e;
    this._windowManager = t;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("product_icon_xml")?.content,
    );
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
    this.clearPreviewer();
  }
  static {
    __name(this, "ProductIconWidget");
  }
  static TYPE = "product_icon";
  _imageRequestId = -1;
  _disposed = false;
  _widgetRoot = null;
  _info = null;
  _blend = 1;
  get productInfo() {
    return this._info;
  }
  set productInfo(e) {
    this._info = e;
    this.previewImage(e);
  }
  get properties() {
    return [];
  }
  set properties(e) {}
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  previewImage(e) {
    if (e == null) {
      this.setUnknownImage();
      return;
    }
    switch (e.productTypeId) {
      case ProductCategoryEnum.UNKNOWN:
        this.setUnknownImage();
        break;
      case ProductCategoryEnum.CLOTHING:
      case ProductCategoryEnum.FLOOR_ITEM: {
        let t = this._windowManager?.sessionDataManager?.getFloorItemData(parseInt(e.itemTypeId, 10)) ?? null;
        if (t == null) {
          this.clearPreviewer();
          break;
        }
        this.imageResult = this._windowManager?.roomEngine?.getFurnitureIcon(t.id, this) ?? null;
        break;
      }
      case ProductCategoryEnum.WALL_ITEM: {
        let t = this._windowManager?.sessionDataManager?.getWallItemData(parseInt(e.itemTypeId, 10)) ?? null;
        if (t == null) {
          this.clearPreviewer();
          break;
        }
        if (ProductPreviewUtils.categoryMapping("I", t.id) === 1) {
          this.imageResult = this._windowManager?.roomEngine?.getWallItemIcon(t.id, this, e.extraData) ?? null;
        } else {
          this.clearPreviewer();
        }
        break;
      }
      case ProductCategoryEnum.AVATAR_EFFECT: {
        let t = new ImageResult();
        t.data = this._windowManager?.catalog?.getPixelEffectIcon(parseInt(e.itemTypeId, 10)) ?? null;
        this.imageResult = t;
        break;
      }
      case ProductCategoryEnum.BADGE:
        this.badgeResult = e.itemTypeId;
        break;
      case ProductCategoryEnum.PET:
        this.petResult = e.petFigureString;
        break;
      case ProductCategoryEnum.BOT:
        this.botResult = e.botFigureString;
        break;
      case ProductCategoryEnum.HABBICON:
        this.habbiconResult = parseInt(e.itemTypeId, 10) | 0;
        break;
      case ProductCategoryEnum.CHAT_STYLE: {
        let t = parseInt(e.itemTypeId, 10);
        let r = new ImageResult();
        r.data = this._windowManager?.freeFlowChat?.chatStyleLibrary?.getStyle(t)?.selectorPreview ?? null;
        this.imageResult = r;
        break;
      }
      case ProductCategoryEnum.CURRENCY: {
        let t = parseInt(e.itemTypeId, 10);
        let r = ActivityPointTypeEnum.getIconStyleFor(t, this._windowManager?.context.configuration ?? null, true);
        if (r === 0) {
          this.clearPreviewer();
          break;
        }
        this.iconResult = r;
        break;
      }
      default:
        this.clearPreviewer();
        break;
    }
  }
  clearPreviewer() {
    this._imageRequestId = -1;
    if (this.productPreviewBitmap != null) {
      this.productPreviewBitmap.visible = false;
    }
    if (this.badgeImageWidget != null) {
      this.badgeImageWidget.visible = false;
    }
    if (this.petImageWidget != null) {
      this.petImageWidget.visible = false;
    }
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.visible = false;
    }
    if (this.iconWindow != null) {
      this.iconWindow.visible = false;
    }
    HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
  }
  set imageResult(e) {
    this.clearPreviewer();
    if (e != null) {
      this._imageRequestId = e.id;
      this.setPreviewImage(e.data);
    }
  }
  set badgeResult(e) {
    this.clearPreviewer();
    if (this.badgeImageWidget != null) {
      this.badgeImageWidget.visible = true;
      let t = this.badgeImageWidget.widget;
      if (t != null) {
        t.badgeId = e;
      }
    }
  }
  set petResult(e) {
    this.clearPreviewer();
    if (this.petImageWidget != null) {
      this.petImageWidget.visible = true;
      let t = this.petImageWidget.widget;
      if (t != null) {
        t.figure = e;
      }
    }
  }
  setUnknownImage() {
    this.clearPreviewer();
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.visible = true;
    }
  }
  set botResult(e) {
    this.clearPreviewer();
    let t = this._windowManager?.avatarRenderer;
    if (e == null || e.length === 0 || t == null) {
      this.setUnknownImage();
      return;
    }
    let r = t.createAvatarImage(e, AvatarScaleType.LARGE, null, this);
    if (r == null) {
      this.setUnknownImage();
      return;
    }
    r.setDirection(AvatarSetType.HEAD, ImageDirectionEnum.SOUTH);
    let a = r.getCroppedImage(AvatarSetType.HEAD);
    r.dispose();
    if (a == null) {
      this.setUnknownImage();
      return;
    }
    this.setPreviewImage(a);
    a.dispose();
  }
  set habbiconResult(e) {
    this.clearPreviewer();
    let t = HabbiconAssetManager.getPreviewBitmap(e, false);
    if (t == null) {
      HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
      let r = new BitmapData(40, 40, false, 9408399);
      this.setPreviewImage(r);
      r.dispose();
      return;
    }
    this.setPreviewImage(t);
  }
  onHabbiconAssetsLoaded = __name(() => {
    HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
    if (this._info == null || this._info.productTypeId !== ProductCategoryEnum.HABBICON) return;
    let e = HabbiconAssetManager.getPreviewBitmap(parseInt(this._info.itemTypeId, 10) | 0, false);
    if (e != null) {
      this.setPreviewImage(e);
    }
  }, "onHabbiconAssetsLoaded");
  avatarImageReady(e) {
    if (
      !this._disposed &&
      this._info != null &&
      this._info.productTypeId === ProductCategoryEnum.BOT &&
      this._info.botFigureString === e
    ) {
      this.botResult = e;
    }
  }
  setPreviewImage(e) {
    if (this.productPreviewBitmap != null) {
      if (e == null) {
        this.productPreviewBitmap.visible = false;
        return;
      }
      this.productPreviewBitmap.bitmap = e.clone();
      this.productPreviewBitmap.visible = true;
    }
  }
  set iconResult(e) {
    this.clearPreviewer();
    if (this.iconWindow != null) {
      this.iconWindow.visible = true;
      this.iconWindow.style = e;
      this.iconWindow.fitToSize();
    }
  }
  imageReady(e, t) {
    if (this._imageRequestId === e && this.productPreviewBitmap != null) {
      this.setPreviewImage(t);
    }
  }
  imageFailed(e) {}
  set unknownImageUri(e) {
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.assetUri = e;
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._imageRequestId = -1;
      this._widgetRoot?.dispose();
      HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get blend() {
    return this._blend;
  }
  set blend(e) {
    this._blend = e;
    if (this.productPreviewBitmap != null) {
      this.productPreviewBitmap.blend = e;
    }
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.blend = e;
    }
    if (this.badgeImageWidget != null) {
      this.badgeImageWidget.blend = e;
      this.badgeImageWidget.widget?.refresh();
    }
    if (this.petImageWidget != null) {
      this.petImageWidget.blend = e;
      this.petImageWidget.widget?.refresh();
    }
  }
  get productPreviewBitmap() {
    return this._widgetRoot?.findChildByName("bitmap");
  }
  get badgeImageWidget() {
    return this._widgetRoot?.findChildByName("badge_image_widget");
  }
  get petImageWidget() {
    return this._widgetRoot?.findChildByName("pet_image_widget");
  }
  get unknownImageWindow() {
    return this._widgetRoot?.findChildByName("unknown_image");
  }
  get iconWindow() {
    return this._widgetRoot?.findChildByName("icon");
  }
};
