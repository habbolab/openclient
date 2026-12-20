var RoomPreviewerWidget = class RoomPreviewerWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._windowManager?.roomEngine?.events.addEventListener?.(
      RoomEngineEvent.ROOM_INITIALIZED,
      this.onRoomInitialized,
    );
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("room_previewer_xml")?.content,
    );
    this._roomCanvas = this._widgetRoot?.findChildByName("room_canvas");
    this._roomPreviewer = new RoomPreviewer(
      this._windowManager?.roomEngine ?? null,
      RoomPreviewerWidget.ROOM_ID_COUNTER++,
    );
    this._roomPreviewer.createRoomForPreviews();
    this._widgetRoot?.addEventListener(WindowMouseEvent.CLICK, this.onClickRoomView);
    this._widgetRoot?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZE, this.onResizeCanvas);
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
      if (this._widgetRoot != null) {
        this._widgetRoot.width = this._widgetWindow.width;
        this._widgetRoot.height = this._widgetWindow.height;
        this._roomPreviewer.modifyRoomCanvas(this._widgetRoot.width, this._widgetRoot.height);
      }
    }
  }
  static {
    __name(this, "RoomPreviewerWidget");
  }
  static TYPE = "room_previewer";
  static SCALE_KEY = `${RoomPreviewerWidget.TYPE}:scale`;
  static OFFSET_X_KEY = `${RoomPreviewerWidget.TYPE}:offsetx`;
  static OFFSET_Y_KEY = `${RoomPreviewerWidget.TYPE}:offsety`;
  static ZOOM_KEY = `${RoomPreviewerWidget.TYPE}:zoom`;
  static SCALE_DEFAULT = new PropertyStruct(
    RoomPreviewerWidget.SCALE_KEY,
    RoomPreviewer.SCALE_NORMAL,
    PropertyStruct.INT,
    false,
    [RoomPreviewer.SCALE_SMALL, RoomPreviewer.SCALE_NORMAL],
  );
  static OFFSET_X_DEFAULT = new PropertyStruct(RoomPreviewerWidget.OFFSET_X_KEY, 0, PropertyStruct.INT, false);
  static OFFSET_Y_DEFAULT = new PropertyStruct(RoomPreviewerWidget.OFFSET_Y_KEY, 0, PropertyStruct.INT, false);
  static ZOOM_DEFAULT = new PropertyStruct(RoomPreviewerWidget.ZOOM_KEY, 1, PropertyStruct.INT, false);
  static ROOM_ID_COUNTER = 2;
  _disposed = false;
  _widgetRoot = null;
  _roomCanvas = null;
  _roomPreviewer = null;
  _scale = Number(RoomPreviewerWidget.SCALE_DEFAULT.value);
  _offsetX = 0;
  _offsetY = 0;
  _zoom = Number(RoomPreviewerWidget.ZOOM_DEFAULT.value);
  get scale() {
    return this._scale;
  }
  set scale(scale) {
    this._scale = Math.trunc(scale);
    this.refresh();
  }
  get offsetX() {
    return this._offsetX;
  }
  set offsetX(offsetX) {
    this._offsetX = Math.trunc(offsetX);
    this.refresh();
  }
  get offsetY() {
    return this._offsetY;
  }
  set offsetY(offsetY) {
    this._offsetY = Math.trunc(offsetY);
    this.refresh();
  }
  get zoom() {
    return this._zoom;
  }
  set zoom(zoom) {
    this._zoom = Math.trunc(zoom);
    this.refresh();
  }
  get properties() {
    return this._disposed
      ? []
      : [
          RoomPreviewerWidget.SCALE_DEFAULT.withValue(this._scale),
          RoomPreviewerWidget.OFFSET_X_DEFAULT.withValue(this._offsetX),
          RoomPreviewerWidget.OFFSET_Y_DEFAULT.withValue(this._offsetY),
          RoomPreviewerWidget.ZOOM_DEFAULT.withValue(this._zoom),
        ];
  }
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case RoomPreviewerWidget.SCALE_KEY:
          this.scale = Number(property.value);
          break;
        case RoomPreviewerWidget.OFFSET_X_KEY:
          this.offsetX = Number(property.value);
          break;
        case RoomPreviewerWidget.OFFSET_Y_KEY:
          this.offsetY = Number(property.value);
          break;
        case RoomPreviewerWidget.ZOOM_KEY:
          this.zoom = Number(property.value);
          break;
      }
  }
  dispose() {
    if (this._disposed) return;
    let previewRoomId = this._roomPreviewer?.previewRoomId;
    this._roomPreviewer?.dispose();
    this._roomPreviewer = null;
    if (previewRoomId != null) {
      this._windowManager?.roomEngine?.disposeRoom(previewRoomId);
    }
    this._widgetRoot?.removeEventListener(WindowMouseEvent.CLICK, this.onClickRoomView);
    this._widgetRoot?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZE, this.onResizeCanvas);
    this._widgetRoot?.dispose();
    this._widgetRoot = null;
    this._roomCanvas = null;
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = null;
      this._widgetWindow = null;
    }
    this._windowManager?.roomEngine?.events.removeEventListener?.(
      RoomEngineEvent.ROOM_INITIALIZED,
      this.onRoomInitialized,
    );
    this._windowManager = null;
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get roomPreviewer() {
    return this._roomPreviewer;
  }
  showPreview(bitmapData) {
    if (bitmapData == null || this._roomCanvas == null) return;
    let bitmap = new Bitmap();
    bitmap.bitmapData = bitmapData;
    bitmap.scaleX = 2;
    bitmap.scaleY = 2;
    this._roomCanvas.setDisplayObject(bitmap);
  }
  toString() {
    return "RoomPreviewerWidget";
  }
  onRoomInitialized = __name((event) => {
    if (
      event.type !== RoomEngineEvent.ROOM_INITIALIZED ||
      this._roomPreviewer == null ||
      event.roomId !== this._roomPreviewer.previewRoomId
    )
      return;
    this._roomPreviewer.reset(false);
    let roomCanvas = this._roomPreviewer.getRoomCanvas(this._roomCanvas?.width ?? 0, this._roomCanvas?.height ?? 0);
    if (roomCanvas != null) {
      this._roomCanvas?.setDisplayObject(roomCanvas);
    }
  }, "onRoomInitialized");
  refresh() {
    if (this._roomPreviewer == null || !this._roomPreviewer.isRoomEngineReady) return;
    if (this._scale === RoomPreviewer.SCALE_NORMAL) {
      this._roomPreviewer.zoomIn();
    } else {
      this._roomPreviewer.zoomOut();
    }
    this._roomPreviewer.addViewOffset = new FlashPoint(this._offsetX, this._offsetY);
    let displayObject = this._roomCanvas?.getDisplayObject() ?? null;
    if (displayObject != null) {
      displayObject.scaleX = this._zoom;
      displayObject.scaleY = this._zoom;
      displayObject.x = this.offsetX;
      displayObject.y = this.offsetY;
    }
  }
  onResizeCanvas = __name((event) => {
    let window = event.window;
    if (window != null) {
      this._roomPreviewer?.modifyRoomCanvas(window.width, window.height);
    }
  }, "onResizeCanvas");
  onClickRoomView = __name(() => {
    this._roomPreviewer?.changeRoomObjectState();
  }, "onClickRoomView");
};
