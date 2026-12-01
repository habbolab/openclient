var ProductImageWidget = class ProductImageWidget {
  constructor(e, t) {
    this._widgetWindow = e;
    this._windowManager = t;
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
  set productInfo(e) {
    this._info = e;
    this.previewImage(e);
  }
  get properties() {
    if (this._disposed) return [];
    let e = this._windowManager?.getThemeManager().getPropertyDefaults(this._widgetWindow?.style ?? 0) ?? null;
    let t = [];
    let r = e?.get(ProductImageWidget.PIVOT_POINT_KEY) ?? null;
    if (r != null) {
      t.push(r.withValue(PivotPoint.PIVOT_NAMES[this._pivot]));
    }
    return t;
  }
  set properties(e) {
    for (let t of e)
      if (t.key === ProductImageWidget.PIVOT_POINT_KEY) {
        this.pivot = PivotPoint.pivotFromName(String(t.value));
      }
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get pivot() {
    return this._pivot;
  }
  set pivot(e) {
    this._pivot = e;
    let t = this.productPreviewBitmap;
    let r = this.badgeImageWidget?.widget;
    if (t != null) {
      t.pivotPoint = e;
    }
    if (r != null) {
      r.pivotPoint = e;
    }
    if (this.placeholderImage != null) {
      this.placeholderImage.pivotPoint = e;
    }
    this.refresh();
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
  set unknownImageUri(e) {
    if (this.unknownImageWindow != null) {
      this.unknownImageWindow.assetUri = e;
    }
  }
  previewImage(e) {
    if (e == null) {
      this.setUnknownImage();
      return;
    }
    if (!this.handlePreviewImageEasterEgg(e))
      switch (e.productTypeId) {
        case ProductCategoryEnum.UNKNOWN:
          this.setUnknownImage();
          break;
        case ProductCategoryEnum.CLOTHING: {
          let t = this._windowManager?.sessionDataManager ?? null;
          let r = this._windowManager?.avatarRenderer ?? null;
          if (t == null || r == null) {
            this.clearPreviewer();
            break;
          }
          this.avatarResult = r.getFigureStringWithFigureIds(t.figure, t.gender, e.figureSetIds);
          break;
        }
        case ProductCategoryEnum.FLOOR_ITEM: {
          let t = this._windowManager?.sessionDataManager?.getFloorItemData(parseInt(e.itemTypeId, 10)) ?? null;
          if (t == null) {
            this.clearPreviewer();
            break;
          }
          this.imageResult =
            this._windowManager?.roomEngine?.getFurnitureImage(t.id, new Vector3d(90, 0, 0), 64, this) ?? null;
          break;
        }
        case ProductCategoryEnum.WALL_ITEM: {
          let t = this._windowManager?.sessionDataManager?.getWallItemData(parseInt(e.itemTypeId, 10)) ?? null;
          if (t == null) {
            this.clearPreviewer();
            break;
          }
          if (ProductPreviewUtils.categoryMapping("I", t.id) === 1) {
            this.imageResult =
              this._windowManager?.roomEngine?.getWallItemImage(t.id, new Vector3d(90), 64, this, 0, e.extraData) ??
              null;
          } else {
            this.clearPreviewer();
          }
          break;
        }
        case ProductCategoryEnum.BADGE:
          this.badgeResult = e.itemTypeId;
          break;
        case ProductCategoryEnum.PET:
          this.petResult = e.petFigureString;
          break;
        case ProductCategoryEnum.CHAT_STYLE: {
          let t = new ImageResult();
          t.data =
            this._windowManager != null
              ? ProductPreviewUtils.createChatItemPreview(this._windowManager, parseInt(e.itemTypeId, 10))
              : null;
          if (t.data == null) {
            this.clearPreviewer();
            break;
          }
          this.imageResult = t;
          break;
        }
        case ProductCategoryEnum.AVATAR_EFFECT:
          if (e.itemTypeId.length === 0) {
            this.clearPreviewer();
            break;
          }
          this.setEffectResult(this._windowManager?.sessionDataManager?.figure ?? "", parseInt(e.itemTypeId, 10));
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
  imageReady(e, t) {
    if (this._imageRequestId === e && this.productPreviewBitmap != null) {
      this.setPreviewImage(t);
    }
  }
  imageFailed(e) {}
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
  handlePreviewImageEasterEgg(e) {
    if (e.productTypeId === this._lastProductTypeId && e.itemTypeId === this._lastItemTypeId) {
      this._sameProductCount += 1;
    } else {
      this._sameProductCount = 1;
    }
    this._lastProductTypeId = e.productTypeId;
    this._lastItemTypeId = e.itemTypeId;
    if (e.productTypeId === ProductCategoryEnum.CHAT_STYLE) {
      let t = "";
      if (this._sameProductCount === 7) {
        t = "Evil Frank";
      }
      if (this._sameProductCount === 10) {
        t = "Bonne Blonde";
      }
      if (this._sameProductCount === 15) {
        t = "Furni fairy";
      }
      if (this._sameProductCount === 22) {
        t = "Wacky Wired";
      }
      if (this._sameProductCount === 35) {
        t = "Quacky duck";
      }
      if (this._sameProductCount === 70) {
        t = "Pixel poo";
      }
      if (this._sameProductCount === 100) {
        t = "Bobba filtered";
      }
      if (t.length > 0) {
        let r = new ImageResult();
        r.data =
          this._windowManager != null
            ? ProductPreviewUtils.createChatItemPreview(this._windowManager, parseInt(e.itemTypeId, 10), t)
            : null;
        return r.data == null ? false : ((this.imageResult = r), true);
      }
    }
    return false;
  }
  set imageResult(e) {
    this.clearPreviewer();
    if (e != null) {
      this._imageRequestId = e.id;
      this.setPreviewImage(e.data);
    }
  }
  centerWindow(e) {
    if (!(e == null || this._widgetRoot == null)) {
      e.x = this._widgetRoot.width / 2 - e.width / 2;
      e.y = this._widgetRoot.height / 2 - e.height / 2;
    }
  }
  set avatarResult(e) {
    this.clearPreviewer();
    if (this.avatarImageWidget != null) {
      this.avatarImageWidget.visible = true;
      let t = this.avatarImageWidget.widget;
      if (t != null) {
        t.figure = e;
      }
      this.centerWindow(this.avatarImageWidget);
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
  setEffectResult(e, t) {
    this.clearPreviewer();
    this.centerWindow(this.effectImageWidget);
    if (this.effectImageWidget != null) {
      this.effectImageWidget.y += 50;
    }
    if (this._effectPreviewer != null) {
      this._effectPreviewer.visible = true;
      this._effectPreviewer.update(e, t);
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
