var BalloonWidget = class BalloonWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("balloon_xml")?.content,
    );
    this._arrowBitmap = this._widgetRoot?.findChildByName("bitmap");
    this._contents = this._widgetRoot?.findChildByName("border");
    this.syncFlags();
    this._widgetWindow?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZE, this.onChange);
    this._widgetWindow?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onChange);
    this._contents?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZE, this.onChange);
    this._contents?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onChange);
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
    if (this._widgetRoot != null && this._widgetWindow != null) {
      this._widgetRoot.width = this._widgetWindow.width;
      this._widgetRoot.height = this._widgetWindow.height;
    }
  }
  static {
    __name(this, "BalloonWidget");
  }
  static TYPE = "balloon";
  static ARROW_PIVOT_KEY = `${BalloonWidget.TYPE}:arrow_pivot`;
  static ARROW_DISPLACEMENT_KEY = `${BalloonWidget.TYPE}:arrow_displacement`;
  static ARROW_PIVOT_DEFAULT = new PropertyStruct(
    BalloonWidget.ARROW_PIVOT_KEY,
    BalloonPivotEnum.UP_CENTER,
    PropertyStruct.STRING,
    false,
    BalloonPivotEnum.ALL,
  );
  static ARROW_DISPLACEMENT_DEFAULT = new PropertyStruct(BalloonWidget.ARROW_DISPLACEMENT_KEY, 0, PropertyStruct.INT);
  static ARROW_ASSET_PREFIX = "illumina_light_balloon_arrow_";
  static ARROW_EDGE_MARGIN = 6;
  static ARROW_HEIGHT = 6;
  static ARROW_WIDTH = 9;
  _disposed = false;
  _settingProperties = false;
  _isResizing = false;
  _widgetRoot = null;
  _contents = null;
  _arrowBitmap = null;
  _arrowPivot = String(BalloonWidget.ARROW_PIVOT_DEFAULT.value);
  _arrowDisplacement = Number(BalloonWidget.ARROW_DISPLACEMENT_DEFAULT.value);
  dispose() {
    if (!this._disposed) {
      this._contents?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZE, this.onChange);
      this._contents?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onChange);
      this._widgetWindow?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZE, this.onChange);
      this._widgetWindow?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onChange);
      this._contents = null;
      this._arrowBitmap = null;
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
    return this._contents?.iterator ?? EmptyIterator.INSTANCE;
  }
  get properties() {
    return this._disposed
      ? []
      : [
          BalloonWidget.ARROW_PIVOT_DEFAULT.withValue(this._arrowPivot),
          BalloonWidget.ARROW_DISPLACEMENT_DEFAULT.withValue(this._arrowDisplacement),
        ];
  }
  set properties(e) {
    this._settingProperties = true;
    for (let t of e)
      switch (t.key) {
        case BalloonWidget.ARROW_PIVOT_KEY:
          this.arrowPivot = String(t.value);
          break;
        case BalloonWidget.ARROW_DISPLACEMENT_KEY:
          this.arrowDisplacement = Number(t.value);
          break;
      }
    this._settingProperties = false;
    this.refresh();
  }
  get arrowPivot() {
    return this._arrowPivot;
  }
  set arrowPivot(arrowPivot) {
    this._arrowPivot = arrowPivot;
    this.clearFlags();
    this.refresh();
    this.syncFlags();
    this.refresh();
  }
  get arrowDisplacement() {
    return this._arrowDisplacement;
  }
  set arrowDisplacement(e) {
    this._arrowDisplacement = Math.trunc(e);
    this.refresh();
  }
  onChange = __name(() => {
    this.refresh();
  }, "onChange");
  syncFlags() {
    if (this._contents != null && this._widgetWindow != null) {
      this._contents.setParamFlag(
        WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN,
        this._widgetWindow.getParamFlag(WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN),
      );
      this._contents.setParamFlag(
        WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN,
        this._widgetWindow.getParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN),
      );
    }
  }
  clearFlags() {
    if (this._contents != null) {
      this._contents.setParamFlag(WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN, false);
      this._contents.setParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN, false);
    }
  }
  refresh() {
    if (
      this._settingProperties ||
      this._isResizing ||
      this._disposed ||
      this._contents == null ||
      this._widgetRoot == null ||
      this._widgetWindow == null ||
      this._arrowBitmap == null
    )
      return;
    let e = BalloonPivotEnum.directionFromPivot(this._arrowPivot).trim();
    let t = this._widgetRoot.width;
    let r = this._widgetRoot.height;
    switch (e) {
      case BalloonPivotEnum.UP:
      case BalloonPivotEnum.DOWN:
        t = this._contents.width;
        r = this._contents.height + BalloonWidget.ARROW_HEIGHT - 1;
        break;
      case BalloonPivotEnum.LEFT:
      case BalloonPivotEnum.RIGHT:
        t = this._contents.width + BalloonWidget.ARROW_HEIGHT - 1;
        r = this._contents.height;
        break;
    }
    this._isResizing = true;
    if (this._widgetWindow.testParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN)) {
      this._widgetRoot.width = t;
      this._widgetRoot.height = r;
    } else {
      if (this._widgetWindow.testParamFlag(WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN)) {
        this._widgetRoot.width = Math.max(this._widgetWindow.width, t);
        this._widgetRoot.height = Math.max(this._widgetWindow.height, r);
      } else {
        this._widgetRoot.width = this._widgetWindow.width;
        this._widgetRoot.height = this._widgetWindow.height;
      }
    }
    this._widgetWindow.width = this._widgetRoot.width;
    this._widgetWindow.height = this._widgetRoot.height;
    this._isResizing = false;
    let a = 0;
    switch (((this._arrowBitmap.assetUri = `${BalloonWidget.ARROW_ASSET_PREFIX}${e}`), e)) {
      case BalloonPivotEnum.UP:
      case BalloonPivotEnum.DOWN:
        switch (BalloonPivotEnum.positionFromPivot(this._arrowPivot)) {
          case BalloonPivotEnum.MINIMUM:
            a = BalloonWidget.ARROW_EDGE_MARGIN;
            break;
          case BalloonPivotEnum.MIDDLE:
            a = (this._widgetRoot.width - BalloonWidget.ARROW_WIDTH) / 2;
            break;
          case BalloonPivotEnum.MAXIMUM:
            a = this._widgetRoot.width - BalloonWidget.ARROW_EDGE_MARGIN - BalloonWidget.ARROW_WIDTH;
            break;
        }
        this._isResizing = true;
        this._contents.rectangle = new FlashRectangle(
          0,
          e === BalloonPivotEnum.UP ? BalloonWidget.ARROW_HEIGHT - 1 : 0,
          this._widgetRoot.width,
          this._widgetRoot.height + 1 - BalloonWidget.ARROW_HEIGHT,
        );
        this._isResizing = false;
        this._arrowBitmap.rectangle = new FlashRectangle(
          MathUtil.clamp(
            a + this._arrowDisplacement,
            BalloonWidget.ARROW_EDGE_MARGIN,
            this._widgetRoot.width - BalloonWidget.ARROW_EDGE_MARGIN,
          ),
          e === BalloonPivotEnum.UP ? 0 : this._contents.bottom - 1,
          BalloonWidget.ARROW_WIDTH,
          BalloonWidget.ARROW_HEIGHT,
        );
        break;
      case BalloonPivotEnum.LEFT:
      case BalloonPivotEnum.RIGHT:
        switch (BalloonPivotEnum.positionFromPivot(this._arrowPivot)) {
          case BalloonPivotEnum.MINIMUM:
            a = BalloonWidget.ARROW_EDGE_MARGIN;
            break;
          case BalloonPivotEnum.MIDDLE:
            a = (this._widgetRoot.height - BalloonWidget.ARROW_WIDTH) / 2;
            break;
          case BalloonPivotEnum.MAXIMUM:
            a = this._widgetRoot.height - BalloonWidget.ARROW_EDGE_MARGIN - BalloonWidget.ARROW_WIDTH;
            break;
        }
        this._isResizing = true;
        this._contents.rectangle = new FlashRectangle(
          e === BalloonPivotEnum.LEFT ? BalloonWidget.ARROW_HEIGHT - 1 : 0,
          0,
          this._widgetRoot.width + 1 - BalloonWidget.ARROW_HEIGHT,
          this._widgetRoot.height,
        );
        this._isResizing = false;
        this._arrowBitmap.rectangle = new FlashRectangle(
          e === BalloonPivotEnum.LEFT ? 0 : this._contents.right - 1,
          MathUtil.clamp(
            a + this._arrowDisplacement,
            BalloonWidget.ARROW_EDGE_MARGIN,
            this._widgetRoot.height - BalloonWidget.ARROW_EDGE_MARGIN,
          ),
          BalloonWidget.ARROW_HEIGHT,
          BalloonWidget.ARROW_WIDTH,
        );
        break;
    }
  }
};
