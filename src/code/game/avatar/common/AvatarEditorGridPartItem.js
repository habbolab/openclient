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
    for (let part of partSet?.parts ?? [])
      this._colorLayerCount = Math.max(this._colorLayerCount, part.colorLayerIndex);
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
  avatarImageReady(event) {
    if (this.analyzePartLayers()) {
      this.updateThumbVisualization();
    }
  }
  onMouseOut = __name((event) => {
    if (!this._isSelected && this._bGCOLOR != null) {
      this._bGCOLOR.visible = false;
    }
    if (this._bGCOLOR != null) {
      this._bGCOLOR.blend = 1;
    }
  }, "onMouseOut");
  onMouseOver = __name((event) => {
    if (!this._isSelected && this._bGCOLOR != null) {
      this._bGCOLOR.visible = true;
      this._bGCOLOR.blend = 0.5;
    }
    false;
  }, "onMouseOver");
  updateThumbVisualization() {
    if (this._window == null || this._window.disposed) return;
    let bitmapWindow = this._window.findChildByName("bitmap");
    if (bitmapWindow != null) {
      let thumb = null;
      if (this._iconImage != null && !this._useColors) {
        thumb = this._iconImage;
      } else {
        thumb = this.renderThumb();
      }
      if (thumb != null) {
        let bitmap = bitmapWindow.bitmap ?? new BitmapData(bitmapWindow.width, bitmapWindow.height, true, 16777215);
        bitmap.fillRect(bitmap.rect, 16777215);
        let offsetX = Math.trunc((bitmap.width - thumb.width) / 2);
        let offsetY = Math.trunc((bitmap.height - thumb.height) / 2);
        bitmap.copyPixels(thumb, thumb.rect, new FlashPoint(offsetX, offsetY), null, null, true);
        if (this._isDisabledForWearing) {
          this.setAlpha(bitmap, 0.2);
        }
        bitmapWindow.bitmap = bitmap;
      }
    }
    let clubIcon = this._window.findChildByTag("CLUB_ICON");
    let sellableIcon = this._window.findChildByTag("SELLABLE_ICON");
    if (this._partSet != null) {
      if (clubIcon != null) {
        clubIcon.visible = this._partSet.clubLevel > 0;
      }
      if (sellableIcon != null) {
        sellableIcon.visible = this._partSet.isSellable;
      }
    } else {
      if (clubIcon != null) {
        clubIcon.visible = false;
      }
      if (sellableIcon != null) {
        sellableIcon.visible = false;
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
    let directionIndex = 0;
    let directionFound = false;
    let bounds = new FlashRectangle();
    for (let part of this._partSet.parts) {
      let asset = null;
      if (directionFound)
        asset = TypeCast.as({
          value: this._renderManager.getAssetByName(this.getAssetName(part, directionIndex)),
          classType: BitmapDataAsset,
        });
      else
        for (
          directionIndex = 0;
          !directionFound && directionIndex < AvatarEditorGridPartItem.THUMB_DIRECTIONS.length;
        ) {
          asset = TypeCast.as({
            value: this._renderManager.getAssetByName(this.getAssetName(part, directionIndex)),
            classType: BitmapDataAsset,
          });
          if (asset?.content != null) {
            directionFound = true;
          } else {
            directionIndex++;
          }
        }
      if (asset?.content != null) {
        bounds = bounds.union(
          new FlashRectangle(-asset.offset.x, -asset.offset.y, asset.rectangle.width, asset.rectangle.height),
        );
      }
    }
    return bounds.width > 0 ? ((this._layerBounds = bounds), true) : false;
  }
  renderThumb() {
    if (this._partSet == null || this._model == null) return null;
    if (this._layerBounds == null && !this.analyzePartLayers()) {
      if (AvatarEditorGridPartItem._defaultPartImage == null) {
        let avatarEditorDownloadIcon = this._model.controller.manager.windowManager.assets.getAssetByName(
          "avatar_editor_avatar_editor_download_icon",
        );
        AvatarEditorGridPartItem._defaultPartImage = avatarEditorDownloadIcon?.content;
      }
      return AvatarEditorGridPartItem._defaultPartImage;
    }
    if (this._renderManager == null || this._layerBounds == null) return null;
    let bitmapData = new BitmapData(this._layerBounds.width, this._layerBounds.height, true, 16777215);
    let directionIndex = 0;
    let directionFound = false;
    let parts = [...this._partSet.parts].sort(this.sortByDrawOrder);
    for (let part of parts) {
      let asset = null;
      if (directionFound)
        asset = TypeCast.as({
          value: this._renderManager.getAssetByName(this.getAssetName(part, directionIndex)),
          classType: BitmapDataAsset,
        });
      else
        for (
          directionIndex = 0;
          !directionFound && directionIndex < AvatarEditorGridPartItem.THUMB_DIRECTIONS.length;
        ) {
          asset = TypeCast.as({
            value: this._renderManager.getAssetByName(this.getAssetName(part, directionIndex)),
            classType: BitmapDataAsset,
          });
          if (asset?.content != null) {
            directionFound = true;
          } else {
            directionIndex++;
          }
        }
      if (asset?.content == null) continue;
      let content = asset.content;
      let offsetX = -asset.offset.x - this._layerBounds.x;
      let offsetY = -asset.offset.y - this._layerBounds.y;
      let colorTransform = null;
      if (this._useColors && part.colorLayerIndex > 0) {
        colorTransform = this._colors?.[part.colorLayerIndex - 1]?.colorTransform ?? null;
      }
      if (colorTransform != null) {
        let flashRectangle = new FlashRectangle(offsetX, offsetY, asset.rectangle.width, asset.rectangle.height);
        bitmapData.draw(
          content,
          new FlashMatrix(1, 0, 0, 1, -asset.rectangle.x + offsetX, -asset.rectangle.y + offsetY),
          colorTransform,
          null,
          flashRectangle,
        );
      } else bitmapData.copyPixels(content, asset.rectangle, new FlashPoint(offsetX, offsetY), null, null, true);
    }
    return bitmapData;
  }
  setAlpha(bitmapData, alpha) {
    let flashRectangle = new FlashRectangle(0, 0, bitmapData.width, bitmapData.height);
    let colorTransform = new ColorTransform();
    colorTransform.alphaMultiplier = alpha;
    bitmapData.colorTransform(flashRectangle, colorTransform);
    return bitmapData;
  }
  sortByDrawOrder = __name((partA, partB) => {
    let drawOrderA = AvatarEditorGridPartItem.DRAW_ORDER.indexOf(partA.type);
    let drawOrderB = AvatarEditorGridPartItem.DRAW_ORDER.indexOf(partB.type);
    return drawOrderA < drawOrderB
      ? -1
      : drawOrderA > drawOrderB
        ? 1
        : partA.index < partB.index
          ? -1
          : partA.index > partB.index
            ? 1
            : 0;
  }, "sortByDrawOrder");
  getAssetName(part, directionIndex) {
    return `${FigureData.SCALE}_${FigureData.ACTION}_${part.type}_${part.id}_${AvatarEditorGridPartItem.THUMB_DIRECTIONS[directionIndex]}_${FigureData.DEFAULT_FRAME}`;
  }
};
