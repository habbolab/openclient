var ProductIconWidget = class {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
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
  set productInfo(info) {
    this._info = info;
    this.previewImage(info);
  }
  get properties() {
    return [];
  }
  set properties(properties) {}
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  previewImage(productDisplayInfo) {
    if (productDisplayInfo == null) {
      this.setUnknownImage();
      return;
    }
    switch (productDisplayInfo.productTypeId) {
      case ProductCategoryEnum.UNKNOWN:
        this.setUnknownImage();
        break;
      case ProductCategoryEnum.CLOTHING:
      case ProductCategoryEnum.FLOOR_ITEM: {
        let floorItemData =
          this._windowManager?.sessionDataManager?.getFloorItemData(parseInt(productDisplayInfo.itemTypeId, 10)) ??
          null;
        if (floorItemData == null) {
          this.clearPreviewer();
          break;
        }
        this.imageResult = this._windowManager?.roomEngine?.getFurnitureIcon(floorItemData.id, this) ?? null;
        break;
      }
      case ProductCategoryEnum.WALL_ITEM: {
        let wallItemData =
          this._windowManager?.sessionDataManager?.getWallItemData(parseInt(productDisplayInfo.itemTypeId, 10)) ?? null;
        if (wallItemData == null) {
          this.clearPreviewer();
          break;
        }
        if (ProductPreviewUtils.categoryMapping("I", wallItemData.id) === 1) {
          this.imageResult =
            this._windowManager?.roomEngine?.getWallItemIcon(wallItemData.id, this, productDisplayInfo.extraData) ??
            null;
        } else {
          this.clearPreviewer();
        }
        break;
      }
      case ProductCategoryEnum.AVATAR_EFFECT: {
        let imageResult = new ImageResult();
        imageResult.data =
          this._windowManager?.catalog?.getPixelEffectIcon(parseInt(productDisplayInfo.itemTypeId, 10)) ?? null;
        this.imageResult = imageResult;
        break;
      }
      case ProductCategoryEnum.BADGE:
        this.badgeResult = productDisplayInfo.itemTypeId;
        break;
      case ProductCategoryEnum.PET:
        this.petResult = productDisplayInfo.petFigureString;
        break;
      case ProductCategoryEnum.BOT:
        this.botResult = productDisplayInfo.botFigureString;
        break;
      case ProductCategoryEnum.HABBICON:
        this.habbiconResult = parseInt(productDisplayInfo.itemTypeId, 10) | 0;
        break;
      case ProductCategoryEnum.CHAT_STYLE: {
        let chatStyleId = parseInt(productDisplayInfo.itemTypeId, 10);
        let imageResult = new ImageResult();
        imageResult.data =
          this._windowManager?.freeFlowChat?.chatStyleLibrary?.getStyle(chatStyleId)?.selectorPreview ?? null;
        this.imageResult = imageResult;
        break;
      }
      case ProductCategoryEnum.CURRENCY: {
        let activityPointType = parseInt(productDisplayInfo.itemTypeId, 10);
        let iconStyle = ActivityPointTypeEnum.getIconStyleFor(
          activityPointType,
          this._windowManager?.context.configuration ?? null,
          true,
        );
        if (iconStyle === 0) {
          this.clearPreviewer();
          break;
        }
        this.iconResult = iconStyle;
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
  set imageResult(unknownHabboRoom1) {
    this.clearPreviewer();
    if (unknownHabboRoom1 != null) {
      this._imageRequestId = unknownHabboRoom1.id;
      this.setPreviewImage(unknownHabboRoom1.data);
    }
  }
  set badgeResult(badgeId) {
    this.clearPreviewer();
    if (this.badgeImageWidget != null) {
      this.badgeImageWidget.visible = true;
      let widget = this.badgeImageWidget.widget;
      if (widget != null) {
        widget.badgeId = badgeId;
      }
    }
  }
  set petResult(petFigure) {
    this.clearPreviewer();
    if (this.petImageWidget != null) {
      this.petImageWidget.visible = true;
      let widget = this.petImageWidget.widget;
      if (widget != null) {
        widget.figure = petFigure;
      }
    }
  }
  setUnknownImage() {
    this.clearPreviewer();
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.visible = true;
    }
  }
  set botResult(botFigure) {
    this.clearPreviewer();
    let avatarRenderer = this._windowManager?.avatarRenderer;
    if (botFigure == null || botFigure.length === 0 || avatarRenderer == null) {
      this.setUnknownImage();
      return;
    }
    let avatarImage = avatarRenderer.createAvatarImage(botFigure, AvatarScaleType.LARGE, null, this);
    if (avatarImage == null) {
      this.setUnknownImage();
      return;
    }
    avatarImage.setDirection(AvatarSetType.HEAD, ImageDirectionEnum.SOUTH);
    let croppedImage = avatarImage.getCroppedImage(AvatarSetType.HEAD);
    avatarImage.dispose();
    if (croppedImage == null) {
      this.setUnknownImage();
      return;
    }
    this.setPreviewImage(croppedImage);
    croppedImage.dispose();
  }
  set habbiconResult(habbiconId) {
    this.clearPreviewer();
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(habbiconId, false);
    if (previewBitmap == null) {
      HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
      let bitmapData = new BitmapData(40, 40, false, 9408399);
      this.setPreviewImage(bitmapData);
      bitmapData.dispose();
      return;
    }
    this.setPreviewImage(previewBitmap);
  }
  onHabbiconAssetsLoaded = __name(() => {
    HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
    if (this._info == null || this._info.productTypeId !== ProductCategoryEnum.HABBICON) return;
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(parseInt(this._info.itemTypeId, 10) | 0, false);
    if (previewBitmap != null) {
      this.setPreviewImage(previewBitmap);
    }
  }, "onHabbiconAssetsLoaded");
  avatarImageReady(botResult) {
    if (
      !this._disposed &&
      this._info != null &&
      this._info.productTypeId === ProductCategoryEnum.BOT &&
      this._info.botFigureString === botResult
    ) {
      this.botResult = botResult;
    }
  }
  setPreviewImage(bitmapData) {
    if (this.productPreviewBitmap != null) {
      if (bitmapData == null) {
        this.productPreviewBitmap.visible = false;
        return;
      }
      this.productPreviewBitmap.bitmap = bitmapData.clone();
      this.productPreviewBitmap.visible = true;
    }
  }
  set iconResult(iconStyle) {
    this.clearPreviewer();
    if (this.iconWindow != null) {
      this.iconWindow.visible = true;
      this.iconWindow.style = iconStyle;
      this.iconWindow.fitToSize();
    }
  }
  imageReady(requestId, bitmapData) {
    if (this._imageRequestId === requestId && this.productPreviewBitmap != null) {
      this.setPreviewImage(bitmapData);
    }
  }
  imageFailed(requestId) {}
  set unknownImageUri(unknownImageUri) {
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.assetUri = unknownImageUri;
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
  set blend(blend) {
    this._blend = blend;
    if (this.productPreviewBitmap != null) {
      this.productPreviewBitmap.blend = blend;
    }
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.blend = blend;
    }
    if (this.badgeImageWidget != null) {
      this.badgeImageWidget.blend = blend;
      this.badgeImageWidget.widget?.refresh();
    }
    if (this.petImageWidget != null) {
      this.petImageWidget.blend = blend;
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
