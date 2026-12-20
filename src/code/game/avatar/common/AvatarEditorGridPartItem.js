var AvatarEditorGridPartItem = class AvatarEditorGridPartItem {
  static {
    __name(this, "AvatarEditorGridPartItem");
  }
  static _defaultPartImage = null;
  static THUMB_DIRECTIONS = [2, 6, 0, 4, 3, 1];
  static DRAW_ORDER = [
    AvatarFigurePartType.MISC_UNDER,
    AvatarFigurePartType.LEFT_HAND_ITEM,
    AvatarFigurePartType.LEFT_HAND,
    AvatarFigurePartType.LEFT_SLEEVE,
    AvatarFigurePartType.LEFT_COAT_SLEEVE,
    AvatarFigurePartType.MISC_LEFT,
    AvatarFigurePartType.PET_LEFT,
    AvatarFigurePartType.BODY,
    AvatarFigurePartType.SHOES,
    AvatarFigurePartType.LEGS,
    AvatarFigurePartType.CHEST,
    AvatarFigurePartType.CHEST_ACCESSORY,
    AvatarFigurePartType.COAT_CHEST,
    AvatarFigurePartType.CHEST_PRINT,
    AvatarFigurePartType.MISC,
    AvatarFigurePartType.PET,
    AvatarFigurePartType.WAIST_ACCESSORY,
    AvatarFigurePartType.RIGHT_HAND,
    AvatarFigurePartType.RIGHT_SLEEVE,
    AvatarFigurePartType.RIGHT_COAT_SLEEVE,
    AvatarFigurePartType.MISC_RIGHT,
    AvatarFigurePartType.PET_RIGHT,
    AvatarFigurePartType.HEAD,
    AvatarFigurePartType.FACE,
    AvatarFigurePartType.EYES,
    AvatarFigurePartType.HAIR,
    AvatarFigurePartType.HAIR_BIG,
    AvatarFigurePartType.FACE_ACCESSORY,
    AvatarFigurePartType.EYE_ACCESSORY,
    AvatarFigurePartType.HEAD_ACCESSORY,
    AvatarFigurePartType.HEAD_ACCESSORY_EXTRA,
    AvatarFigurePartType.RIGHT_HAND_ITEM,
    AvatarFigurePartType.MISC_OVER,
  ];
  _model;
  _window;
  _bGCOLOR;
  _partSet;
  _colors;
  _useColors;
  _isSelected = false;
  _iconImage;
  _layerBounds = null;
  _colorLayerCount = 0;
  _renderManager;
  _previewerDisposed = false;
  _isDisabledForWearing;
  constructor(window, model, partSet, colors, useColors = true, isDisabledForWearing = false) {
    this._model = model;
    this._partSet = partSet;
    this._window = window;
    this._bGCOLOR = this._window.findChildByTag("BG_COLOR");
    this._colors = colors;
    this._useColors = useColors;
    this._isDisabledForWearing = isDisabledForWearing;
    this._iconImage = partSet == null ? new BitmapData(1, 1, true, 16777215) : null;
    for (let d of partSet?.parts ?? []) this._colorLayerCount = Math.max(this._colorLayerCount, d.colorLayerIndex);
    this._renderManager = this._model.controller.manager.avatarRenderManager_;
    this._window.addEventListener?.(WindowMouseEvent.OVER, this.onMouseOver);
    this._window.addEventListener?.(WindowMouseEvent.OUT, this.onMouseOut);
    this.updateThumbVisualization();
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._model = null;
      this._partSet = null;
      this._window?.dispose();
      this._window = null;
      this._iconImage?.dispose();
      this._iconImage = null;
      this._bGCOLOR = null;
      this._layerBounds = null;
      this._renderManager = null;
      this._colors = null;
      this._previewerDisposed = true;
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get view() {
    return this._window;
  }
  get isSelected() {
    return this._isSelected;
  }
  set isSelected(isSelected) {
    this._isSelected = isSelected;
    this.updateThumbVisualization();
  }
  get id() {
    return this._partSet?.id ?? -1;
  }
  get colorLayerCount() {
    return this._colorLayerCount;
  }
  update() {
    this.updateThumbVisualization();
  }
  set iconImage(iconImage) {
    this._iconImage = iconImage;
    this.updateThumbVisualization();
  }
  get partSet() {
    return this._partSet;
  }
  set colors(colors) {
    this._colors = colors;
    this.updateThumbVisualization();
  }
  get isDisabledForWearing() {
    return this._isDisabledForWearing;
  }
  avatarImageReady(e) {
    if (this.analyzePartLayers()) {
      this.updateThumbVisualization();
    }
  }
  onMouseOut = __name((e) => {
    if (!this._isSelected && this._bGCOLOR != null) {
      this._bGCOLOR.visible = false;
    }
    if (this._bGCOLOR != null) {
      this._bGCOLOR.blend = 1;
    }
  }, "onMouseOut");
  onMouseOver = __name((e) => {
    if (!this._isSelected && this._bGCOLOR != null) {
      this._bGCOLOR.visible = true;
      this._bGCOLOR.blend = 0.5;
    }
    false;
  }, "onMouseOver");
  updateThumbVisualization() {
    if (this._window == null || this._window.disposed) return;
    let childByName = this._window.findChildByName("bitmap");
    if (childByName != null) {
      let a = null;
      if (this._iconImage != null && !this._useColors) {
        a = this._iconImage;
      } else {
        a = this.renderThumb();
      }
      if (a != null) {
        let bitmap = childByName.bitmap ?? new BitmapData(childByName.width, childByName.height, true, 16777215);
        bitmap.fillRect(bitmap.rect, 16777215);
        let o = Math.trunc((bitmap.width - a.width) / 2);
        let d = Math.trunc((bitmap.height - a.height) / 2);
        bitmap.copyPixels(a, a.rect, new FlashPoint(o, d), null, null, true);
        if (this._isDisabledForWearing) {
          this.setAlpha(bitmap, 0.2);
        }
        childByName.bitmap = bitmap;
      }
    }
    let childByTag = this._window.findChildByTag("CLUB_ICON");
    let childByTag2 = this._window.findChildByTag("SELLABLE_ICON");
    if (this._partSet != null) {
      if (childByTag != null) {
        childByTag.visible = this._partSet.clubLevel > 0;
      }
      if (childByTag2 != null) {
        childByTag2.visible = this._partSet.isSellable;
      }
    } else {
      if (childByTag != null) {
        childByTag.visible = false;
      }
      if (childByTag2 != null) {
        childByTag2.visible = false;
      }
    }
    if (this._bGCOLOR != null) {
      this._bGCOLOR.visible = this._isSelected;
      this._bGCOLOR.blend = 1;
    }
    this._window.invalidate();
  }
  analyzePartLayers() {
    if (
      this._model == null ||
      this._partSet?.parts == null ||
      this._partSet.parts.length === 0 ||
      this._renderManager == null
    ) {
      this._layerBounds = null;
      return false;
    }
    let figureContainer = this._renderManager.createFigureContainer(`${this._partSet.type}-${this._partSet.id}`);
    if (figureContainer == null || !this._renderManager.isFigureReady(figureContainer)) {
      this._renderManager.downloadFigure(figureContainer, this);
      return false;
    }
    let t = 0;
    let r = false;
    let a = new FlashRectangle();
    for (let s of this._partSet.parts) {
      let o = null;
      if (r)
        o = TypeCast.as({
          value: this._renderManager.getAssetByName(this.getAssetName(s, t)),
          classType: BitmapDataAsset,
        });
      else
        for (t = 0; !r && t < AvatarEditorGridPartItem.THUMB_DIRECTIONS.length;) {
          o = TypeCast.as({
            value: this._renderManager.getAssetByName(this.getAssetName(s, t)),
            classType: BitmapDataAsset,
          });
          if (o?.content != null) {
            r = true;
          } else {
            t++;
          }
        }
      if (o?.content != null) {
        a = a.union(new FlashRectangle(-o.offset.x, -o.offset.y, o.rectangle.width, o.rectangle.height));
      }
    }
    return a.width > 0 ? ((this._layerBounds = a), true) : false;
  }
  renderThumb() {
    if (this._partSet == null || this._model == null) return null;
    if (this._layerBounds == null && !this.analyzePartLayers()) {
      if (AvatarEditorGridPartItem._defaultPartImage == null) {
        let assetByName = this._model.controller.manager.windowManager.assets.getAssetByName(
          "avatar_editor_avatar_editor_download_icon",
        );
        AvatarEditorGridPartItem._defaultPartImage = assetByName?.content;
      }
      return AvatarEditorGridPartItem._defaultPartImage;
    }
    if (this._renderManager == null || this._layerBounds == null) return null;
    let bitmapData = new BitmapData(this._layerBounds.width, this._layerBounds.height, true, 16777215);
    let t = 0;
    let r = false;
    let a = [...this._partSet.parts].sort(this.sortByDrawOrder);
    for (let s of a) {
      let o = null;
      if (r)
        o = TypeCast.as({
          value: this._renderManager.getAssetByName(this.getAssetName(s, t)),
          classType: BitmapDataAsset,
        });
      else
        for (t = 0; !r && t < AvatarEditorGridPartItem.THUMB_DIRECTIONS.length;) {
          o = TypeCast.as({
            value: this._renderManager.getAssetByName(this.getAssetName(s, t)),
            classType: BitmapDataAsset,
          });
          if (o?.content != null) {
            r = true;
          } else {
            t++;
          }
        }
      if (o?.content == null) continue;
      let content = o.content;
      let c = -o.offset.x - this._layerBounds.x;
      let f = -o.offset.y - this._layerBounds.y;
      let l = null;
      if (this._useColors && s.colorLayerIndex > 0) {
        l = this._colors?.[s.colorLayerIndex - 1]?.colorTransform ?? null;
      }
      if (l != null) {
        let flashRectangle = new FlashRectangle(c, f, o.rectangle.width, o.rectangle.height);
        bitmapData.draw(
          content,
          new FlashMatrix(1, 0, 0, 1, -o.rectangle.x + c, -o.rectangle.y + f),
          l,
          null,
          flashRectangle,
        );
      } else bitmapData.copyPixels(content, o.rectangle, new FlashPoint(c, f), null, null, true);
    }
    return bitmapData;
  }
  setAlpha(bitmapData, t) {
    let flashRectangle = new FlashRectangle(0, 0, bitmapData.width, bitmapData.height);
    let colorTransform = new ColorTransform();
    colorTransform.alphaMultiplier = t;
    bitmapData.colorTransform(flashRectangle, colorTransform);
    return bitmapData;
  }
  sortByDrawOrder = __name((e, t) => {
    let index = AvatarEditorGridPartItem.DRAW_ORDER.indexOf(e.type);
    let index2 = AvatarEditorGridPartItem.DRAW_ORDER.indexOf(t.type);
    return index < index2 ? -1 : index > index2 ? 1 : e.index < t.index ? -1 : e.index > t.index ? 1 : 0;
  }, "sortByDrawOrder");
  getAssetName(e, t) {
    return `${FigureData.SCALE}_${FigureData.ACTION}_${e.type}_${e.id}_${AvatarEditorGridPartItem.THUMB_DIRECTIONS[t]}_${FigureData.DEFAULT_FRAME}`;
  }
};
