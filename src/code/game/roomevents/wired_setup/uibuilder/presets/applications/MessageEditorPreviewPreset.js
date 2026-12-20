var MessageEditorPreviewPreset = class MessageEditorPreviewPreset extends WiredUIPreset {
  static {
    __name(this, "MessageEditorPreviewPreset");
  }
  static EXPANDED_BOTTOM_PADDING = 5;
  _container;
  _bitmapData = null;
  _minPreviewAreaHeight = 0;
  _heightOutsidePreview = 0;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset() {
    this._container = this._presetWiredStyle.createMessageEditorPreview();
    this._container.enableLookupCache();
    this._minPreviewAreaHeight = this.previewArea.height;
    this._heightOutsidePreview = this._container.height - this._minPreviewAreaHeight;
    this.previewTitle.textColor = this._presetWiredStyle.softTextColor;
  }
  update(text, userName, styleId, chatType, bubbleWidth) {
    let previewBitmapData =
      this._roomEvents.roomUI == null
        ? null
        : this._roomEvents.roomUI.createChatMessagePreviewBitmap(
            text,
            userName,
            styleId | 0,
            chatType | 0,
            bubbleWidth | 0,
          );
    this.setBitmap(previewBitmapData);
  }
  setBitmap(bitmapData) {
    this.previewBitmap.bitmap = null;
    if (this._bitmapData != null) {
      this._bitmapData.dispose();
      this._bitmapData = null;
    }
    if (bitmapData == null) {
      this.setPreviewAreaHeight(this._minPreviewAreaHeight);
      return;
    }
    let scale = Math.min(1, this.previewArea.width / bitmapData.width);
    let scaledHeight = Math.ceil(bitmapData.height * scale) | 0;
    let areaHeight = Math.max(this._minPreviewAreaHeight, scaledHeight) | 0;
    this.setPreviewAreaHeight(
      areaHeight,
      areaHeight > this._minPreviewAreaHeight ? MessageEditorPreviewPreset.EXPANDED_BOTTOM_PADDING : 0,
    );
    let fitScale = Math.min(1, scale, this.previewArea.height / bitmapData.height);
    if (fitScale < 1) {
      this._bitmapData = new BitmapData(
        Math.max(1, (bitmapData.width * fitScale) | 0),
        Math.max(1, (bitmapData.height * fitScale) | 0),
        true,
        0,
      );
      this._bitmapData.draw(bitmapData, new FlashMatrix(fitScale, 0, 0, fitScale), null, null, null, true);
      bitmapData.dispose();
    } else {
      this._bitmapData = bitmapData;
    }
    this.previewBitmap.bitmap = this._bitmapData;
    this.previewBitmap.width = this._bitmapData.width;
    this.previewBitmap.height = this._bitmapData.height;
    this.positionBitmap();
  }
  setPreviewAreaHeight(areaHeight, bottomPadding = 0) {
    this._container.height = this._heightOutsidePreview + areaHeight + bottomPadding;
    this.previewArea.height = areaHeight;
  }
  positionBitmap() {
    this.previewBitmap.x = ((this.previewArea.width - this.previewBitmap.width) / 2) | 0;
    this.previewBitmap.y = ((this.previewArea.height - this.previewBitmap.height) / 2) | 0;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
    this.previewTitle.width = width;
    this.previewArea.width = width;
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
