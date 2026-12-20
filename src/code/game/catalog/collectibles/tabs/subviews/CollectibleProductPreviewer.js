var CollectibleProductPreviewer = class {
  constructor(
    productPreviewBitmap,
    badgeImageWidget,
    petImageWidget,
    unknownImageWindow,
    hostWidgetWindow = null,
    placeholderImage = null,
    effectWidgetWindow = null,
    avatarRenderManager = null,
  ) {
    this._productPreviewBitmap = productPreviewBitmap;
    this._badgeImageWidget = badgeImageWidget;
    this._petImageWidget = petImageWidget;
    this._unknownImageWindow = unknownImageWindow;
    this._hostWidgetWindow = hostWidgetWindow;
    this._placeholderImage = placeholderImage;
    if (effectWidgetWindow != null && avatarRenderManager != null) {
      this._effectPreviewer = new CollectibleEffectPreviewer(effectWidgetWindow, avatarRenderManager);
    }
    this.clearPreviewer();
  }
  static {
    __name(this, "CollectibleProductPreviewer");
  }
  _imageRequestId = -1;
  _effectPreviewer = null;
  _disposed = false;
  clearPreviewer() {
    this._imageRequestId = -1;
    if (this._hostWidgetWindow != null) {
      this._hostWidgetWindow.visible = false;
    }
    if (this._productPreviewBitmap != null) {
      this._productPreviewBitmap.visible = false;
    }
    if (this._badgeImageWidget != null) {
      this._badgeImageWidget.visible = false;
    }
    if (this._placeholderImage != null) {
      this._placeholderImage.visible = false;
    }
    if (this._petImageWidget != null) {
      this._petImageWidget.visible = false;
    }
    if (this._effectPreviewer != null) {
      this._effectPreviewer.visible = false;
    }
    if (this._unknownImageWindow != null) {
      this._unknownImageWindow.visible = false;
    }
  }
  set imageResult(unknownHabboRoom1) {
    this.clearPreviewer();
    if (this._productPreviewBitmap != null && unknownHabboRoom1 != null) {
      this._imageRequestId = unknownHabboRoom1.id;
      this.setPreviewImage(unknownHabboRoom1.data);
    }
  }
  set avatarResult(figure) {
    this.clearPreviewer();
    let widget = this._hostWidgetWindow?.widget;
    if (!(this._hostWidgetWindow == null || widget == null)) {
      this._hostWidgetWindow.visible = true;
      widget.figure = figure;
    }
  }
  set badgeResult(badgeId) {
    this.clearPreviewer();
    let widget = this._badgeImageWidget?.widget;
    if (!(this._badgeImageWidget == null || widget == null)) {
      this._badgeImageWidget.visible = true;
      widget.badgeId = badgeId;
    }
  }
  set petResult(figure) {
    this.clearPreviewer();
    let widget = this._petImageWidget?.widget;
    if (!(this._petImageWidget == null || widget == null)) {
      this._petImageWidget.visible = true;
      widget.figure = figure;
    }
  }
  setEffectResult(figure, effectId) {
    this.clearPreviewer();
    if (this._effectPreviewer != null) {
      this._effectPreviewer.visible = true;
      this._effectPreviewer.update(figure, effectId);
    }
  }
  setUnknownImage() {
    this.clearPreviewer();
    if (this._unknownImageWindow != null) {
      this._unknownImageWindow.visible = true;
    }
  }
  setPlaceholder() {
    this.clearPreviewer();
    if (this._placeholderImage != null) {
      this._placeholderImage.visible = true;
    }
  }
  imageReady(imageId, bitmapData) {
    if (this._imageRequestId === imageId && this._productPreviewBitmap != null) {
      this.setPreviewImage(bitmapData);
    }
  }
  imageFailed(imageId) {}
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._effectPreviewer?.dispose();
      this._effectPreviewer = null;
      this._imageRequestId = -1;
      this._productPreviewBitmap = null;
      this._badgeImageWidget = null;
      this._petImageWidget = null;
      this._unknownImageWindow = null;
      this._hostWidgetWindow = null;
      this._placeholderImage = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  setPreviewImage(bitmapData) {
    if (this._productPreviewBitmap != null) {
      if (bitmapData == null) {
        this._productPreviewBitmap.visible = false;
        return;
      }
      this._productPreviewBitmap.bitmap = bitmapData.clone();
      this._productPreviewBitmap.visible = true;
    }
  }
};
