var contextSubstituteParentName = "_CONTEXT_SUBSTITUTE_PARENT";
var WindowController = class WindowController extends WindowModel {
  static {
    __name(this, "WindowController");
  }
  get properties() {
    return [];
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
  get mouseThreshold() {
    return this._mouseThreshold;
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
  get dynamicStyle() {
    return this._dynamicStyle;
  }
  get procedure() {
    return this._procedure != null
      ? this._procedure
      : this._parent != null
        ? this._parent.procedure
        : this.nullEventProc;
  }
  get filters() {
    return this.hasGraphicsContext() ? this.getGraphicContext(true).filters : [];
  }
  get parent() {
    return this._parent;
  }
  get debug() {
    return this._debug;
  }
  get limits() {
    return this._rectLimits ? this._rectLimits : (this._rectLimits = new WindowRectLimits(this));
  }
  get immediateClickMode() {
    return this._immediateClickMode;
  }
  set x(x) {
    let newX = x | 0;
    if (newX != this._x) {
      this.setRectangle(newX, this._y, this._modelWidth, this._modelHeight);
    }
  }
  set y(y) {
    let newY = y | 0;
    if (newY != this._y) {
      this.setRectangle(this._x, newY, this._modelWidth, this._modelHeight);
    }
  }
  set id(id) {
    this._id = id;
  }
  set name(name) {
    this._name = name;
  }
  set width(width) {
    if (width != this._modelWidth) {
      this.setRectangle(this._x, this._y, width, this._modelHeight);
    }
  }
  set height(height) {
    if (height != this._modelHeight) {
      this.setRectangle(this._x, this._y, this._modelWidth, height);
    }
  }
  set position(position) {
    this.setRectangle(position.x, position.y, this._modelWidth, this._modelHeight);
  }
  set rectangle(rectangle) {
    this.setRectangle(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
  }
  set background(background) {
    this._background = background;
    this._fillColor = this._background ? this._fillColor | this._alphaColor : this._fillColor & 16777215;
    this._pixelHitTestEnabled = this._pixelHitTestEnabled || background;
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
  }
  set color(color) {
    this._alphaColor = color & 4278190080;
    this._fillColor = this._background ? color : color & 16777215;
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
  }
  set alpha(alpha) {
    this._alphaColor = alpha << 24;
    this._fillColor = this._background ? this._alphaColor | this._fillColor : 16777215 & this._fillColor;
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
  }
  set blend(blend) {
    blend = blend > 1 ? 1 : blend < 0 ? 0 : blend;
    if (blend != this._blend) {
      this._blend = blend;
      this._context.invalidate(this, null, WindowRedrawFlag.BLEND);
    }
  }
  set visible(visible) {
    if (visible != this._visible) {
      this._visible = visible;
      if (this._graphics && !visible) {
        this._graphics.visible = false;
      }
      this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
      let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, this, this);
      this.update(this, windowEvent);
      windowEvent.recycle();
    }
  }
  set type(type) {
    if (type != this._type) {
      this._type = type;
      this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
    }
  }
  set caption(caption) {
    caption = caption || "";
    if (caption != this.caption) {
      this._caption = caption;
      this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
    }
  }
  set tags(tags) {
    if (tags != null) {
      this._tags = tags;
    }
  }
  set mouseThreshold(mouseThreshold) {
    this._mouseThreshold = mouseThreshold > 255 ? 255 : mouseThreshold;
  }
  set ignoreMouseEvents(ignoreMouseEvents) {
    this._ignoreMouseEvents = ignoreMouseEvents;
  }
  set procedure(procedure) {
    this._procedure = procedure;
  }
  set filters(filters) {
    if (this.hasGraphicsContext()) {
      this.getGraphicContext(true).filters = filters;
    }
  }
  set debug(debug) {
    this._debug = debug;
  }
  set properties(properties) {}
  set offsetX(offsetX) {
    this._offsetX = offsetX;
  }
  set offsetY(offsetY) {
    this._offsetY = offsetY;
  }
  set etching(etching) {}
  set state(state) {
    if (state != this._state) {
      this._state = state;
      this._context.invalidate(this, null, WindowRedrawFlag.STATE);
    }
  }
  set dynamicStyleColor(dynamicStyleColor) {
    this._dynamicStyleColor = dynamicStyleColor;
  }
  get dynamicStyleColor() {
    return this._dynamicStyleColor;
  }
  set style(style) {
    if (style != this._style) {
      this._style = style;
      let internalChildren = [];
      this.groupChildrenWithTag(WindowController.TAG_INTERNAL, internalChildren);
      let index = internalChildren.length;
      let child;
      for (; --index > -1;) {
        child = internalChildren[index];
        if ((child.tags ?? []).indexOf(WindowController.TAG_IGNORE_INHERITED_STYLE) == -1) {
          child.style = this._style;
        }
      }
      this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
      this._propertyDefaults = this._context.getWindowFactory().getThemeManager().getPropertyDefaults(this._style);
    }
  }
  set dynamicStyle(dynamicStyle) {
    this._dynamicStyle = dynamicStyle;
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
  }
  set clipping(clipping) {
    if (clipping != this._clipping) {
      this._clipping = clipping;
      this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
    }
  }
  get context() {
    return this._context;
  }
  get host() {
    let desktop = this.desktop;
    return this._parent === desktop ? this : this._parent.host;
  }
  get desktop() {
    return this._context.getDesktopWindow();
  }
  set parent(parent) {
    if (parent == this) throw new Error("Attempted to assign self as parent!");
    if (parent != null && parent.context != this._context && ((this._context = parent.context), this._children))
      for (let childWindow of this._children) childWindow.parent = this;
    let previousParent = this._parent;
    let previousRectangle = this._previousRectangle ?? (this._previousRectangle = new FlashRectangle());
    let lastParentRectangle = this._lastParentRectangle ?? (this._lastParentRectangle = new FlashRectangle());
    if (this._parent != parent) {
      if (this._parent != null) {
        this._parent.removeChild(this);
      }
      this._parent = parent;
      let parentAddedEvent;
      if (this._parent != null) {
        this._lastParentRectangle = this._parent.rectangle;
        previousRectangle.x = this._x;
        previousRectangle.y = this._y;
        previousRectangle.width = this._modelWidth;
        previousRectangle.height = this._modelHeight;
        parentAddedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this, this._parent);
        this.update(this, parentAddedEvent);
      } else {
        lastParentRectangle.x = 0;
        lastParentRectangle.y = 0;
        lastParentRectangle.width = 0;
        lastParentRectangle.height = 0;
        parentAddedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this, previousParent);
        this.update(this, parentAddedEvent);
      }
      parentAddedEvent.recycle();
    }
  }
  hasGraphicsContext() {
    return this._graphics != null || !this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
  }
  getGraphicContext(create) {
    if (create && !this._graphics) {
      this._graphics = new GraphicContext(
        "GC {" + this._name + "}",
        GraphicContext.GC_TYPE_BITMAP,
        new FlashRectangle(this._x, this._y, this._modelWidth, this._modelHeight),
      );
      this._graphics.visible = this._visible;
    }
    return this._graphics;
  }
  setupGraphicsContext() {
    this._graphics = this.getGraphicContext(true);
    if (this._parent) {
      this._parent.setupGraphicsContext();
    }
    if (this._children && this._children.length > 0 && this._graphics.numChildContexts != this.numChildren) {
      let index = 0;
      for (let child of this._children) {
        let childController = child;
        this._graphics.addChildContextAt(childController.getGraphicContext(true), index++);
      }
    }
    this._graphicContextInitialized = true;
    return this._graphics;
  }
  releaseGraphicsContext() {
    this._graphicContextInitialized = false;
    this._graphics;
  }
  _events = null;
  _graphics = null;
  _procedure = null;
  _pixelHitTestEnabled = true;
  _parent = null;
  _children = null;
  _debug = false;
  _rectLimits = null;
  _immediateClickMode = false;
  _windowConstructed = false;
  _cachedDynamicStyle = null;
  _graphicContextInitialized = false;
  _lastParentRectangle = new FlashRectangle();
  _hCenterRem2 = 0;
  _hasBeenResized = false;
  _instanceNumber = 0;
  _propertyDefaults;
  _lookupCache = null;
  _immediateClickListener = __name((event) => this.immediateClickHandler(event), "_immediateClickListener");
  toWindowController(window) {
    return window;
  }
  toGraphicContextHost(window) {
    return window;
  }
  static _instanceCounter = 0;
  static RECT = new FlashRectangle();
  static TAG_EXCLUDE = "_EXCLUDE";
  static TAG_INTERNAL = "_INTERNAL";
  static TAG_COLORIZE = "_COLORIZE";
  static TAG_IGNORE_INHERITED_STYLE = "_IGNORE_INHERITED_STYLE";
  constructor() {
    super();
  }
  constructWindow(
    name,
    type,
    style,
    paramFlags,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    if (this._windowConstructed || this._disposed) return;
    this._windowConstructed = true;
    let layoutByTypeAndStyle = context.getWindowFactory().getLayoutByTypeAndStyle(type, style);
    let resolvedRectangle =
      rectangle ??
      new FlashRectangle(
        0,
        0,
        layoutByTypeAndStyle ? Number(layoutByTypeAndStyle.attribute("width")) : 10,
        layoutByTypeAndStyle ? Number(layoutByTypeAndStyle.attribute("height")) : 10,
      );
    let propertyDefaults = context.getWindowFactory().getThemeManager().getPropertyDefaults(style);
    this.constructModel(id, name, type, style, paramFlags, context, resolvedRectangle, tags, dynamicStyle);
    this._instanceNumber = WindowController._instanceCounter++;
    this._propertyDefaults = propertyDefaults;
    this._lastParentRectangle = new FlashRectangle();
    if (!this._graphics) {
      this._graphics = this.getGraphicContext(!this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT));
    }
    if (layoutByTypeAndStyle != null) {
      this._initialRectangle = new FlashRectangle(
        0,
        0,
        Number(layoutByTypeAndStyle.attribute("width")),
        Number(layoutByTypeAndStyle.attribute("height")),
      );
      this._previousRectangle = this._initialRectangle.clone();
      this._x = this._initialRectangle.x;
      this._y = this._initialRectangle.y;
      this._modelWidth = this._initialRectangle.width;
      this._modelHeight = this._initialRectangle.height;
      context.getWindowParser().parseAndConstruct(layoutByTypeAndStyle, this, null);
      let param = this._param;
      this._param &= ~WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT;
      this.setRectangle(resolvedRectangle.x, resolvedRectangle.y, resolvedRectangle.width, resolvedRectangle.height);
      this._param = param;
      this._previousRectangle.x = resolvedRectangle.x;
      this._previousRectangle.y = resolvedRectangle.y;
      this._previousRectangle.width = resolvedRectangle.width;
      this._previousRectangle.height = resolvedRectangle.height;
    }
    let defaultsByTypeAndStyle = context.getWindowFactory().getDefaultsByTypeAndStyle(type, style);
    if (defaultsByTypeAndStyle) {
      this._blend = defaultsByTypeAndStyle.blend;
      this._mouseThreshold = defaultsByTypeAndStyle.threshold;
      if (this._background != defaultsByTypeAndStyle.background) {
        this.background = defaultsByTypeAndStyle.background;
      }
      if (this._fillColor != defaultsByTypeAndStyle.color) {
        this.color = defaultsByTypeAndStyle.color;
      }
      if (defaultsByTypeAndStyle.hasRectLimits()) {
        this.limits.assign(
          defaultsByTypeAndStyle.width_min,
          defaultsByTypeAndStyle.width_max,
          defaultsByTypeAndStyle.height_min,
          defaultsByTypeAndStyle.height_max,
        );
      }
    }
    if (properties) {
      this.properties = properties;
    }
    this._procedure = procedure;
    if (parent != null) {
      this._parent = parent;
      parent.addChild(this);
      if (this._graphics) {
        this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
      }
    }
  }
  clone() {
    let windowClass = this.constructor;
    let copy = new windowClass();
    copy.constructWindow(
      this._name,
      this._type,
      this._style,
      this._param,
      this._context,
      new FlashRectangle(this._x, this._y, this._modelWidth, this._modelHeight),
      null,
      this._procedure,
      this.properties,
      this._tags ? this._tags.concat() : null,
      this._id,
      this._dynamicStyle,
    );
    copy._mouseThreshold = this._mouseThreshold;
    copy._ignoreMouseEvents = this._ignoreMouseEvents;
    copy._pixelHitTestEnabled = this._pixelHitTestEnabled;
    copy._debug = this._debug;
    copy._lastParentRectangle = this._lastParentRectangle.clone();
    copy._hCenterRem2 = this._hCenterRem2;
    copy._x = this._x;
    copy._y = this._y;
    copy._modelWidth = this._modelWidth;
    copy._modelHeight = this._modelHeight;
    copy._initialRectangle = this._initialRectangle.clone();
    copy._previousRectangle = this._previousRectangle.clone();
    copy._minimizedRectangle = this._minimizedRectangle ? this._minimizedRectangle.clone() : null;
    copy._maximizedRectangle = this._maximizedRectangle ? this._maximizedRectangle.clone() : null;
    copy._rectLimits = this._rectLimits ? this._rectLimits.clone(copy) : null;
    copy._context = this._context;
    copy._fillColor = this._fillColor;
    copy._alphaColor = this._alphaColor;
    copy.clipping = this._clipping;
    copy._visible = this._visible;
    copy._blend = this._blend;
    if (copy._graphics && !copy.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      copy._graphics.blend = this._blend;
    }
    copy._param = this._param;
    copy._state = this._state;
    copy._name = this._name;
    copy._id = this._id;
    copy.caption = this._caption;
    copy.background = this._background;
    this.cloneChildWindows(copy);
    return copy;
  }
  cloneChildWindows(windowController) {
    let unused;
    if (this._children)
      for (let child of this._children)
        if ((child.tags ?? []).indexOf(WindowController.TAG_EXCLUDE) == -1) {
          windowController.addChild(child.clone());
        }
  }
  dispose() {
    if (!this._disposed) {
      this._lookupCache = null;
      this.immediateClickMode = false;
      this._procedure = null;
      if (this._context && !this._context.disposed) {
        if (!this.isChildWindow()) {
          if (this.getStateFlag(WindowState.WINDOW_STATE_ACTIVE)) {
            this.deactivate();
          }
        }
      }
      if (this._children)
        for (; this._children.length > 0;) {
          let child = this._children.pop();
          if (child && "dispose" in child) {
            child.dispose();
          }
        }
      this._children = null;
      if (this.parent) {
        this.parent = null;
      }
      if (this._events) {
        let disposeEvent = WindowDisposeEvent.allocate(this);
        this._events.dispatchEvent(disposeEvent);
        disposeEvent.recycle();
        this._events.dispose();
        this._events = null;
      }
      if (this._graphics != null) {
        this._graphics.dispose();
        this._graphics = null;
      }
      super.dispose();
    }
  }
  toString() {
    return "[Window " + getQualifiedClassName(this) + " " + this._name + " " + this._instanceNumber + "]";
  }
  invalidate(region = null) {
    this._context.invalidate(this, region, WindowRedrawFlag.REDRAW);
  }
  resolve() {
    return 0;
  }
  center() {
    if (this._parent != null) {
      this.x = Math.round(this._parent.width / 2 - this._modelWidth / 2);
      this.y = Math.round(this._parent.height / 2 - this._modelHeight / 2);
    }
  }
  getConstrainedPosition(unused, unused2, unused3, unused4) {
    return null;
  }
  setRectangle(x, y, modelWidth, modelHeight) {
    x = Math.trunc(x);
    y = Math.trunc(y);
    modelWidth = Math.trunc(modelWidth);
    modelHeight = Math.trunc(modelHeight);
    if (this._rectLimits) {
      modelHeight = Math.max(this._rectLimits.minHeight, modelHeight);
      modelHeight = Math.min(this._rectLimits.maxHeight, modelHeight);
      modelWidth = Math.max(this._rectLimits.minWidth, modelWidth);
      modelWidth = Math.min(this._rectLimits.maxWidth, modelWidth);
    }
    let xChanged = x != this._x;
    let widthChanged = modelWidth != this._modelWidth;
    let moved = x != this._x || y != this._y;
    let resized = widthChanged || modelHeight != this._modelHeight;
    let alignMask;
    let hCenterRem = this._hCenterRem2;
    let recentered = false;
    let centeredX = x;
    if (resized && !moved) {
      alignMask = this._param & WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_HORIZONTAL_MASK;
      if (widthChanged)
        if (alignMask == WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_CENTER) {
          let remainingShift = hCenterRem - (modelWidth - this._modelWidth);
          let centerShift = Math.trunc(remainingShift / 2);
          x += centerShift;
          hCenterRem = remainingShift - centerShift * 2;
          recentered = true;
          centeredX = x;
          moved = x != this._x || y != this._y;
        } else if (alignMask == WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_RIGHT) {
          x -= modelWidth - this._modelWidth;
          moved = true;
        }
      alignMask = this._param & WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_VERTICAL_MASK;
      if (alignMask == WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_MIDDLE) {
        y -= (modelHeight - this._modelHeight) / 2;
        moved = true;
      } else {
        if (alignMask == WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_BOTTOM) {
          y -= modelHeight - this._modelHeight;
          moved = true;
        }
      }
    }
    x = Math.trunc(x);
    y = Math.trunc(y);
    if (
      this.testParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT) &&
      this._parent != null &&
      this._parent.name != contextSubstituteParentName
    ) {
      x = x < 0 ? 0 : x;
      y = y < 0 ? 0 : y;
      if (moved) {
        x -= x + modelWidth > this._parent.width ? x + modelWidth - this._parent.width : 0;
        y -= y + modelHeight > this._parent.height ? y + modelHeight - this._parent.height : 0;
        moved = x != this._x || y != this._y;
      } else {
        modelWidth -= x + modelWidth > this._parent.width ? x + modelWidth - this._parent.width : 0;
        modelHeight -= y + modelHeight > this._parent.height ? y + modelHeight - this._parent.height : 0;
        resized = modelWidth != this._modelWidth || modelHeight != this._modelHeight;
      }
    }
    let constrainedPosition = this.getConstrainedPosition(x, y, modelWidth, modelHeight);
    if (constrainedPosition !== null) {
      x = constrainedPosition.x;
      y = constrainedPosition.y;
      moved = x !== this._x || y !== this._y;
    }
    if (moved || resized) {
      let windowEvent;
      if (moved) {
        windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RELOCATE, this, null, true);
        this.update(this, windowEvent);
        if (windowEvent.isWindowOperationPrevented()) {
          moved = false;
        }
        windowEvent.recycle();
      }
      if (resized) {
        windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZE, this, null, true);
        this.update(this, windowEvent);
        if (windowEvent.isWindowOperationPrevented()) {
          resized = false;
        }
        windowEvent.recycle();
      }
      if (xChanged && (moved || resized)) {
        this._hCenterRem2 = 0;
      } else {
        if (widthChanged && resized) {
          this._hCenterRem2 = recentered && (!moved || x == centeredX) ? hCenterRem : 0;
        }
      }
      if (moved) {
        this._previousRectangle.x = this._x;
        this._previousRectangle.y = this._y;
        this._previousRectangle.width = this._modelWidth;
        this._previousRectangle.height = this._modelHeight;
        this._x = x;
        this._y = y;
      }
      if (resized) {
        this._previousRectangle.width = this._modelWidth;
        this._previousRectangle.height = this._modelHeight;
        this._modelWidth = modelWidth;
        this._modelHeight = modelHeight;
      }
      if (moved) {
        windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RELOCATED, this, null);
        this.update(this, windowEvent);
        windowEvent.recycle();
      }
      if (resized) {
        windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZED, this, null);
        this.update(this, windowEvent);
        windowEvent.recycle();
      }
    }
  }
  getRegionProperties(
    rectangle = null,
    previousRectangle = null,
    minimizedRectangle = null,
    maximizedRectangle = null,
  ) {
    if (rectangle != null) {
      rectangle.x = this._x;
      rectangle.y = this._y;
      rectangle.width = this._modelWidth;
      rectangle.height = this._modelHeight;
    }
    if (previousRectangle != null) {
      previousRectangle.x = this._previousRectangle.x;
      previousRectangle.y = this._previousRectangle.y;
      previousRectangle.width = this._previousRectangle.width;
      previousRectangle.height = this._previousRectangle.height;
    }
    if (minimizedRectangle != null && this._minimizedRectangle != null) {
      minimizedRectangle.x = this._minimizedRectangle.x;
      minimizedRectangle.y = this._minimizedRectangle.y;
      minimizedRectangle.width = this._minimizedRectangle.width;
      minimizedRectangle.height = this._minimizedRectangle.height;
    }
    if (maximizedRectangle != null && this._maximizedRectangle != null) {
      maximizedRectangle.x = this._maximizedRectangle.x;
      maximizedRectangle.y = this._maximizedRectangle.y;
      maximizedRectangle.width = this._maximizedRectangle.width;
      maximizedRectangle.height = this._maximizedRectangle.height;
    }
  }
  setRegionProperties(rectangle = null, minimizedRectangle = null, maximizedRectangle = null) {
    if (maximizedRectangle != null) {
      if (maximizedRectangle.width < 0 || maximizedRectangle.height < 0)
        throw new Error("Invalid rectangle; maximized size can't be less than zero!");
      if (this._maximizedRectangle == null) {
        this._maximizedRectangle = new FlashRectangle();
      }
      this._maximizedRectangle.x = maximizedRectangle.x;
      this._maximizedRectangle.y = maximizedRectangle.y;
      this._maximizedRectangle.width = maximizedRectangle.width;
      this._maximizedRectangle.height = maximizedRectangle.height;
    }
    if (minimizedRectangle != null) {
      if (minimizedRectangle.width < 0 || minimizedRectangle.height < 0)
        throw new Error("Invalid rectangle; minimized size can't be less than zero!");
      if (this._minimizedRectangle == null) {
        this._minimizedRectangle = new FlashRectangle();
      }
      this._minimizedRectangle.x = minimizedRectangle.x;
      this._minimizedRectangle.y = minimizedRectangle.y;
      this._minimizedRectangle.width = minimizedRectangle.width;
      this._minimizedRectangle.height = minimizedRectangle.height;
    }
    if (
      maximizedRectangle != null &&
      minimizedRectangle != null &&
      (maximizedRectangle.width < minimizedRectangle.width || maximizedRectangle.height < minimizedRectangle.height)
    )
      throw (
        (maximizedRectangle.width = minimizedRectangle.width),
        (maximizedRectangle.height = minimizedRectangle.height),
        new Error("Maximized rectangle can't be smaller than minimized rectangle!")
      );
    if (rectangle != null) {
      this.setRectangle(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
    }
  }
  buildFromXML(xml, map = null) {
    return this._context.getWindowParser().parseAndConstruct(xml, this, map) != null;
  }
  fetchDrawBuffer() {
    return this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)
      ? this._parent != null
        ? this._parent.fetchDrawBuffer()
        : null
      : this.getGraphicContext(true).fetchDrawBuffer();
  }
  getDrawRegion(region) {
    if (this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      if (this._parent != null) {
        this._parent.getDrawRegion(region);
        region.x += this._x;
        region.y += this._y;
        region.width = this._modelWidth;
        region.height = this._modelHeight;
      } else {
        region.x = 0;
        region.y = 0;
        region.width = 0;
        region.height = 0;
      }
    } else {
      region.x = 0;
      region.y = 0;
      region.width = this._modelWidth;
      region.height = this._modelHeight;
    }
  }
  update(windowController, windowEvent) {
    if (!this.testParamFlag(WindowParam.WINDOW_PARAM_INTERNAL_EVENT_HANDLING)) {
      let procedure = this.procedure;
      procedure?.(windowEvent, this);
      if (
        this._disposed ||
        (!windowEvent.isWindowOperationPrevented() &&
          this.hasEventListener(windowEvent.type) &&
          (this._events?.dispatchEvent(windowEvent), this._disposed)) ||
        (windowEvent.cancelable && windowEvent.isWindowOperationPrevented())
      )
        return true;
    }
    let ancestor;
    let mouseListenerService;
    if (windowEvent instanceof WindowMouseEvent)
      switch (windowEvent.type) {
        case WindowMouseEvent.DOWN:
          if (this.activate() && windowEvent.cancelable) {
            windowEvent.preventDefault();
          }
          if (this.disposed) return true;
          this.setStateFlag(WindowState.WINDOW_STATE_PRESSED, true);
          mouseListenerService = this._context.getWindowServices().getMouseListenerService();
          mouseListenerService.begin(this);
          mouseListenerService.eventTypes.push(WindowMouseEvent.UP);
          mouseListenerService.areaLimit = MouseListenerType.AREA_LIMIT_OUTSIDE;
          if (this.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TRIGGER))
            for (ancestor = this; ancestor != null;) {
              if (ancestor.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TARGET)) {
                this._context.getWindowServices().getMouseDraggingService().begin(ancestor);
                break;
              }
              ancestor = ancestor.parent;
            }
          if ((this._param & WindowParam.WINDOW_PARAM_MOUSE_SCALING_TRIGGER_MASK) > 0)
            for (ancestor = this; ancestor != null;) {
              if (ancestor.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET)) {
                this._context
                  .getWindowServices()
                  .getMouseScalingService()
                  .begin(ancestor, this._param & WindowParam.WINDOW_PARAM_MOUSE_SCALING_TRIGGER_MASK);
                break;
              }
              ancestor = ancestor.parent;
            }
          break;
        case WindowMouseEvent.UP:
          if (this.testStateFlag(WindowState.WINDOW_STATE_PRESSED)) {
            this.setStateFlag(WindowState.WINDOW_STATE_PRESSED, false);
          }
          this._context.getWindowServices().getMouseListenerService().end(this);
          if (this.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TARGET)) {
            this._context.getWindowServices().getMouseDraggingService().end(this);
          }
          if (this.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET)) {
            this._context.getWindowServices().getMouseScalingService().end(this);
          }
          break;
        case WindowMouseEvent.OUT:
          if (this.testStateFlag(WindowState.WINDOW_STATE_HOVERING)) {
            this.setStateFlag(WindowState.WINDOW_STATE_HOVERING, false);
          }
          if (this.testStateFlag(WindowState.WINDOW_STATE_PRESSED)) {
            this.setStateFlag(WindowState.WINDOW_STATE_PRESSED, false);
          }
          break;
        case WindowMouseEvent.OVER:
          if (!this.testStateFlag(WindowState.WINDOW_STATE_HOVERING)) {
            this.setStateFlag(WindowState.WINDOW_STATE_HOVERING, true);
          }
          break;
        case WindowMouseEvent.WHEEL:
        case WindowMouseEvent.WHEEL_HORIZONTAL:
          return false;
      }
    else if (windowEvent instanceof WindowEvent) {
      let derivedEvent;
      switch (windowEvent.type) {
        case WindowEvent.WINDOW_EVENT_RESIZED:
          if (
            windowController == this &&
            ((WindowController.RECT.x = this._x < this._previousRectangle.x ? this._x : this._previousRectangle.x),
            (WindowController.RECT.y = this._y < this._previousRectangle.y ? this._y : this._previousRectangle.y),
            (WindowController.RECT.right =
              this._x + this._modelWidth > this._previousRectangle.right
                ? this._x + this._modelWidth
                : this._previousRectangle.right),
            (WindowController.RECT.bottom =
              this._y + this._modelHeight > this._previousRectangle.bottom
                ? this._y + this._modelHeight
                : this._previousRectangle.bottom),
            WindowController.RECT.offset(-this._x, -this._y),
            this._context.invalidate(this, WindowController.RECT, WindowRedrawFlag.RESIZE),
            (derivedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this, null)),
            this.notifyChildren(derivedEvent),
            derivedEvent.recycle(),
            this.testParamFlag(
              WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER,
              WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK,
            )
              ? this.updateScaleRelativeToParent()
              : this.testParamFlag(
                  WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER,
                  WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK,
                ) && this.updateScaleRelativeToParent(),
            this._parent != null)
          ) {
            let param = this._param;
            this._param &= ~(
              WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK |
              WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK
            );
            if (this.testParamFlag(WindowParam.WINDOW_PARAM_REFLECT_HORIZONTAL_RESIZE_TO_PARENT)) {
              this._parent.width += this._modelWidth - this._previousRectangle.width;
            }
            if (this.testParamFlag(WindowParam.WINDOW_PARAM_REFLECT_VERTICAL_RESIZE_TO_PARENT)) {
              this._parent.height += this._modelHeight - this._previousRectangle.height;
            }
            this._param = param;
            derivedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this._parent, this);
            this._parent.update(this, derivedEvent);
            derivedEvent.recycle();
          }
          break;
        case WindowEvent.WINDOW_EVENT_RELOCATED:
          if (windowController == this) {
            WindowController.RECT.x = this._x < this._previousRectangle.x ? this._x : this._previousRectangle.x;
            WindowController.RECT.y = this._y < this._previousRectangle.y ? this._y : this._previousRectangle.y;
            WindowController.RECT.right =
              this._x + this._modelWidth > this._previousRectangle.right
                ? this._x + this._modelWidth
                : this._previousRectangle.right;
            WindowController.RECT.bottom =
              this._y + this._modelHeight > this._previousRectangle.bottom
                ? this._y + this._modelHeight
                : this._previousRectangle.bottom;
            WindowController.RECT.offset(-this._x, -this._y);
            this._context.invalidate(this, WindowController.RECT, WindowRedrawFlag.RELOCATE);
            derivedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_PARENT_RELOCATED, this, null);
            this.notifyChildren(derivedEvent);
            derivedEvent.recycle();
            if (this._parent != null) {
              derivedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, this._parent, this);
              this._parent.update(this, derivedEvent);
              derivedEvent.recycle();
            }
          }
          break;
        case WindowEvent.WINDOW_EVENT_ACTIVATED:
          if (windowController == this) {
            derivedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_PARENT_ACTIVATED, this, null);
            this.notifyChildren(derivedEvent);
            derivedEvent.recycle();
            if (this._parent != null) {
              derivedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED, this._parent, this);
              this._parent.update(this, derivedEvent);
              derivedEvent.recycle();
            }
          }
          break;
        case WindowEvent.WINDOW_EVENT_PARENT_ADDED:
          if (
            this.testParamFlag(
              WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER,
              WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK,
            )
          ) {
            this.updateScaleRelativeToParent();
          } else {
            if (
              this.testParamFlag(
                WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER,
                WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK,
              )
            ) {
              this.updateScaleRelativeToParent();
            }
          }
          this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
          if (this._hasBeenResized) {
            this.invalidateOwnGraphicContextDescendants();
          }
          this._hasBeenResized = true;
          break;
        case WindowEvent.WINDOW_EVENT_PARENT_RESIZED:
          this._parent?.getRegionProperties(null, this._lastParentRectangle);
          this.updateScaleRelativeToParent();
          break;
        case WindowEvent.WINDOW_EVENT_CHILD_ADDED:
          if (this.testParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN)) {
            this.scaleToAccommodateChildren();
          } else {
            if (
              this.testParamFlag(WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN) &&
              windowEvent.related != null
            ) {
              WindowController.expandToAccommodateChild(this, windowEvent.related);
            }
          }
          this.renderDynamicStyle();
          break;
        case WindowEvent.WINDOW_EVENT_CHILD_REMOVED:
          if (this.testParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN)) {
            this.scaleToAccommodateChildren();
          }
          break;
        case WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED:
          this.activate();
          break;
        case WindowEvent.WINDOW_EVENT_CHILD_RESIZED:
          if (this.testParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN)) {
            this.scaleToAccommodateChildren();
          } else {
            if (
              this.testParamFlag(WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN) &&
              windowEvent.related != null
            ) {
              WindowController.expandToAccommodateChild(this, windowEvent.related);
            }
          }
          break;
        case WindowEvent.WINDOW_EVENT_CHILD_RELOCATED:
          if (this.testParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN)) {
            this.scaleToAccommodateChildren();
          } else {
            if (
              this.testParamFlag(WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN) &&
              windowEvent.related != null
            ) {
              WindowController.expandToAccommodateChild(this, windowEvent.related);
            }
          }
          break;
        case WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY:
          if (windowController == this && this._parent != null) {
            derivedEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, this._parent, this);
            this._parent.update(this, derivedEvent);
            derivedEvent.recycle();
          }
          break;
      }
    }
    return true;
  }
  invalidateOwnGraphicContextDescendants() {
    if (
      !this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) &&
      (this._context.invalidate(this, null, WindowRedrawFlag.REDRAW), this._children)
    )
      for (let child of this._children) this.toWindowController(child)?.invalidateOwnGraphicContextDescendants();
  }
  renderDynamicStyle() {
    if (this._dynamicStyle == "") return;
    if (!this._cachedDynamicStyle || this._cachedDynamicStyle.name != this._dynamicStyle) {
      this._cachedDynamicStyle = DynamicStyleManager.getStyle(this._dynamicStyle);
    }
    let windowState;
    if (this.getStateFlag(WindowState.WINDOW_STATE_DISABLED)) {
      windowState = WindowState.WINDOW_STATE_DISABLED;
    } else {
      if (this.getStateFlag(WindowState.WINDOW_STATE_PRESSED)) {
        windowState = WindowState.WINDOW_STATE_PRESSED;
      } else {
        if (this.getStateFlag(WindowState.WINDOW_STATE_HOVERING)) {
          windowState = WindowState.WINDOW_STATE_HOVERING;
        } else {
          windowState = WindowState.WINDOW_STATE_DEFAULT;
        }
      }
    }
    this.applyDynamicStyleByState(this, this._cachedDynamicStyle, windowState);
    if (this._children) {
      this.recursivelyUpdateChildrensDynamicStyles(this._children, windowState);
    }
  }
  applyDynamicStyleByState(windowController, dynamicStyle, windowState) {
    let styleByWindowState = dynamicStyle.getStyleByWindowState(windowState);
    windowController.offsetX = styleByWindowState.offsetX ?? 0;
    windowController.offsetY = styleByWindowState.offsetY ?? 0;
    if (windowController.hasGraphicsContext()) {
      windowController._graphics.getDisplayObject().transform.colorTransform =
        dynamicStyle.getColorTransform(windowState);
    } else {
      windowController._dynamicStyleColor = dynamicStyle.getColorTransform(windowState);
      windowController.invalidate();
    }
    if (styleByWindowState.etchingPoint) {
      let etching = [
        styleByWindowState.etchingColor ?? 0,
        styleByWindowState.etchingPoint[0],
        styleByWindowState.etchingPoint[1],
      ];
      windowController.etching = etching;
      windowController.invalidate();
    } else {
      windowController.etching = [0, 0, 1];
      windowController.invalidate();
    }
  }
  recursivelyUpdateChildrensDynamicStyles(children, windowState) {
    for (let child of children) {
      let childWindow = child;
      let childStyle = this._cachedDynamicStyle.getChildStyle(childWindow);
      if (childStyle) {
        this.applyDynamicStyleByState(childWindow, childStyle, windowState);
      }
      if (childWindow._children) {
        this.recursivelyUpdateChildrensDynamicStyles(childWindow._children, windowState);
      }
    }
  }
  notifyEventListeners(windowEvent) {
    let procedure = this.procedure;
    procedure?.(windowEvent, this);
    if (!windowEvent.isWindowOperationPrevented()) {
      if (this.hasEventListener(windowEvent.type)) {
        this._events?.dispatchEvent(windowEvent);
      }
    }
  }
  nullEventProc(...args) {}
  notifyChildren(windowEvent) {
    if (this._children) for (let child of this._children) child.update(this, windowEvent);
  }
  convertPointFromGlobalToLocalSpace(point) {
    let originalX = point.x;
    let originalY = point.y;
    if (this._parent == null) {
      point.x = this._x;
      point.y = this._y;
    } else {
      this._parent.getGlobalPosition(point);
      point.x += this._x;
      point.y += this._y;
    }
    point.x = originalX - point.x;
    point.y = originalY - point.y;
  }
  convertPointFromLocalToGlobalSpace(point) {
    let originalX = point.x;
    let originalY = point.y;
    if (this._parent == null) {
      point.x = this._x;
      point.y = this._y;
    } else {
      this._parent.getGlobalPosition(point);
      point.x += this._x;
      point.y += this._y;
    }
    point.x += originalX;
    point.y += originalY;
  }
  getRelativeMousePosition(point) {
    this.getGlobalPosition(point);
    point.x = this._context.getDesktopWindow().mouseX - point.x;
    point.y = this._context.getDesktopWindow().mouseY - point.y;
  }
  getAbsoluteMousePosition(point) {
    point.x = this._context.getDesktopWindow().mouseX;
    point.y = this._context.getDesktopWindow().mouseY;
  }
  getLocalPosition(point) {
    point.x = this._x;
    point.y = this._y;
  }
  getLocalRectangle(rectangle) {
    rectangle.x = this._x;
    rectangle.y = this._y;
    rectangle.width = this._modelWidth;
    rectangle.height = this._modelHeight;
  }
  hitTestLocalPoint(point) {
    return (
      point.x >= this._x &&
      point.x < this._x + this._modelWidth &&
      point.y >= this._y &&
      point.y < this._y + this._modelHeight
    );
  }
  hitTestLocalRectangle(rectangle) {
    return this.rectangle.intersects(rectangle);
  }
  validateLocalPointIntersection(point, bitmapData) {
    return this.testLocalPointHitAgainstAlpha(point, bitmapData, this._mouseThreshold);
  }
  get ignoreMouseEvents() {
    return this._ignoreMouseEvents;
  }
  getGlobalPosition(point) {
    if (this._parent != null) {
      this._parent.getGlobalPosition(point);
      point.x += this._x;
      point.y += this._y;
    } else {
      point.x = this._x;
      point.y = this._y;
    }
  }
  setGlobalPosition(point) {
    let flashPoint = new FlashPoint();
    if (this._parent != null) {
      this._parent.getGlobalPosition(flashPoint);
      flashPoint.x += this._x;
      flashPoint.y += this._y;
    } else {
      flashPoint.x = this._x;
      flashPoint.y = this._y;
    }
    this.x += point.x - flashPoint.x;
    this.y += point.y - flashPoint.y;
  }
  getGlobalRectangle(rectangle) {
    if (this._parent != null) {
      this._parent.getGlobalRectangle(rectangle);
      rectangle.x += this._x;
      rectangle.y += this._y;
    } else {
      rectangle.x = this._x;
      rectangle.y = this._y;
    }
    rectangle.width = this._modelWidth;
    rectangle.height = this._modelHeight;
  }
  setGlobalRectangle(rectangle) {
    let flashPoint = new FlashPoint();
    if (this._parent != null) {
      this._parent.getGlobalPosition(flashPoint);
      flashPoint.x += this._x;
      flashPoint.y += this._y;
    } else {
      flashPoint.x = this._x;
      flashPoint.y = this._y;
    }
    this.setRectangle(
      this.x + (rectangle.x - flashPoint.x),
      this.y + (rectangle.y - flashPoint.y),
      rectangle.width,
      rectangle.height,
    );
  }
  hitTestGlobalPoint(point) {
    let flashRectangle = new FlashRectangle();
    this.getGlobalRectangle(flashRectangle);
    return flashRectangle.containsPoint(point);
  }
  hitTestGlobalRectangle(rectangle) {
    let flashRectangle = new FlashRectangle();
    this.getGlobalRectangle(flashRectangle);
    return flashRectangle.intersects(rectangle);
  }
  validateGlobalPointIntersection(point, bitmapData) {
    let flashPoint = new FlashPoint();
    this.getGlobalPosition(flashPoint);
    flashPoint.x = point.x - flashPoint.x;
    flashPoint.y = point.y - flashPoint.y;
    return this.testLocalPointHitAgainstAlpha(flashPoint, bitmapData, this._mouseThreshold);
  }
  getMouseRegion(region) {
    this.getGlobalRectangle(region);
    if (region.width < 0) {
      region.width = 0;
    }
    if (region.height < 0) {
      region.height = 0;
    }
    if (this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      let flashRectangle = new FlashRectangle();
      this._parent?.getMouseRegion(flashRectangle);
      if (region.left < flashRectangle.left) {
        region.left = flashRectangle.left;
      }
      if (region.top < flashRectangle.top) {
        region.top = flashRectangle.top;
      }
      if (region.right > flashRectangle.right) {
        region.right = flashRectangle.right;
      }
      if (region.bottom > flashRectangle.bottom) {
        region.bottom = flashRectangle.bottom;
      }
    }
  }
  static calculateMouseRegion(windowController, region) {
    let flashRectangle = new FlashRectangle();
    windowController.getGlobalRectangle(flashRectangle);
    let numChildren = windowController.numChildren;
    let left = flashRectangle.x;
    let top = flashRectangle.y;
    region.left = left < region.left ? left : region.left;
    region.top = top < region.top ? top : region.top;
    region.right = flashRectangle.right > region.right ? flashRectangle.right : region.right;
    region.bottom = flashRectangle.bottom > region.bottom ? flashRectangle.bottom : region.bottom;
    for (let i = 0; i < numChildren; i++) WindowController.calculateMouseRegion(windowController.getChildAt(i), region);
  }
  static _POINT_ZERO = new FlashPoint();
  testLocalPointHitAgainstAlpha(point, bitmapData, threshold) {
    let hit = false;
    let drawBuffer;
    if (this._modelWidth < 1 || this._modelHeight < 1) return false;
    if (this._pixelHitTestEnabled && this._mouseThreshold > 0) {
      if (this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
        hit = bitmapData != null ? bitmapData.hitTest(WindowController._POINT_ZERO, threshold, point) : false;
      } else {
        if (point.x <= this._modelWidth && point.y <= this._modelHeight) {
          drawBuffer = this.getGraphicContext(true).fetchDrawBuffer();
          if (drawBuffer != null) {
            hit = drawBuffer.hitTest(WindowController._POINT_ZERO, threshold, point);
          }
        }
      }
    } else return this.isInWindowBounds(point);
    return hit;
  }
  isInWindowBounds(point) {
    return point.x >= 0 && point.x < this._modelWidth && point.y >= 0 && point.y < this._modelHeight;
  }
  isCapableOfUsingSharedGraphicContext() {
    return true;
  }
  resolveVerticalScale() {
    return this._modelHeight / this._initialRectangle.height;
  }
  resolveHorizontalScale() {
    return this._modelWidth / this._initialRectangle.width;
  }
  offset(deltaX, deltaY) {
    this.setRectangle(this._x + deltaX, this._y + deltaY, this._modelWidth, this._modelHeight);
  }
  scale(deltaWidth, deltaHeight) {
    this.setRectangle(this._x, this._y, this._modelWidth + deltaWidth, this._modelHeight + deltaHeight);
  }
  static expandToAccommodateChild(windowController, windowModel) {
    let offsetX = 0;
    let offsetY = 0;
    let newWidth = windowController.width;
    let newHeight = windowController.height;
    let changed = false;
    if (windowModel.x < 0) {
      offsetX = windowModel.x;
      newWidth -= offsetX;
      windowModel.x = 0;
      changed = true;
    }
    if (windowModel.right > newWidth) {
      newWidth = windowModel.x + windowModel.width;
      changed = true;
    }
    if (windowModel.y < 0) {
      offsetY = windowModel.y;
      newHeight -= offsetY;
      windowModel.y = 0;
      changed = true;
    }
    if (windowModel.bottom > newHeight) {
      newHeight = windowModel.y + windowModel.height;
      changed = true;
    }
    if (changed) {
      let accommodateFlags =
        windowController.param &
        (WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN |
          WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN);
      if (accommodateFlags) {
        windowController.setParamFlag(accommodateFlags, false);
      }
      windowController.setRectangle(windowController.x + offsetX, windowController.y + offsetY, newWidth, newHeight);
      if (offsetY != 0 || offsetX != 0) {
        let index;
        let numChildren = windowController.numChildren;
        for (index = 0; index < numChildren; index++) windowController.getChildAt(index)?.offset(-offsetX, -offsetY);
      }
      if (accommodateFlags) {
        windowController.setParamFlag(accommodateFlags, true);
      }
    }
  }
  scaleToAccommodateChildren() {
    if (!this._children) return;
    let unused;
    let left = 0;
    let top = 0;
    let right = 0;
    let bottom = 0;
    let changed = false;
    let accommodateFlags =
      this.param &
      (WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN |
        WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN);
    for (let child of this._children) {
      if (child.visible && child.x < left) {
        right -= child.x - left;
        left = child.x;
        changed = true;
      }
      if (child.visible && child.x + child.width > right) {
        right = child.x + child.width;
        changed = true;
      }
      if (child.visible && child.y < top) {
        bottom -= child.y - top;
        top = child.y;
        changed = true;
      }
      if (child.visible && child.y + child.height > bottom) {
        bottom = child.y + child.height;
        changed = true;
      }
    }
    if (changed) {
      let relativeScaleFlagsList = [];
      let relativeScaleFlags;
      for (let child of this._children) {
        relativeScaleFlags =
          child.param &
          (WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK |
            WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK);
        child.setParamFlag(relativeScaleFlags, false);
        relativeScaleFlagsList.push(relativeScaleFlags);
      }
      if (accommodateFlags) {
        this.setParamFlag(accommodateFlags, false);
      }
      this.setRectangle(this._x + left, this._y + top, right, bottom);
      for (let child of this._children) {
        child.offset(-left, -top);
        child.setParamFlag(relativeScaleFlagsList.shift() ?? 0, true);
      }
      if (accommodateFlags) {
        this.setParamFlag(accommodateFlags, true);
      }
    }
  }
  static resizeToAccommodateChildren(windowController) {
    let index;
    let offsetX = 0;
    let offsetY = 0;
    let maxRight = Number.MIN_SAFE_INTEGER;
    let maxBottom = Number.MIN_SAFE_INTEGER;
    let child;
    let changed = false;
    let numChildren = windowController.numChildren;
    for (index = 0; index < numChildren; index++) {
      child = windowController.getChildAt(index);
      if (child && child.visible && child.x + child.width > maxRight) {
        maxRight = child.x + child.width;
        changed = true;
      }
      if (child && child.visible && child.y + child.height > maxBottom) {
        maxBottom = child.y + child.height;
        changed = true;
      }
    }
    if (changed) {
      let accommodateFlags =
        windowController.param &
        (WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN |
          WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN);
      if (accommodateFlags) {
        windowController.setParamFlag(accommodateFlags, false);
      }
      if (offsetX != 0 || offsetY != 0)
        for (index = 0; index < numChildren; index++) {
          child = windowController.getChildAt(index);
          let boundToParent = child.testParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT);
          if (boundToParent) {
            child.setParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT, false);
          }
          child.offset(-offsetX, -offsetY);
          if (boundToParent) {
            child.setParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT, true);
          }
        }
      windowController.width = maxRight;
      windowController.height = maxBottom;
      if (accommodateFlags) {
        windowController.setParamFlag(accommodateFlags, true);
      }
    }
  }
  getStateFlag(flag) {
    return (this._state & flag) != 0;
  }
  setStateFlag(flag, value = true) {
    let state = this._state;
    this._state = value ? (this._state |= flag) : (this._state &= ~flag);
    if (this._state != state) {
      this.renderDynamicStyle();
      this._context.invalidate(this, null, WindowRedrawFlag.STATE);
    }
  }
  getStyleFlag(flag) {
    return (this._style & flag) != 0;
  }
  setStyleFlag(flag, value = true) {
    let style = this._style;
    this._style = value ? (this._style |= flag) : (this._style &= ~flag);
    if (this._style != style) {
      let internalChildren = [];
      this.groupChildrenWithTag(WindowController.TAG_INTERNAL, internalChildren);
      let index = internalChildren.length;
      let child;
      for (; --index > -1;) {
        child = internalChildren[index];
        if ((child.tags ?? []).indexOf(WindowController.TAG_IGNORE_INHERITED_STYLE) == -1) {
          child.style = this._style;
        }
      }
      this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
    }
  }
  getParamFlag(flag) {
    return (this._param & flag) != 0;
  }
  setParamFlag(flag, value = true) {
    let param = this._param;
    this._param = value ? (this._param |= flag) : (this._param &= ~flag);
    if (this._param != param) {
      if (this._param & WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) {
        if (this._param & WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT && this._graphics) {
          this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
        }
      } else {
        if (!this._graphics) {
          this.setupGraphicsContext();
          this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
        }
      }
    }
  }
  updateScaleRelativeToParent() {
    if (this._parent == null || this._lastParentRectangle == null) return;
    let width = this._parent.width ?? 0;
    let height = this._parent.height ?? 0;
    let lastParentWidth = this._lastParentRectangle.width ?? 0;
    let lastParentHeight = this._lastParentRectangle.height ?? 0;
    let scalesHorizontally = !this.testParamFlag(
      WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_FIXED,
      WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK,
    );
    let scalesVertically = !this.testParamFlag(
      WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_FIXED,
      WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK,
    );
    let delta;
    let scaleMode;
    let savedParam;
    let newX = this._x;
    let newY = this._y;
    let newWidth = this._modelWidth;
    let newHeight = this._modelHeight;
    if (scalesHorizontally || scalesVertically) {
      if (scalesHorizontally) {
        delta = width - lastParentWidth;
        scaleMode = this._param & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK;
        if (scaleMode == WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH) {
          newWidth += delta;
        } else {
          if (scaleMode == WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MOVE) {
            newX += delta;
          } else {
            if (scaleMode == WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER) {
              if (width < newWidth && this.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
                newX = 0;
              } else {
                newX = Math.floor(width / 2) - Math.floor(newWidth / 2);
              }
            }
          }
        }
      }
      if (scalesVertically) {
        delta = height - lastParentHeight;
        scaleMode = this._param & WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK;
        if (scaleMode == WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH) {
          newHeight += delta;
        } else {
          if (scaleMode == WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MOVE) {
            newY += delta;
          } else {
            if (scaleMode == WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER) {
              if (height < newHeight && this.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
                newY = 0;
              } else {
                newY = Math.floor(height / 2) - Math.floor(newHeight / 2);
              }
            }
          }
        }
      }
      savedParam = this._param;
      this._param &= ~(
        WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT |
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK |
        WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK
      );
      this.setRectangle(newX, newY, newWidth, newHeight);
      this._param = savedParam;
    } else {
      if (this.testParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT) && this._parent != null) {
        newX = newX < 0 ? 0 : newX;
        newY = newY < 0 ? 0 : newY;
        newX -= newX + newWidth > width ? newX + newWidth - width : 0;
        newY -= newY + newHeight > height ? newY + newHeight - height : 0;
        newWidth -= newX + newWidth > width ? newX + newWidth - width : 0;
        newHeight -= newY + newHeight > height ? newY + newHeight - height : 0;
        if (newX != this._x || newY != this._y || newWidth != this._modelWidth || newHeight != this._modelHeight) {
          savedParam = this._param;
          this._param &= ~(
            WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT |
            WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK |
            WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK
          );
          this.setRectangle(newX, newY, newWidth, newHeight);
          this._param = savedParam;
        }
      }
    }
  }
  isChildWindow() {
    return this._parent != this._context.getDesktopWindow();
  }
  destroy() {
    if (this._state == WindowState.WINDOW_STATE_DISPOSED) return true;
    this._state = WindowState.WINDOW_STATE_DISPOSED;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DESTROY, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DESTROYED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        this.dispose(),
        true);
  }
  minimize() {
    if (this._state & WindowState.WINDOW_STATE_LOCKED) return false;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_MINIMIZE, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_LOCKED, true),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_MINIMIZED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  maximize() {
    if (this._state & WindowState.WINDOW_STATE_LOCKED) return false;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_MAXIMIZE, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_LOCKED, true),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_MAXIMIZED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  restore() {
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESTORE, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_LOCKED, false),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESTORED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  activate() {
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_ACTIVATE, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_ACTIVE, true),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_ACTIVATED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  deactivate() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_ACTIVE)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DEACTIVATE, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_ACTIVE, false),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DEACTIVATED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  lock() {
    if (this.getStateFlag(WindowState.WINDOW_STATE_LOCKED)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_LOCK, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_LOCKED, true),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_LOCKED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  unlock() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_LOCKED)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNLOCK, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_LOCKED, false),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNLOCKED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  enable() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_DISABLED)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_ENABLE, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_DISABLED, false),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_ENABLED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  disable() {
    if (this.getStateFlag(WindowState.WINDOW_STATE_DISABLED)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DISABLE, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_DISABLED, true),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DISABLED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  focus() {
    if (this.getStateFlag(WindowState.WINDOW_STATE_FOCUSED)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_FOCUS, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_FOCUSED, true),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_FOCUSED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  unfocus() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_FOCUSED)) return true;
    let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNFOCUS, this, null);
    this.update(this, windowEvent);
    return windowEvent.isDefaultPrevented()
      ? (windowEvent.recycle(), false)
      : (windowEvent.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_FOCUSED, false),
        (windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNFOCUSED, this, null)),
        this.update(this, windowEvent),
        windowEvent.recycle(),
        true);
  }
  getChildUnderPoint(point) {
    if (this._visible) {
      let flashRectangle = new FlashRectangle();
      this.getMouseRegion(flashRectangle);
      let containsPoint = flashRectangle.containsPoint(point);
      let hit;
      let index = this.numChildren;
      if (containsPoint) {
        for (; index > 0; index--)
          if (
            ((hit = this.toWindowController(this._children[index - 1])?.getChildUnderPoint(point) ?? null), hit != null)
          )
            return hit;
      }
      if (this.validateGlobalPointIntersection(point, null)) return this;
    }
    return null;
  }
  groupChildrenUnderPoint(point, windows) {
    if (this._visible) {
      let unused;
      if (
        point.x >= this._x &&
        point.x < this._x + this._modelWidth &&
        point.y >= this._y &&
        point.y < this._y + this._modelHeight
      ) {
        windows.push(this);
        if (this._children) {
          point.offset(-this._x, -this._y);
          for (let child of this._children) this.toWindowController(child)?.groupChildrenUnderPoint(point, windows);
          point.offset(this._x, this._y);
        }
      } else if (!this._clipping && this._children) {
        point.offset(-this._x, -this._y);
        for (let child of this._children) this.toWindowController(child)?.groupChildrenUnderPoint(point, windows);
        point.offset(this._x, this._y);
      }
    }
  }
  groupParameterFilteredChildrenUnderPoint(point, windows, paramFilter = 0) {
    if (this._visible) {
      let unused;
      if (
        point.x >= this._x &&
        point.x < this._x + this._modelWidth &&
        point.y >= this._y &&
        point.y < this._y + this._modelHeight
      ) {
        if ((this._param & paramFilter) == paramFilter) {
          windows.push(this);
        }
        if (this._children) {
          point.offset(-this._x, -this._y);
          for (let child of this._children)
            this.toWindowController(child)?.groupParameterFilteredChildrenUnderPoint(point, windows, paramFilter);
          point.offset(this._x, this._y);
        }
      } else if (!this._clipping && this._children) {
        point.offset(-this._x, -this._y);
        for (let child of this._children)
          this.toWindowController(child)?.groupParameterFilteredChildrenUnderPoint(point, windows, paramFilter);
        point.offset(this._x, this._y);
      }
    }
  }
  addEventListener(type, callback, priority = 0) {
    if (!this._disposed) {
      if (!this._events) {
        this._events = new WindowEventDispatcher(this);
      }
      this._events.addEventListener(type, callback, priority);
    }
  }
  hasEventListener(type) {
    return this._disposed || !this._events ? false : this._events.hasEventListener(type);
  }
  removeEventListener(type, callback) {
    if (!this._disposed && this._events) {
      this._events.removeEventListener(type, callback);
    }
  }
  get children() {
    return this._children ?? [];
  }
  get numChildren() {
    return this._children ? this._children.length : 0;
  }
  populate(windows) {
    let hasGraphics = false;
    if (!this._children) {
      this._children = new Array();
    }
    for (let child of windows)
      if (child && child.parent != this) {
        this._children.push(child);
        child.parent = this;
        hasGraphics = hasGraphics || !!this.toWindowController(child)?.hasGraphicsContext();
      }
    if (this._graphicContextInitialized || hasGraphics) {
      this.setupGraphicsContext();
    }
  }
  addChild(windowModel) {
    let child = windowModel;
    if (child.parent != null) {
      child.parent.removeChild(child);
    }
    if (!this._children) {
      this._children = new Array();
    }
    this._children.push(child);
    child.parent = this;
    if (this._graphicContextInitialized || child.hasGraphicsContext()) {
      this.setupGraphicsContext();
      if (child.getGraphicContext(true).parent != this._graphics) {
        this._graphics?.addChildContext(child.getGraphicContext(true));
      }
    }
    let event = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_ADDED, this, windowModel);
    this.update(this, event);
    event.recycle();
    return windowModel;
  }
  addChildAt(windowModel, index) {
    let child = windowModel;
    if (child.parent != null) {
      child.parent.removeChild(child);
    }
    if (!this._children) {
      this._children = new Array();
    }
    this._children.splice(index, 0, child);
    child.parent = this;
    if (this._graphicContextInitialized || child.hasGraphicsContext()) {
      this.setupGraphicsContext();
      if (child.getGraphicContext(true).parent != this._graphics) {
        this._graphics?.addChildContextAt(child.getGraphicContext(true), index);
      }
    }
    let event = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_ADDED, this, windowModel);
    this.update(this, event);
    event.recycle();
    return windowModel;
  }
  getChildAt(index) {
    return this._children && index < this._children.length && index > -1 ? this._children[index] : null;
  }
  getChildByID(id) {
    if (this._children) {
      for (let child of this._children) if (child.id == id) return child;
    }
    return null;
  }
  getChildByName(name) {
    if (this._lookupCache?.has(name)) return this._lookupCache.get(name) ?? null;
    if (this._children) {
      for (let child of this._children)
        if (child.name == name) {
          if (this._lookupCache != null) {
            this._lookupCache.set(name, child);
          }
          return child;
        }
    }
    return null;
  }
  enableLookupCache() {
    if (this._lookupCache == null) {
      this._lookupCache = new Map();
    }
  }
  findChildByName(name) {
    if (this._lookupCache?.has(name)) return this._lookupCache.get(name) ?? null;
    let found;
    if (this._children) {
      for (let child of this._children)
        if (child.name == name) {
          if (this._lookupCache != null) {
            this._lookupCache.set(name, child);
          }
          return child;
        }
      for (let child of this._children)
        if (((found = child.findChildByName(name)), found)) {
          if (this._lookupCache != null) {
            this._lookupCache.set(name, found);
          }
          return found;
        }
    }
    return null;
  }
  getChildByTag(tag) {
    if (this._children) {
      for (let child of this._children) if ((child.tags ?? []).indexOf(tag) > -1) return child;
    }
    return null;
  }
  findChildByTag(tag) {
    if ((this._tags ?? []).indexOf(tag) > -1) return this;
    let found = this.getChildByTag(tag);
    if (found == null && this._children) {
      for (let child of this._children) if (((found = child.findChildByTag(tag)), found != null)) break;
    }
    return found;
  }
  windowIsChild(windowModel) {
    if (this == windowModel) return true;
    if (this._children) {
      for (let child of this._children) if (child.windowIsChild(windowModel)) return true;
    }
    return false;
  }
  getChildIndex(windowModel) {
    return this._children ? this._children.indexOf(windowModel) : -1;
  }
  removeChild(windowModel) {
    if (!this._children) return null;
    let index = this._children.indexOf(windowModel);
    if (index < 0) return null;
    this._children.splice(index, 1);
    windowModel.parent = null;
    let childHost = this.toGraphicContextHost(windowModel);
    if (childHost && childHost.hasGraphicsContext()) {
      this._graphics?.removeChildContext(childHost.getGraphicContext(true));
    }
    let event = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_REMOVED, this, windowModel);
    this.update(this, event);
    event.recycle();
    return windowModel;
  }
  removeChildAt(index) {
    let child = this.getChildAt(index);
    return child ? this.removeChild(child) : null;
  }
  setChildIndex(windowModel, newIndex) {
    if (!this._children) return;
    let index = this._children.indexOf(windowModel);
    if (index > -1 && newIndex != index) {
      this._children.splice(index, 1);
      this._children.splice(newIndex, 0, windowModel);
      let childController = windowModel;
      if (childController.hasGraphicsContext()) {
        this._graphics?.setChildContextIndex(
          childController.getGraphicContext(true),
          this.getChildIndex(childController),
        );
      }
    }
  }
  swapChildren(first, second) {
    if (this._children && first != null && second != null && first != second) {
      let firstIndex = this._children.indexOf(first);
      if (firstIndex < 0) return;
      let secondIndex = this._children.indexOf(second);
      if (secondIndex < 0) return;
      if (secondIndex < firstIndex) {
        let tempWindow = first;
        first = second;
        second = tempWindow;
        let tempIndex = firstIndex;
        firstIndex = secondIndex;
        secondIndex = tempIndex;
      }
      this._children.splice(secondIndex, 1);
      this._children.splice(firstIndex, 1);
      this._children.splice(firstIndex, 0, second);
      this._children.splice(secondIndex, 0, first);
      if (first.hasGraphicsContext() || second.hasGraphicsContext()) {
        this._graphics?.swapChildContexts(first.getGraphicContext(true), second.getGraphicContext(true));
      }
    }
  }
  swapChildrenAt(firstIndex, secondIndex) {
    if (this._children) {
      this.swapChildren(this._children[firstIndex], this._children[secondIndex]);
      this._graphics?.swapChildContextsAt(firstIndex, secondIndex);
    }
  }
  groupChildrenWithID(id, windows, depth = 0) {
    if (!this._children) return 0;
    let unused;
    let count = 0;
    for (let child of this._children) {
      if (child.id == id) {
        windows.push(child);
        count++;
      }
      if (depth > 0 || depth < 0) {
        depth--;
        count += this.toWindowController(child)?.groupChildrenWithID(id, windows, depth) ?? 0;
      }
    }
    return count;
  }
  groupChildrenWithTag(tag, windows, depth = 0) {
    if (!this._children) return 0;
    let unused;
    let count = 0;
    for (let child of this._children) {
      if ((child.tags ?? []).indexOf(tag) > -1) {
        windows.push(child);
        count++;
      }
      if (depth > 0 || depth < 0) {
        count += this.toWindowController(child)?.groupChildrenWithTag(tag, windows, depth - 1) ?? 0;
      }
    }
    return count;
  }
  findParentByName(name) {
    return this._name == name
      ? this
      : this._parent != null
        ? this._parent.name == name
          ? this._parent
          : this._parent.findParentByName(name)
        : null;
  }
  requiresOwnGraphicContext() {
    if (this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      let unused;
      if (this._children) {
        for (let child of this._children) if (this.toWindowController(child)?.requiresOwnGraphicContext()) return true;
      }
      return false;
    } else return true;
  }
  createProperty(key, value) {
    return this._propertyDefaults.get(key).withValue(value);
  }
  getDefaultProperty(key) {
    return this._propertyDefaults.get(key);
  }
  isEnabled() {
    return !this.getStateFlag(WindowState.WINDOW_STATE_DISABLED);
  }
  enableChildren(enabled, names) {
    for (let name of names) {
      let child = this.findChildByName(name);
      if (child != null) {
        if (enabled) {
          child.enable();
        } else {
          child.disable();
        }
      }
    }
  }
  activateChildren(activated, names) {
    for (let name of names) {
      let child = this.findChildByName(name);
      if (child != null) {
        if (activated) {
          child.activate();
        } else {
          child.deactivate();
        }
      }
    }
  }
  setVisibleChildren(visible, names) {
    for (let name of names) {
      let child = this.findChildByName(name);
      if (child != null) {
        child.visible = visible;
      }
    }
  }
  set immediateClickMode(immediateClickMode) {
    if (immediateClickMode != this._immediateClickMode) {
      this._immediateClickMode = immediateClickMode;
      let graphicContext = this.getGraphicContext(false);
      if (graphicContext) {
        if (this._immediateClickMode) {
          graphicContext.mouse = true;
          graphicContext.addEventListener?.(FlashMouseEvent.CLICK, this._immediateClickListener);
        } else {
          graphicContext.mouse = false;
          graphicContext.removeEventListener?.(FlashMouseEvent.CLICK, this._immediateClickListener);
        }
      }
    }
  }
  immediateClickHandler(event) {
    let mouseEvent = event;
    let flashPoint = new FlashPoint(mouseEvent.stageX, mouseEvent.stageY);
    let windows = [];
    for (this.desktop.groupChildrenUnderPoint(flashPoint, windows); windows.length > 0;) {
      let window = windows.pop();
      if (window == this) break;
      if (window && window.getParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR)) return;
    }
    this.getRelativeMousePosition(flashPoint);
    let clickEvent = WindowMouseEvent.allocate(
      WindowMouseEvent.CLICK,
      this,
      null,
      flashPoint.x,
      flashPoint.y,
      mouseEvent.stageX,
      mouseEvent.stageY,
      mouseEvent.altKey,
      mouseEvent.ctrlKey,
      mouseEvent.shiftKey,
      mouseEvent.buttonDown,
      mouseEvent.delta,
    );
    if (this._events) {
      this._events.dispatchEvent(clickEvent);
    }
    if (!clickEvent.isWindowOperationPrevented()) {
      let procedure = this.procedure;
      procedure?.(clickEvent, this);
    }
    event.stopImmediatePropagation();
    clickEvent.recycle();
  }
};
