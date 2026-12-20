var CollectibleProductPreviewer = class {
  constructor(
    productPreviewBitmap,
    badgeImageWidget,
    petImageWidget,
    unknownImageWindow,
    hostWidgetWindow = null,
    placeholderImage = null,
    d = null,
    avatarRenderManager = null,
  ) {
    this._productPreviewBitmap = productPreviewBitmap;
    this._badgeImageWidget = badgeImageWidget;
    this._petImageWidget = petImageWidget;
    this._unknownImageWindow = unknownImageWindow;
    this._hostWidgetWindow = hostWidgetWindow;
    this._placeholderImage = placeholderImage;
    if (d != null && avatarRenderManager != null) {
      this._effectPreviewer = new CollectibleEffectPreviewer(d, avatarRenderManager);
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
  set avatarResult(e) {
    this.clearPreviewer();
    let widget = this._hostWidgetWindow?.widget;
    if (!(this._hostWidgetWindow == null || widget == null)) {
      this._hostWidgetWindow.visible = true;
      widget.figure = e;
    }
  }
  set badgeResult(e) {
    this.clearPreviewer();
    let widget = this._badgeImageWidget?.widget;
    if (!(this._badgeImageWidget == null || widget == null)) {
      this._badgeImageWidget.visible = true;
      widget.badgeId = e;
    }
  }
  set petResult(e) {
    this.clearPreviewer();
    let widget = this._petImageWidget?.widget;
    if (!(this._petImageWidget == null || widget == null)) {
      this._petImageWidget.visible = true;
      widget.figure = e;
    }
  }
  setEffectResult(e, t) {
    this.clearPreviewer();
    if (this._effectPreviewer != null) {
      this._effectPreviewer.visible = true;
      this._effectPreviewer.update(e, t);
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
  imageReady(e, bitmapData) {
    if (this._imageRequestId === e && this._productPreviewBitmap != null) {
      this.setPreviewImage(bitmapData);
    }
  }
  imageFailed(e) {}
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
