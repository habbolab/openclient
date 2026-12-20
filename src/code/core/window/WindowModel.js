var WindowModel = class WindowModel {
  static {
    __name(this, "WindowModel");
  }
  static POINT_ZERO = new FlashPoint(0, 0);
  _offsetX = 0;
  _offsetY = 0;
  _x = 0;
  _y = 0;
  _modelWidth = 0;
  _modelHeight = 0;
  _initialRectangle = new FlashRectangle(0, 0, 0, 0);
  _previousRectangle = new FlashRectangle(0, 0, 0, 0);
  _minimizedRectangle = null;
  _maximizedRectangle = null;
  _context = null;
  _background = false;
  _fillColor = 16777215;
  _dynamicStyleColor = null;
  _alphaColor = 0;
  _mouseThreshold = 10;
  _ignoreMouseEvents = false;
  _clipping = true;
  _visible = true;
  _blend = 1;
  _param = 0;
  _state = WindowState.WINDOW_STATE_DEFAULT;
  _style = 0;
  _type = 0;
  _caption = "";
  _name = "";
  _id = 0;
  _tags = null;
  _disposed = false;
  _dynamicStyle = "";
  constructor() {}
  constructModel(id, name, type, style, param, context, rectangle, tags = null, dynamicStyle = "") {
    this._id = id;
    this._name = name;
    this._type = type;
    this._param = param;
    this._state = WindowState.WINDOW_STATE_DEFAULT;
    this._style = style;
    this._tags = tags;
    this._context = context;
    this._dynamicStyle = dynamicStyle;
    this._x = rectangle.x;
    this._y = rectangle.y;
    this._modelWidth = rectangle.width;
    this._modelHeight = rectangle.height;
    this._initialRectangle = rectangle.clone();
    this._previousRectangle = rectangle.clone();
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get width() {
    return this._modelWidth;
  }
  get height() {
    return this._modelHeight;
  }
  get position() {
    return new FlashPoint(this._x, this._y);
  }
  get rectangle() {
    return new FlashRectangle(this._x, this._y, this._modelWidth, this._modelHeight);
  }
  get context() {
    return this._context;
  }
  get mouseThreshold() {
    return this._mouseThreshold;
  }
  get disposed() {
    return this._disposed;
  }
  get background() {
    return this._background;
  }
  get clipping() {
    return this._clipping;
  }
  get visible() {
    return this._visible;
  }
  get color() {
    return this._fillColor;
  }
  get alpha() {
    return this._alphaColor >>> 24;
  }
  get blend() {
    return this._blend;
  }
  get param() {
    return this._param;
  }
  get state() {
    return this._state;
  }
  get style() {
    return this._style;
  }
  get type() {
    return this._type;
  }
  get caption() {
    return this._caption;
  }
  get name() {
    return this._name;
  }
  get id() {
    return this._id;
  }
  get tags() {
    return this._tags ?? (this._tags = []);
  }
  get left() {
    return this._x;
  }
  get top() {
    return this._y;
  }
  get right() {
    return this._x + this._modelWidth;
  }
  get bottom() {
    return this._y + this._modelHeight;
  }
  get renderingX() {
    return this._offsetX + this._x;
  }
  get renderingY() {
    return this._offsetY + this._y;
  }
  get renderingWidth() {
    return this._modelWidth + Math.abs(this.etchingPoint.x);
  }
  get renderingHeight() {
    return this._modelHeight + Math.abs(this.etchingPoint.y);
  }
  get renderingRectangle() {
    return new FlashRectangle(this.renderingX, this.renderingY, this.renderingWidth, this.renderingHeight);
  }
  get etchingPoint() {
    return WindowModel.POINT_ZERO;
  }
  get dynamicStyle() {
    return this._dynamicStyle;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._context = null;
      this._state = WindowState.WINDOW_STATE_DISPOSED;
      this._tags = null;
      this._x = 0;
      this._y = 0;
      this._modelWidth = 0;
      this._modelHeight = 0;
    }
  }
  invalidate(region = null) {}
  getInitialWidth() {
    return this._initialRectangle.width;
  }
  getInitialHeight() {
    return this._initialRectangle.height;
  }
  getPreviousWidth() {
    return this._previousRectangle.width;
  }
  getPreviousHeight() {
    return this._previousRectangle.height;
  }
  getMinimizedWidth() {
    return this._minimizedRectangle?.width ?? 0;
  }
  getMinimizedHeight() {
    return this._minimizedRectangle?.height ?? 0;
  }
  getMaximizedWidth() {
    return this._maximizedRectangle?.width ?? Number.MAX_SAFE_INTEGER;
  }
  getMaximizedHeight() {
    return this._maximizedRectangle?.height ?? Number.MAX_SAFE_INTEGER;
  }
  testTypeFlag(flag, mask = 0) {
    return mask > 0 ? ((this._type & mask) ^ flag) === 0 : (this._type & flag) === flag;
  }
  testStateFlag(flag, mask = 0) {
    return mask > 0 ? ((this._state & mask) ^ flag) === 0 : (this._state & flag) === flag;
  }
  testStyleFlag(flag, mask = 0) {
    return mask > 0 ? ((this._style & mask) ^ flag) === 0 : (this._style & flag) === flag;
  }
  testParamFlag(flag, mask = 0) {
    return mask > 0 ? ((this._param & mask) ^ flag) === 0 : (this._param & flag) === flag;
  }
};
