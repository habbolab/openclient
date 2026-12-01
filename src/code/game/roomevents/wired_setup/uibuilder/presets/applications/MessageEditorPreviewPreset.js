var MessageEditorPreviewPreset = class MessageEditorPreviewPreset extends WiredUIPreset {
  static {
    __name(this, "MessageEditorPreviewPreset");
  }
  static EXPANDED_BOTTOM_PADDING = 5;
  _container;
  _bitmapData = null;
  _minPreviewAreaHeight = 0;
  _heightOutsidePreview = 0;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset() {
    this._container = this._presetWiredStyle.createMessageEditorPreview();
    this._container.enableLookupCache();
    this._minPreviewAreaHeight = this.previewArea.height;
    this._heightOutsidePreview = this._container.height - this._minPreviewAreaHeight;
    this.previewTitle.textColor = this._presetWiredStyle.softTextColor;
  }
  update(e, t, r, a, s) {
    let o =
      this._roomEvents.roomUI == null
        ? null
        : this._roomEvents.roomUI.createChatMessagePreviewBitmap(e, t, r | 0, a | 0, s | 0);
    this.setBitmap(o);
  }
  setBitmap(e) {
    this.previewBitmap.bitmap = null;
    if (this._bitmapData != null) {
      this._bitmapData.dispose();
      this._bitmapData = null;
    }
    if (e == null) {
      this.setPreviewAreaHeight(this._minPreviewAreaHeight);
      return;
    }
    let t = Math.min(1, this.previewArea.width / e.width);
    let r = Math.ceil(e.height * t) | 0;
    let a = Math.max(this._minPreviewAreaHeight, r) | 0;
    this.setPreviewAreaHeight(
      a,
      a > this._minPreviewAreaHeight ? MessageEditorPreviewPreset.EXPANDED_BOTTOM_PADDING : 0,
    );
    let s = Math.min(1, t, this.previewArea.height / e.height);
    if (s < 1) {
      this._bitmapData = new BitmapData(Math.max(1, (e.width * s) | 0), Math.max(1, (e.height * s) | 0), true, 0);
      this._bitmapData.draw(e, new FlashMatrix(s, 0, 0, s), null, null, null, true);
      e.dispose();
    } else {
      this._bitmapData = e;
    }
    this.previewBitmap.bitmap = this._bitmapData;
    this.previewBitmap.width = this._bitmapData.width;
    this.previewBitmap.height = this._bitmapData.height;
    this.positionBitmap();
  }
  setPreviewAreaHeight(e, t = 0) {
    this._container.height = this._heightOutsidePreview + e + t;
    this.previewArea.height = e;
  }
  positionBitmap() {
    this.previewBitmap.x = ((this.previewArea.width - this.previewBitmap.width) / 2) | 0;
    this.previewBitmap.y = ((this.previewArea.height - this.previewBitmap.height) / 2) | 0;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = e;
    this.previewTitle.width = e;
    this.previewArea.width = e;
    this.positionBitmap();
  }
  get window() {
    return this._container;
  }
  dispose() {
    if (!this.disposed) {
      this.previewBitmap.bitmap = null;
      if (this._bitmapData != null) {
        this._bitmapData.dispose();
        this._bitmapData = null;
      }
      this._container.dispose();
      this._container = null;
      super.dispose();
    }
  }
  get previewTitle() {
    return this._container.findChildByName("preview_title");
  }
  get previewArea() {
    return this._container.findChildByName("preview_area");
  }
  get previewBitmap() {
    return this._container.findChildByName("preview_bitmap");
  }
};
