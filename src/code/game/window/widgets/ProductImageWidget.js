var ProductImageWidget = class ProductImageWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("product_image_xml")?.content,
    );
    this._effectPreviewer = new EffectPreviewer(this.effectImageWidget, this._windowManager?.avatarRenderer ?? null);
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
    if (this._widgetRoot != null && this._widgetWindow != null) {
      this._widgetRoot.width = this._widgetWindow.width;
      this._widgetRoot.height = this._widgetWindow.height;
    }
    this.setPlaceholder();
  }
  static {
    __name(this, "ProductImageWidget");
  }
  static TYPE = "product_image";
  static PIVOT_POINT_KEY = `${ProductImageWidget.TYPE}:${PropertyKeys.PIVOT_POINT}`;
  _imageRequestId = -1;
  _disposed = false;
  _effectPreviewer = null;
  _widgetRoot = null;
  _info = null;
  _pivot = PivotPoint.CENTER;
  _blend = 1;
  _lastProductTypeId = -1;
  _lastItemTypeId = "";
  _sameProductCount = 0;
  get productInfo() {
    return this._info;
  }
  set productInfo(info) {
    this._info = info;
    this.previewImage(info);
  }
  get properties() {
    if (this._disposed) return [];
    let propertyDefaults =
      this._windowManager?.getThemeManager().getPropertyDefaults(this._widgetWindow?.style ?? 0) ?? null;
    let properties = [];
    let pivotProperty = propertyDefaults?.get(ProductImageWidget.PIVOT_POINT_KEY) ?? null;
    if (pivotProperty != null) {
      properties.push(pivotProperty.withValue(PivotPoint.PIVOT_NAMES[this._pivot]));
    }
    return properties;
  }
  set properties(properties) {
    for (let property of properties)
      if (property.key === ProductImageWidget.PIVOT_POINT_KEY) {
        this.pivot = PivotPoint.pivotFromName(String(property.value));
      }
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get pivot() {
    return this._pivot;
  }
  set pivot(pivot) {
    this._pivot = pivot;
    let productPreviewBitmap = this.productPreviewBitmap;
    let widget = this.badgeImageWidget?.widget;
    if (productPreviewBitmap != null) {
      productPreviewBitmap.pivotPoint = pivot;
    }
    if (widget != null) {
      widget.pivotPoint = pivot;
    }
    if (this.placeholderImage != null) {
      this.placeholderImage.pivotPoint = pivot;
    }
    this.refresh();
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
  set unknownImageUri(unknownImageUri) {
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.assetUri = unknownImageUri;
    }
  }
  previewImage(productDisplayInfo) {
    if (productDisplayInfo == null) {
      this.setUnknownImage();
      return;
    }
    if (!this.handlePreviewImageEasterEgg(productDisplayInfo))
      switch (productDisplayInfo.productTypeId) {
        case ProductCategoryEnum.UNKNOWN:
          this.setUnknownImage();
          break;
        case ProductCategoryEnum.CLOTHING: {
          let sessionDataManager = this._windowManager?.sessionDataManager ?? null;
          let avatarRenderer = this._windowManager?.avatarRenderer ?? null;
          if (sessionDataManager == null || avatarRenderer == null) {
            this.clearPreviewer();
            break;
          }
          this.avatarResult = avatarRenderer.getFigureStringWithFigureIds(
            sessionDataManager.figure,
            sessionDataManager.gender,
            productDisplayInfo.figureSetIds,
          );
          break;
        }
        case ProductCategoryEnum.FLOOR_ITEM: {
          let floorItemData =
            this._windowManager?.sessionDataManager?.getFloorItemData(parseInt(productDisplayInfo.itemTypeId, 10)) ??
            null;
          if (floorItemData == null) {
            this.clearPreviewer();
            break;
          }
          this.imageResult =
            this._windowManager?.roomEngine?.getFurnitureImage(floorItemData.id, new Vector3d(90, 0, 0), 64, this) ??
            null;
          break;
        }
        case ProductCategoryEnum.WALL_ITEM: {
          let wallItemData =
            this._windowManager?.sessionDataManager?.getWallItemData(parseInt(productDisplayInfo.itemTypeId, 10)) ??
            null;
          if (wallItemData == null) {
            this.clearPreviewer();
            break;
          }
          if (ProductPreviewUtils.categoryMapping("I", wallItemData.id) === 1) {
            this.imageResult =
              this._windowManager?.roomEngine?.getWallItemImage(
                wallItemData.id,
                new Vector3d(90),
                64,
                this,
                0,
                productDisplayInfo.extraData,
              ) ?? null;
          } else {
            this.clearPreviewer();
          }
          break;
        }
        case ProductCategoryEnum.BADGE:
          this.badgeResult = productDisplayInfo.itemTypeId;
          break;
        case ProductCategoryEnum.PET:
          this.petResult = productDisplayInfo.petFigureString;
          break;
        case ProductCategoryEnum.CHAT_STYLE: {
          let imageResult = new ImageResult();
          imageResult.data =
            this._windowManager != null
              ? ProductPreviewUtils.createChatItemPreview(
                  this._windowManager,
                  parseInt(productDisplayInfo.itemTypeId, 10),
                )
              : null;
          if (imageResult.data == null) {
            this.clearPreviewer();
            break;
          }
          this.imageResult = imageResult;
          break;
        }
        case ProductCategoryEnum.AVATAR_EFFECT:
          if (productDisplayInfo.itemTypeId.length === 0) {
            this.clearPreviewer();
            break;
          }
          this.setEffectResult(
            this._windowManager?.sessionDataManager?.figure ?? "",
            parseInt(productDisplayInfo.itemTypeId, 10),
          );
          break;
        default:
          this.clearPreviewer();
          break;
      }
  }
  clearPreviewer() {
    this._imageRequestId = -1;
    if (this.avatarImageWidget != null) {
      this.avatarImageWidget.visible = false;
    }
    if (this.productPreviewBitmap != null) {
      this.productPreviewBitmap.visible = false;
    }
    if (this.badgeImageWidget != null) {
      this.badgeImageWidget.visible = false;
    }
    if (this.placeholderImage != null) {
      this.placeholderImage.visible = false;
    }
    if (this.petImageWidget != null) {
      this.petImageWidget.visible = false;
    }
    if (this._effectPreviewer != null) {
      this._effectPreviewer.visible = false;
    }
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.visible = false;
    }
  }
  setPlaceholder() {
    this.clearPreviewer();
    if (this.placeholderImage != null) {
      this.placeholderImage.visible = true;
    }
  }
  setUnknownImage() {
    this.clearPreviewer();
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.visible = true;
    }
  }
  imageReady(requestId, bitmapData) {
    if (this._imageRequestId === requestId && this.productPreviewBitmap != null) {
      this.setPreviewImage(bitmapData);
    }
  }
  imageFailed(requestId) {}
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._effectPreviewer?.dispose();
      this._effectPreviewer = null;
      this._imageRequestId = -1;
      this._widgetRoot?.dispose();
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
  refresh() {
    if (this._info != null) {
      this.previewImage(this._info);
    }
  }
  handlePreviewImageEasterEgg(productDisplayInfo) {
    if (
      productDisplayInfo.productTypeId === this._lastProductTypeId &&
      productDisplayInfo.itemTypeId === this._lastItemTypeId
    ) {
      this._sameProductCount += 1;
    } else {
      this._sameProductCount = 1;
    }
    this._lastProductTypeId = productDisplayInfo.productTypeId;
    this._lastItemTypeId = productDisplayInfo.itemTypeId;
    if (productDisplayInfo.productTypeId === ProductCategoryEnum.CHAT_STYLE) {
      let chatStyleName = "";
      if (this._sameProductCount === 7) {
        chatStyleName = "Evil Frank";
      }
      if (this._sameProductCount === 10) {
        chatStyleName = "Bonne Blonde";
      }
      if (this._sameProductCount === 15) {
        chatStyleName = "Furni fairy";
      }
      if (this._sameProductCount === 22) {
        chatStyleName = "Wacky Wired";
      }
      if (this._sameProductCount === 35) {
        chatStyleName = "Quacky duck";
      }
      if (this._sameProductCount === 70) {
        chatStyleName = "Pixel poo";
      }
      if (this._sameProductCount === 100) {
        chatStyleName = "Bobba filtered";
      }
      if (chatStyleName.length > 0) {
        let imageResult = new ImageResult();
        imageResult.data =
          this._windowManager != null
            ? ProductPreviewUtils.createChatItemPreview(
                this._windowManager,
                parseInt(productDisplayInfo.itemTypeId, 10),
                chatStyleName,
              )
            : null;
        return imageResult.data == null ? false : ((this.imageResult = imageResult), true);
      }
    }
    return false;
  }
  set imageResult(unknownHabboRoom1) {
    this.clearPreviewer();
    if (unknownHabboRoom1 != null) {
      this._imageRequestId = unknownHabboRoom1.id;
      this.setPreviewImage(unknownHabboRoom1.data);
    }
  }
  centerWindow(widgetWindowController) {
    if (!(widgetWindowController == null || this._widgetRoot == null)) {
      widgetWindowController.x = this._widgetRoot.width / 2 - widgetWindowController.width / 2;
      widgetWindowController.y = this._widgetRoot.height / 2 - widgetWindowController.height / 2;
    }
  }
  set avatarResult(figure) {
    this.clearPreviewer();
    if (this.avatarImageWidget != null) {
      this.avatarImageWidget.visible = true;
      let widget = this.avatarImageWidget.widget;
      if (widget != null) {
        widget.figure = figure;
      }
      this.centerWindow(this.avatarImageWidget);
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
  setEffectResult(figure, effectId) {
    this.clearPreviewer();
    this.centerWindow(this.effectImageWidget);
    if (this.effectImageWidget != null) {
      this.effectImageWidget.y += 50;
    }
    if (this._effectPreviewer != null) {
      this._effectPreviewer.visible = true;
      this._effectPreviewer.update(figure, effectId);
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
  get placeholderImage() {
    return this._widgetRoot?.findChildByName("placeholder_image");
  }
  get productPreviewBitmap() {
    return this._widgetRoot?.findChildByName("product_preview");
  }
  get avatarImageWidget() {
    return this._widgetRoot?.findChildByName("avatar_image_widget");
  }
  get badgeImageWidget() {
    return this._widgetRoot?.findChildByName("badge_image_widget");
  }
  get petImageWidget() {
    return this._widgetRoot?.findChildByName("pet_image_widget");
  }
  get effectImageWidget() {
    return this._widgetRoot?.findChildByName("effect_image_widget");
  }
  get unknownImageWindow() {
    return this._widgetRoot?.findChildByName("unknown_image");
  }
};
