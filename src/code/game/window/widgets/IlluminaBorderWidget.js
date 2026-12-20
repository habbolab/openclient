var IlluminaBorderWidget = class IlluminaBorderWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("illumina_border_xml")?.content,
    );
    this._canvas = this._widgetRoot?.getChildByName("canvas");
    this._children = this._widgetRoot?.getChildByName("children");
    let defaultProperty =
      this._widgetWindow?.getDefaultProperty(IlluminaBorderWidget.BORDER_STYLE_KEY) ??
      IlluminaBorderWidget.BORDER_STYLE_DEFAULT;
    this.borderStyle = String(defaultProperty.value);
    this._widgetWindow?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZE, this.onChange);
    this._widgetWindow?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onChange);
    this._children?.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_ADDED, this.onChange);
    this._children?.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_REMOVED, this.onChange);
    this._children?.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, this.onChange);
    this._children?.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this.onChange);
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
    if (this._widgetRoot != null && this._widgetWindow != null) {
      this._widgetRoot.width = this._widgetWindow.width;
      this._widgetRoot.height = this._widgetWindow.height;
    }
  }
  static {
    __name(this, "IlluminaBorderWidget");
  }
  static TYPE = "illumina_border";
  static BORDER_STYLE_ILLUMINA_LIGHT = "illumina_light";
  static BORDER_STYLE_ILLUMINA_DARK = "illumina_dark";
  static BORDER_STYLES = [
    IlluminaBorderWidget.BORDER_STYLE_ILLUMINA_LIGHT,
    IlluminaBorderWidget.BORDER_STYLE_ILLUMINA_DARK,
  ];
  static BORDER_STYLE_KEY = `${IlluminaBorderWidget.TYPE}:border_style`;
  static CONTENT_CHILD_KEY = `${IlluminaBorderWidget.TYPE}:content_child`;
  static CONTENT_PADDING_KEY = `${IlluminaBorderWidget.TYPE}:content_padding`;
  static SIDE_PADDING_KEY = `${IlluminaBorderWidget.TYPE}:side_padding`;
  static CHILD_MARGIN_KEY = `${IlluminaBorderWidget.TYPE}:child_margin`;
  static TOP_LEFT_CHILD_KEY = `${IlluminaBorderWidget.TYPE}:top_left_child`;
  static TOP_CENTER_CHILD_KEY = `${IlluminaBorderWidget.TYPE}:top_center_child`;
  static TOP_RIGHT_CHILD_KEY = `${IlluminaBorderWidget.TYPE}:top_right_child`;
  static BOTTOM_LEFT_CHILD_KEY = `${IlluminaBorderWidget.TYPE}:bottom_left_child`;
  static BOTTOM_CENTER_CHILD_KEY = `${IlluminaBorderWidget.TYPE}:bottom_center_child`;
  static BOTTOM_RIGHT_CHILD_KEY = `${IlluminaBorderWidget.TYPE}:bottom_right_child`;
  static LANDING_VIEW_MODE_KEY = `${IlluminaBorderWidget.TYPE}:landing_view_mode`;
  static BORDER_STYLE_DEFAULT = new PropertyStruct(
    IlluminaBorderWidget.BORDER_STYLE_KEY,
    IlluminaBorderWidget.BORDER_STYLE_ILLUMINA_LIGHT,
    PropertyStruct.STRING,
    false,
    IlluminaBorderWidget.BORDER_STYLES,
  );
  static CONTENT_CHILD_DEFAULT = new PropertyStruct(IlluminaBorderWidget.CONTENT_CHILD_KEY, "", PropertyStruct.STRING);
  static CONTENT_PADDING_DEFAULT = new PropertyStruct(IlluminaBorderWidget.CONTENT_PADDING_KEY, 5, PropertyStruct.UINT);
  static SIDE_PADDING_DEFAULT = new PropertyStruct(IlluminaBorderWidget.SIDE_PADDING_KEY, 15, PropertyStruct.UINT);
  static CHILD_MARGIN_DEFAULT = new PropertyStruct(IlluminaBorderWidget.CHILD_MARGIN_KEY, 3, PropertyStruct.UINT);
  static TOP_LEFT_CHILD_DEFAULT = new PropertyStruct(
    IlluminaBorderWidget.TOP_LEFT_CHILD_KEY,
    "",
    PropertyStruct.STRING,
  );
  static TOP_CENTER_CHILD_DEFAULT = new PropertyStruct(
    IlluminaBorderWidget.TOP_CENTER_CHILD_KEY,
    "",
    PropertyStruct.STRING,
  );
  static TOP_RIGHT_CHILD_DEFAULT = new PropertyStruct(
    IlluminaBorderWidget.TOP_RIGHT_CHILD_KEY,
    "",
    PropertyStruct.STRING,
  );
  static BOTTOM_LEFT_CHILD_DEFAULT = new PropertyStruct(
    IlluminaBorderWidget.BOTTOM_LEFT_CHILD_KEY,
    "",
    PropertyStruct.STRING,
  );
  static BOTTOM_CENTER_CHILD_DEFAULT = new PropertyStruct(
    IlluminaBorderWidget.BOTTOM_CENTER_CHILD_KEY,
    "",
    PropertyStruct.STRING,
  );
  static BOTTOM_RIGHT_CHILD_DEFAULT = new PropertyStruct(
    IlluminaBorderWidget.BOTTOM_RIGHT_CHILD_KEY,
    "",
    PropertyStruct.STRING,
  );
  static LANDING_VIEW_MODE_DEFAULT = new PropertyStruct(
    IlluminaBorderWidget.LANDING_VIEW_MODE_KEY,
    false,
    PropertyStruct.BOOLEAN,
  );
  static MATRIX = new FlashMatrix();
  static TOP_LEFT = "top_left";
  static TOP = "top_center";
  static TOP_RIGHT = "top_right";
  static RIGHT = "center_right";
  static BOTTOM_RIGHT = "bottom_right";
  static BOTTOM = "bottom_center";
  static BOTTOM_LEFT = "bottom_left";
  static LEFT = "center_left";
  static BORDER_PIECES = [
    IlluminaBorderWidget.TOP_LEFT,
    IlluminaBorderWidget.TOP,
    IlluminaBorderWidget.TOP_RIGHT,
    IlluminaBorderWidget.RIGHT,
    IlluminaBorderWidget.BOTTOM_RIGHT,
    IlluminaBorderWidget.BOTTOM,
    IlluminaBorderWidget.BOTTOM_LEFT,
    IlluminaBorderWidget.LEFT,
  ];
  _borderPieces = new Map();
  _disposed = false;
  _widgetRoot = null;
  _canvas = null;
  _canvasBitmap = null;
  _children = null;
  _settingProperties = false;
  _isResizing = false;
  _borderStyle = String(IlluminaBorderWidget.BORDER_STYLE_DEFAULT.value);
  _contentChild = String(IlluminaBorderWidget.CONTENT_CHILD_DEFAULT.value);
  _contentPadding = Number(IlluminaBorderWidget.CONTENT_PADDING_DEFAULT.value) >>> 0;
  _sidePadding = Number(IlluminaBorderWidget.SIDE_PADDING_DEFAULT.value) >>> 0;
  _childMargin = Number(IlluminaBorderWidget.CHILD_MARGIN_DEFAULT.value) >>> 0;
  _topLeftChild = String(IlluminaBorderWidget.TOP_LEFT_CHILD_DEFAULT.value);
  _topCenterChild = String(IlluminaBorderWidget.TOP_CENTER_CHILD_DEFAULT.value);
  _topRightChild = String(IlluminaBorderWidget.TOP_RIGHT_CHILD_DEFAULT.value);
  _bottomLeftChild = String(IlluminaBorderWidget.BOTTOM_LEFT_CHILD_DEFAULT.value);
  _bottomCenterChild = String(IlluminaBorderWidget.BOTTOM_CENTER_CHILD_DEFAULT.value);
  _bottomRightChild = String(IlluminaBorderWidget.BOTTOM_RIGHT_CHILD_DEFAULT.value);
  _landingViewMode = !!IlluminaBorderWidget.LANDING_VIEW_MODE_DEFAULT.value;
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return this._children?.iterator ?? EmptyIterator.INSTANCE;
  }
  get properties() {
    return this._disposed
      ? []
      : [
          this._widgetWindow?.createProperty(IlluminaBorderWidget.BORDER_STYLE_KEY, this._borderStyle) ??
            IlluminaBorderWidget.BORDER_STYLE_DEFAULT.withValue(this._borderStyle),
          IlluminaBorderWidget.CONTENT_CHILD_DEFAULT.withValue(this._contentChild),
          IlluminaBorderWidget.CONTENT_PADDING_DEFAULT.withValue(this._contentPadding),
          IlluminaBorderWidget.SIDE_PADDING_DEFAULT.withValue(this._sidePadding),
          IlluminaBorderWidget.CHILD_MARGIN_DEFAULT.withValue(this._childMargin),
          IlluminaBorderWidget.TOP_LEFT_CHILD_DEFAULT.withValue(this._topLeftChild),
          IlluminaBorderWidget.TOP_CENTER_CHILD_DEFAULT.withValue(this._topCenterChild),
          IlluminaBorderWidget.TOP_RIGHT_CHILD_DEFAULT.withValue(this._topRightChild),
          IlluminaBorderWidget.BOTTOM_LEFT_CHILD_DEFAULT.withValue(this._bottomLeftChild),
          IlluminaBorderWidget.BOTTOM_CENTER_CHILD_DEFAULT.withValue(this._bottomCenterChild),
          IlluminaBorderWidget.BOTTOM_RIGHT_CHILD_DEFAULT.withValue(this._bottomRightChild),
          IlluminaBorderWidget.LANDING_VIEW_MODE_DEFAULT.withValue(this._landingViewMode),
        ];
  }
  set properties(properties) {
    if (!this._disposed) {
      this._settingProperties = true;
      for (let property of properties)
        switch (property.key) {
          case IlluminaBorderWidget.BORDER_STYLE_KEY:
            this.borderStyle = String(property.value);
            break;
          case IlluminaBorderWidget.CONTENT_CHILD_KEY:
            this.contentChild = String(property.value);
            break;
          case IlluminaBorderWidget.CONTENT_PADDING_KEY:
            this.contentPadding = Number(property.value) >>> 0;
            break;
          case IlluminaBorderWidget.SIDE_PADDING_KEY:
            this.sidePadding = Number(property.value) >>> 0;
            break;
          case IlluminaBorderWidget.CHILD_MARGIN_KEY:
            this.childMargin = Number(property.value) >>> 0;
            break;
          case IlluminaBorderWidget.TOP_LEFT_CHILD_KEY:
            this.topLeftChild = String(property.value);
            break;
          case IlluminaBorderWidget.TOP_CENTER_CHILD_KEY:
            this.topCenterChild = String(property.value);
            break;
          case IlluminaBorderWidget.TOP_RIGHT_CHILD_KEY:
            this.topRightChild = String(property.value);
            break;
          case IlluminaBorderWidget.BOTTOM_LEFT_CHILD_KEY:
            this.bottomLeftChild = String(property.value);
            break;
          case IlluminaBorderWidget.BOTTOM_CENTER_CHILD_KEY:
            this.bottomCenterChild = String(property.value);
            break;
          case IlluminaBorderWidget.BOTTOM_RIGHT_CHILD_KEY:
            this.bottomRightChild = String(property.value);
            break;
          case IlluminaBorderWidget.LANDING_VIEW_MODE_KEY:
            this.landingViewMode = !!property.value;
            break;
        }
      this._settingProperties = false;
      this.refresh();
    }
  }
  get borderStyle() {
    return this._borderStyle;
  }
  set borderStyle(borderStyle) {
    this._borderStyle = borderStyle;
    this._borderPieces = new Map();
    for (let piece of IlluminaBorderWidget.BORDER_PIECES)
      this._borderPieces.set(piece, this._windowManager?.assets.getAssetByName(`${this._borderStyle}_border_${piece}`));
    this.refresh();
  }
  get contentChild() {
    return this._contentChild;
  }
  set contentChild(contentChild) {
    this._contentChild = contentChild ?? "";
    this.refresh();
  }
  get contentPadding() {
    return this._contentPadding;
  }
  set contentPadding(contentPadding) {
    this._contentPadding = contentPadding >>> 0;
    this.refresh();
  }
  get sidePadding() {
    return this._sidePadding;
  }
  set sidePadding(sidePadding) {
    this._sidePadding = sidePadding >>> 0;
    this.refresh();
  }
  get childMargin() {
    return this._childMargin;
  }
  set childMargin(childMargin) {
    this._childMargin = childMargin >>> 0;
    this.refresh();
  }
  get topLeftChild() {
    return this._topLeftChild;
  }
  set topLeftChild(topLeftChild) {
    this._topLeftChild = topLeftChild ?? "";
    this.refresh();
  }
  get topCenterChild() {
    return this._topCenterChild;
  }
  set topCenterChild(topCenterChild) {
    this._topCenterChild = topCenterChild ?? "";
    this.refresh();
  }
  get topRightChild() {
    return this._topRightChild;
  }
  set topRightChild(topRightChild) {
    this._topRightChild = topRightChild ?? "";
    this.refresh();
  }
  get bottomLeftChild() {
    return this._bottomLeftChild;
  }
  set bottomLeftChild(bottomLeftChild) {
    this._bottomLeftChild = bottomLeftChild ?? "";
    this.refresh();
  }
  get bottomCenterChild() {
    return this._bottomCenterChild;
  }
  set bottomCenterChild(bottomCenterChild) {
    this._bottomCenterChild = bottomCenterChild ?? "";
    this.refresh();
  }
  get bottomRightChild() {
    return this._bottomRightChild;
  }
  set bottomRightChild(bottomRightChild) {
    this._bottomRightChild = bottomRightChild ?? "";
    this.refresh();
  }
  get landingViewMode() {
    return this._landingViewMode;
  }
  set landingViewMode(landingViewMode) {
    this._landingViewMode = landingViewMode;
    this.refresh();
  }
  dispose() {
    if (!this._disposed) {
      if (this._canvasBitmap != null) {
        this._canvasBitmap.dispose();
        this._canvasBitmap = null;
      }
      this._widgetWindow?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZE, this.onChange);
      this._widgetWindow?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onChange);
      this._children?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_ADDED, this.onChange);
      this._children?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_REMOVED, this.onChange);
      this._children?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, this.onChange);
      this._children?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this.onChange);
      this._canvas = null;
      this._children = null;
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._borderPieces.clear();
      this._windowManager = null;
      this._disposed = true;
    }
  }
  onChange = __name((event) => {
    this.refresh();
  }, "onChange");
  getPiece(pieceName) {
    return this._borderPieces.get(pieceName) ?? null;
  }
  getChildHeight(childName) {
    return (childName.length > 0 ? (this._children?.getChildByName(childName) ?? null) : null)?.height ?? 0;
  }
  get topPadding() {
    return Math.trunc(
      Math.max(
        this.getChildHeight(this._topCenterChild),
        Math.max(this.getChildHeight(this._topLeftChild), this.getChildHeight(this._topRightChild)),
      ) / 2,
    );
  }
  get bottomPadding() {
    return Math.trunc(
      Math.max(
        this.getChildHeight(this._bottomCenterChild),
        Math.max(this.getChildHeight(this._bottomLeftChild), this.getChildHeight(this._bottomRightChild)),
      ) / 2,
    );
  }
  refresh() {
    if (
      this._settingProperties ||
      this._isResizing ||
      this._disposed ||
      this._widgetRoot == null ||
      this._canvas == null ||
      this._children == null
    )
      return;
    this._widgetRoot.limits.setEmpty();
    if (this._widgetWindow != null) {
      this._widgetRoot.width = this._widgetWindow.width;
      this._widgetRoot.height = this._widgetWindow.height;
    }
    let contentChild = this._children.getChildByName(this._contentChild);
    if (contentChild != null && this._widgetWindow != null) {
      let contentWidth = Math.max(1, contentChild.width + 2 * this._contentPadding);
      let contentHeight = Math.max(
        1,
        contentChild.height + 2 * this._contentPadding + this.topPadding + this.bottomPadding,
      );
      this._isResizing = true;
      if (this._widgetWindow.testParamFlag(WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN)) {
        this._widgetRoot.limits.minWidth = contentWidth;
        this._widgetRoot.limits.minHeight = contentHeight;
      }
      if (this._widgetWindow.testParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN)) {
        this._widgetRoot.limits.minWidth = contentWidth;
        this._widgetRoot.limits.minHeight = contentHeight;
        this._widgetRoot.limits.maxWidth = contentWidth;
        this._widgetRoot.limits.maxHeight = contentHeight;
      }
      this._isResizing = false;
    }
    if (
      this._canvasBitmap == null ||
      this._canvasBitmap.width !== this._widgetRoot.width ||
      this._canvasBitmap.height !== this._widgetRoot.height
    ) {
      this._canvas.width = this._widgetRoot.width;
      this._canvas.height = this._widgetRoot.height;
      this._children.width = this._widgetRoot.width;
      this._children.height = this._widgetRoot.height;
      this._canvasBitmap?.dispose();
      this._canvasBitmap = new BitmapData(this._canvas.width, this._canvas.height, true, 0);
      this._canvas.bitmap = this._canvasBitmap;
    }
    let canvasRectangle = this._canvas.rectangle.clone();
    canvasRectangle.y += this.topPadding;
    canvasRectangle.height -= this.topPadding + this.bottomPadding;
    this._canvasBitmap.lock();
    this._canvasBitmap.fillRect(new FlashRectangle(0, 0, this._canvas.width, this._canvas.height), 0);
    for (let pieceType of IlluminaBorderWidget.BORDER_PIECES) {
      let piece = this.getPiece(pieceType);
      if (
        piece == null ||
        (this._landingViewMode &&
          (pieceType === IlluminaBorderWidget.TOP_LEFT ||
            pieceType === IlluminaBorderWidget.LEFT ||
            pieceType === IlluminaBorderWidget.BOTTOM_LEFT))
      )
        continue;
      let content = piece.content;
      let rectangle = piece.rectangle;
      if (content == null || rectangle.width <= 0 || rectangle.height <= 0) continue;
      let flashRectangle = new FlashRectangle(canvasRectangle.x, canvasRectangle.y, rectangle.width, rectangle.height);
      switch (pieceType) {
        case IlluminaBorderWidget.TOP_LEFT:
          break;
        case IlluminaBorderWidget.TOP:
          flashRectangle.x += this.getPiece(IlluminaBorderWidget.TOP_LEFT)?.rectangle.width ?? 0;
          flashRectangle.width =
            canvasRectangle.width -
            (this.getPiece(IlluminaBorderWidget.TOP_LEFT)?.rectangle.width ?? 0) -
            (this.getPiece(IlluminaBorderWidget.TOP_RIGHT)?.rectangle.width ?? 0);
          break;
        case IlluminaBorderWidget.TOP_RIGHT:
          flashRectangle.x += canvasRectangle.width - rectangle.width;
          break;
        case IlluminaBorderWidget.RIGHT:
          flashRectangle.x += canvasRectangle.width - rectangle.width;
          flashRectangle.y += this.getPiece(IlluminaBorderWidget.TOP_RIGHT)?.rectangle.height ?? 0;
          flashRectangle.height =
            canvasRectangle.height -
            (this.getPiece(IlluminaBorderWidget.TOP_RIGHT)?.rectangle.height ?? 0) -
            (this.getPiece(IlluminaBorderWidget.BOTTOM_RIGHT)?.rectangle.height ?? 0);
          break;
        case IlluminaBorderWidget.BOTTOM_RIGHT:
          flashRectangle.x += canvasRectangle.width - rectangle.width;
          flashRectangle.y += canvasRectangle.height - rectangle.height;
          break;
        case IlluminaBorderWidget.BOTTOM:
          flashRectangle.x += this.getPiece(IlluminaBorderWidget.BOTTOM_LEFT)?.rectangle.width ?? 0;
          flashRectangle.y += canvasRectangle.height - rectangle.height;
          flashRectangle.width =
            canvasRectangle.width -
            (this.getPiece(IlluminaBorderWidget.BOTTOM_LEFT)?.rectangle.width ?? 0) -
            (this.getPiece(IlluminaBorderWidget.BOTTOM_RIGHT)?.rectangle.width ?? 0);
          if (this._landingViewMode) {
            let halfWidth = Math.trunc(flashRectangle.width / 2);
            flashRectangle.x += halfWidth;
            flashRectangle.width -= halfWidth;
          }
          break;
        case IlluminaBorderWidget.BOTTOM_LEFT:
          flashRectangle.y += canvasRectangle.height - rectangle.height;
          break;
        case IlluminaBorderWidget.LEFT:
          flashRectangle.y += this.getPiece(IlluminaBorderWidget.TOP_LEFT)?.rectangle.height ?? 0;
          flashRectangle.height =
            canvasRectangle.height -
            (this.getPiece(IlluminaBorderWidget.TOP_LEFT)?.rectangle.height ?? 0) -
            (this.getPiece(IlluminaBorderWidget.BOTTOM_LEFT)?.rectangle.height ?? 0);
          break;
        default:
          continue;
      }
      IlluminaBorderWidget.MATRIX.a = flashRectangle.width / rectangle.width;
      IlluminaBorderWidget.MATRIX.d = flashRectangle.height / rectangle.height;
      IlluminaBorderWidget.MATRIX.tx = flashRectangle.x - rectangle.x * IlluminaBorderWidget.MATRIX.a;
      IlluminaBorderWidget.MATRIX.ty = flashRectangle.y - rectangle.y * IlluminaBorderWidget.MATRIX.d;
      this._canvasBitmap.draw(content, IlluminaBorderWidget.MATRIX, null, null, flashRectangle, false);
    }
    let childNames = [
      this._topLeftChild,
      this._topCenterChild,
      this._topRightChild,
      this._bottomLeftChild,
      this._bottomCenterChild,
      this._bottomRightChild,
    ];
    let iterator = this._children.iterator;
    for (let i = 0; i < iterator.length; i += 1) {
      let child = iterator[i] ?? null;
      if (child != null)
        if (child.name.length > 0) {
          let index = childNames.indexOf(child.name);
          if (index < 0) {
            if (child.name === this._contentChild) {
              child.x = canvasRectangle.x + this._contentPadding;
              child.y = canvasRectangle.y + this._contentPadding;
              child.visible = true;
            } else {
              child.visible = false;
            }
          } else {
            switch (index % 3) {
              case 0:
                child.x = Math.min(this._sidePadding, this._canvas.width - child.width);
                break;
              case 1:
                child.x = Math.trunc(Math.max(this._canvas.width - child.width, 0) / 2);
                break;
              case 2:
                child.x = Math.max(this._canvas.width - child.width - this._sidePadding, 0);
                break;
            }
            if (index < 3) {
              child.y = this.topPadding - Math.trunc(child.height / 2);
            } else {
              child.y = this._canvas.height - (this.bottomPadding + Math.trunc(child.height / 2));
            }
            child.visible = true;
            this._canvasBitmap.fillRect(
              new FlashRectangle(
                child.x - this._childMargin,
                child.y,
                child.width + this._childMargin * 2,
                child.height,
              ),
              0,
            );
          }
        } else child.visible = false;
    }
    this._canvasBitmap.unlock();
    this._canvas.invalidate();
  }
};
