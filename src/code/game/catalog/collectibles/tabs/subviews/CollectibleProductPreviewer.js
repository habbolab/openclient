var CollectibleProductPreviewer = class {
  constructor(e, t, r, a, s = null, o = null, d = null, c = null) {
    this._productPreviewBitmap = e;
    this._badgeImageWidget = t;
    this._petImageWidget = r;
    this._unknownImageWindow = a;
    this._hostWidgetWindow = s;
    this._placeholderImage = o;
    if (d != null && c != null) {
      this._effectPreviewer = new CollectibleEffectPreviewer(d, c);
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
  set imageResult(e) {
    this.clearPreviewer();
    if (this._productPreviewBitmap != null && e != null) {
      this._imageRequestId = e.id;
      this.setPreviewImage(e.data);
    }
  }
  set avatarResult(e) {
    this.clearPreviewer();
    let t = this._hostWidgetWindow?.widget;
    if (!(this._hostWidgetWindow == null || t == null)) {
      this._hostWidgetWindow.visible = true;
      t.figure = e;
    }
  }
  set badgeResult(e) {
    this.clearPreviewer();
    let t = this._badgeImageWidget?.widget;
    if (!(this._badgeImageWidget == null || t == null)) {
      this._badgeImageWidget.visible = true;
      t.badgeId = e;
    }
  }
  set petResult(e) {
    this.clearPreviewer();
    let t = this._petImageWidget?.widget;
    if (!(this._petImageWidget == null || t == null)) {
      this._petImageWidget.visible = true;
      t.figure = e;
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
  imageReady(e, t) {
    if (this._imageRequestId === e && this._productPreviewBitmap != null) {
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
  setPreviewImage(e) {
    if (this._productPreviewBitmap != null) {
      if (e == null) {
        this._productPreviewBitmap.visible = false;
        return;
      }
      this._productPreviewBitmap.bitmap = e.clone();
      this._productPreviewBitmap.visible = true;
    }
  }
};
