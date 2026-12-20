var SeparatorWidget = class SeparatorWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("separator_xml")?.content,
    );
    this._canvas = this._widgetRoot?.getChildByName("canvas");
    this._children = this._widgetRoot?.getChildByName("children");
    this._canvas?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZE, this.onChange);
    this._canvas?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onChange);
    this._children?.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_ADDED, this.onChange);
    this._children?.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_REMOVED, this.onChange);
    this._children?.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, this.onChange);
    this._children?.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this.onChange);
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
      if (this._widgetRoot != null) {
        this._widgetRoot.width = this._widgetWindow.width;
        this._widgetRoot.height = this._widgetWindow.height;
      }
    }
  }
  static {
    __name(this, "SeparatorWidget");
  }
  static TYPE = "separator";
  static VERTICAL_KEY = `${SeparatorWidget.TYPE}:vertical`;
  static VERTICAL_DEFAULT = new PropertyStruct(SeparatorWidget.VERTICAL_KEY, false, PropertyStruct.BOOLEAN);
  static BORDER_IMAGE_HORIZONTAL = "illumina_light_separator_horizontal";
  static BORDER_IMAGE_VERTICAL = "illumina_light_separator_vertical";
  _disposed = false;
  _widgetRoot = null;
  _canvas = null;
  _canvasBitmap = null;
  _children = null;
  _vertical = !!SeparatorWidget.VERTICAL_DEFAULT.value;
  dispose() {
    if (!this._disposed) {
      this._canvasBitmap?.dispose();
      this._canvasBitmap = null;
      this._canvas?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZE, this.onChange);
      this._canvas?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onChange);
      this._canvas = null;
      this._children?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_ADDED, this.onChange);
      this._children?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_REMOVED, this.onChange);
      this._children?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, this.onChange);
      this._children?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this.onChange);
      this._children = null;
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return this._children?.iterator ?? EmptyIterator.INSTANCE;
  }
  get properties() {
    return this._disposed ? [] : [SeparatorWidget.VERTICAL_DEFAULT.withValue(this._vertical)];
  }
  set properties(properties) {
    if (!this._disposed)
      for (let property of properties)
        if (property.key === SeparatorWidget.VERTICAL_KEY) {
          this.vertical = !!property.value;
        }
  }
  get vertical() {
    return this._vertical;
  }
  set vertical(vertical) {
    this._vertical = vertical;
    this.refresh();
  }
  onChange = __name(() => {
    this.refresh();
  }, "onChange");
  refresh() {
    if (this._disposed || this._canvas == null || this._children == null) return;
    if (
      this._canvasBitmap == null ||
      this._canvasBitmap.width !== this._canvas.width ||
      this._canvasBitmap.height !== this._canvas.height
    ) {
      this._canvasBitmap?.dispose();
      this._canvasBitmap = new BitmapData(Math.max(1, this._canvas.width), Math.max(1, this._canvas.height), true, 0);
      this._canvas.bitmap = this._canvasBitmap;
    }
    this._canvasBitmap.lock();
    this._canvasBitmap.fillRect(new FlashRectangle(0, 0, this._canvas.width, this._canvas.height), 0);
    let borderAsset = this._windowManager?.assets.getAssetByName(
      this._vertical ? SeparatorWidget.BORDER_IMAGE_VERTICAL : SeparatorWidget.BORDER_IMAGE_HORIZONTAL,
    );
    let content = borderAsset?.content;
    if (borderAsset != null && content != null) {
      let position = this._vertical
        ? new FlashPoint(Math.trunc(this._canvas.width / 2) - 1, 0)
        : new FlashPoint(0, Math.trunc(this._canvas.height / 2) - 1);
      if (this._vertical)
        for (; position.y < this._canvas.height;) {
          this._canvasBitmap.copyPixels(content, borderAsset.rectangle, position);
          position.y += borderAsset.rectangle.height;
        }
      else
        for (; position.x < this._canvas.width;) {
          this._canvasBitmap.copyPixels(content, borderAsset.rectangle, position);
          position.x += borderAsset.rectangle.width;
        }
    }
    for (let i = 0; i < this._children.numChildren; i++) {
      let child = this._children.getChildAt(i);
      if (child != null && child.visible) {
        this._canvasBitmap.fillRect(child.rectangle, 0);
      }
    }
    this._canvasBitmap.unlock();
    this._canvas.invalidate();
  }
};
