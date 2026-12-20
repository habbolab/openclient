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
  set properties(properties) {
    this._settingProperties = true;
    for (let property of properties)
      switch (property.key) {
        case BalloonWidget.ARROW_PIVOT_KEY:
          this.arrowPivot = String(property.value);
          break;
        case BalloonWidget.ARROW_DISPLACEMENT_KEY:
          this.arrowDisplacement = Number(property.value);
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
  set arrowDisplacement(arrowDisplacement) {
    this._arrowDisplacement = Math.trunc(arrowDisplacement);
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
    let direction = BalloonPivotEnum.directionFromPivot(this._arrowPivot).trim();
    let widgetWidth = this._widgetRoot.width;
    let widgetHeight = this._widgetRoot.height;
    switch (direction) {
      case BalloonPivotEnum.UP:
      case BalloonPivotEnum.DOWN:
        widgetWidth = this._contents.width;
        widgetHeight = this._contents.height + BalloonWidget.ARROW_HEIGHT - 1;
        break;
      case BalloonPivotEnum.LEFT:
      case BalloonPivotEnum.RIGHT:
        widgetWidth = this._contents.width + BalloonWidget.ARROW_HEIGHT - 1;
        widgetHeight = this._contents.height;
        break;
    }
    this._isResizing = true;
    if (this._widgetWindow.testParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN)) {
      this._widgetRoot.width = widgetWidth;
      this._widgetRoot.height = widgetHeight;
    } else {
      if (this._widgetWindow.testParamFlag(WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN)) {
        this._widgetRoot.width = Math.max(this._widgetWindow.width, widgetWidth);
        this._widgetRoot.height = Math.max(this._widgetWindow.height, widgetHeight);
      } else {
        this._widgetRoot.width = this._widgetWindow.width;
        this._widgetRoot.height = this._widgetWindow.height;
      }
    }
    this._widgetWindow.width = this._widgetRoot.width;
    this._widgetWindow.height = this._widgetRoot.height;
    this._isResizing = false;
    let arrowOffset = 0;
    switch (((this._arrowBitmap.assetUri = `${BalloonWidget.ARROW_ASSET_PREFIX}${direction}`), direction)) {
      case BalloonPivotEnum.UP:
      case BalloonPivotEnum.DOWN:
        switch (BalloonPivotEnum.positionFromPivot(this._arrowPivot)) {
          case BalloonPivotEnum.MINIMUM:
            arrowOffset = BalloonWidget.ARROW_EDGE_MARGIN;
            break;
          case BalloonPivotEnum.MIDDLE:
            arrowOffset = (this._widgetRoot.width - BalloonWidget.ARROW_WIDTH) / 2;
            break;
          case BalloonPivotEnum.MAXIMUM:
            arrowOffset = this._widgetRoot.width - BalloonWidget.ARROW_EDGE_MARGIN - BalloonWidget.ARROW_WIDTH;
            break;
        }
        this._isResizing = true;
        this._contents.rectangle = new FlashRectangle(
          0,
          direction === BalloonPivotEnum.UP ? BalloonWidget.ARROW_HEIGHT - 1 : 0,
          this._widgetRoot.width,
          this._widgetRoot.height + 1 - BalloonWidget.ARROW_HEIGHT,
        );
        this._isResizing = false;
        this._arrowBitmap.rectangle = new FlashRectangle(
          MathUtil.clamp(
            arrowOffset + this._arrowDisplacement,
            BalloonWidget.ARROW_EDGE_MARGIN,
            this._widgetRoot.width - BalloonWidget.ARROW_EDGE_MARGIN,
          ),
          direction === BalloonPivotEnum.UP ? 0 : this._contents.bottom - 1,
          BalloonWidget.ARROW_WIDTH,
          BalloonWidget.ARROW_HEIGHT,
        );
        break;
      case BalloonPivotEnum.LEFT:
      case BalloonPivotEnum.RIGHT:
        switch (BalloonPivotEnum.positionFromPivot(this._arrowPivot)) {
          case BalloonPivotEnum.MINIMUM:
            arrowOffset = BalloonWidget.ARROW_EDGE_MARGIN;
            break;
          case BalloonPivotEnum.MIDDLE:
            arrowOffset = (this._widgetRoot.height - BalloonWidget.ARROW_WIDTH) / 2;
            break;
          case BalloonPivotEnum.MAXIMUM:
            arrowOffset = this._widgetRoot.height - BalloonWidget.ARROW_EDGE_MARGIN - BalloonWidget.ARROW_WIDTH;
            break;
        }
        this._isResizing = true;
        this._contents.rectangle = new FlashRectangle(
          direction === BalloonPivotEnum.LEFT ? BalloonWidget.ARROW_HEIGHT - 1 : 0,
          0,
          this._widgetRoot.width + 1 - BalloonWidget.ARROW_HEIGHT,
          this._widgetRoot.height,
        );
        this._isResizing = false;
        this._arrowBitmap.rectangle = new FlashRectangle(
          direction === BalloonPivotEnum.LEFT ? 0 : this._contents.right - 1,
          MathUtil.clamp(
            arrowOffset + this._arrowDisplacement,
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
