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
  set x(e) {
    if (e != this._x) {
      this.setRectangle(e, this._y, this._modelWidth, this._modelHeight);
    }
  }
  set y(e) {
    if (e != this._y) {
      this.setRectangle(this._x, e, this._modelWidth, this._modelHeight);
    }
  }
  set id(e) {
    this._id = e;
  }
  set name(name) {
    this._name = name;
  }
  set width(e) {
    if (e != this._modelWidth) {
      this.setRectangle(this._x, this._y, e, this._modelHeight);
    }
  }
  set height(e) {
    if (e != this._modelHeight) {
      this.setRectangle(this._x, this._y, this._modelWidth, e);
    }
  }
  set position(e) {
    this.setRectangle(e.x, e.y, this._modelWidth, this._modelHeight);
  }
  set rectangle(e) {
    this.setRectangle(e.x, e.y, e.width, e.height);
  }
  set background(background) {
    this._background = background;
    this._fillColor = this._background ? this._fillColor | this._alphaColor : this._fillColor & 16777215;
    this._pixelHitTestEnabled = this._pixelHitTestEnabled || background;
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
  }
  set color(e) {
    this._alphaColor = e & 4278190080;
    this._fillColor = this._background ? e : e & 16777215;
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
  }
  set alpha(e) {
    this._alphaColor = e << 24;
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
      let t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, this, this);
      this.update(this, t);
      t.recycle();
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
  set mouseThreshold(e) {
    this._mouseThreshold = e > 255 ? 255 : e;
  }
  set ignoreMouseEvents(ignoreMouseEvents) {
    this._ignoreMouseEvents = ignoreMouseEvents;
  }
  set procedure(procedure) {
    this._procedure = procedure;
  }
  set filters(e) {
    if (this.hasGraphicsContext()) {
      this.getGraphicContext(true).filters = e;
    }
  }
  set debug(debug) {
    this._debug = debug;
  }
  set properties(e) {}
  set offsetX(offsetX) {
    this._offsetX = offsetX;
  }
  set offsetY(offsetY) {
    this._offsetY = offsetY;
  }
  set etching(e) {}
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
      let t = [];
      this.groupChildrenWithTag(WindowController.TAG_INTERNAL, t);
      let r = t.length;
      let a;
      for (; --r > -1;) {
        a = t[r];
        if ((a.tags ?? []).indexOf(WindowController.TAG_IGNORE_INHERITED_STYLE) == -1) {
          a.style = this._style;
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
      for (let s of this._children) s.parent = this;
    let parent2 = this._parent;
    let previousRectangle = this._previousRectangle ?? (this._previousRectangle = new FlashRectangle());
    let lastParentRectangle = this._lastParentRectangle ?? (this._lastParentRectangle = new FlashRectangle());
    if (this._parent != parent) {
      if (this._parent != null) {
        this._parent.removeChild(this);
      }
      this._parent = parent;
      let s;
      if (this._parent != null) {
        this._lastParentRectangle = this._parent.rectangle;
        previousRectangle.x = this._x;
        previousRectangle.y = this._y;
        previousRectangle.width = this._modelWidth;
        previousRectangle.height = this._modelHeight;
        s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this, this._parent);
        this.update(this, s);
      } else {
        lastParentRectangle.x = 0;
        lastParentRectangle.y = 0;
        lastParentRectangle.width = 0;
        lastParentRectangle.height = 0;
        s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this, parent2);
        this.update(this, s);
      }
      s.recycle();
    }
  }
  hasGraphicsContext() {
    return this._graphics != null || !this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
  }
  getGraphicContext(e) {
    if (e && !this._graphics) {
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
      let e = 0;
      for (let t of this._children) {
        let r = t;
        this._graphics.addChildContextAt(r.getGraphicContext(true), e++);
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
  _immediateClickListener = __name((e) => this.immediateClickHandler(e), "_immediateClickListener");
  toWindowController(e) {
    return e;
  }
  toGraphicContextHost(e) {
    return e;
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
  constructWindow(e, t, r, a, s, o, parent, procedure = null, properties = null, l = null, b = 0, _ = "") {
    if (this._windowConstructed || this._disposed) return;
    this._windowConstructed = true;
    let layoutByTypeAndStyle = s.getWindowFactory().getLayoutByTypeAndStyle(t, r);
    let p =
      o ??
      new FlashRectangle(
        0,
        0,
        layoutByTypeAndStyle ? Number(layoutByTypeAndStyle.attribute("width")) : 10,
        layoutByTypeAndStyle ? Number(layoutByTypeAndStyle.attribute("height")) : 10,
      );
    let propertyDefaults = s.getWindowFactory().getThemeManager().getPropertyDefaults(r);
    this.constructModel(b, e, t, r, a, s, p, l, _);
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
      s.getWindowParser().parseAndConstruct(layoutByTypeAndStyle, this, null);
      let param = this._param;
      this._param &= ~WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT;
      this.setRectangle(p.x, p.y, p.width, p.height);
      this._param = param;
      this._previousRectangle.x = p.x;
      this._previousRectangle.y = p.y;
      this._previousRectangle.width = p.width;
      this._previousRectangle.height = p.height;
    }
    let defaultsByTypeAndStyle = s.getWindowFactory().getDefaultsByTypeAndStyle(t, r);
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
    let e = this.constructor;
    let t = new e();
    t.constructWindow(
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
    t._mouseThreshold = this._mouseThreshold;
    t._ignoreMouseEvents = this._ignoreMouseEvents;
    t._pixelHitTestEnabled = this._pixelHitTestEnabled;
    t._debug = this._debug;
    t._lastParentRectangle = this._lastParentRectangle.clone();
    t._hCenterRem2 = this._hCenterRem2;
    t._x = this._x;
    t._y = this._y;
    t._modelWidth = this._modelWidth;
    t._modelHeight = this._modelHeight;
    t._initialRectangle = this._initialRectangle.clone();
    t._previousRectangle = this._previousRectangle.clone();
    t._minimizedRectangle = this._minimizedRectangle ? this._minimizedRectangle.clone() : null;
    t._maximizedRectangle = this._maximizedRectangle ? this._maximizedRectangle.clone() : null;
    t._rectLimits = this._rectLimits ? this._rectLimits.clone(t) : null;
    t._context = this._context;
    t._fillColor = this._fillColor;
    t._alphaColor = this._alphaColor;
    t.clipping = this._clipping;
    t._visible = this._visible;
    t._blend = this._blend;
    if (t._graphics && !t.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      t._graphics.blend = this._blend;
    }
    t._param = this._param;
    t._state = this._state;
    t._name = this._name;
    t._id = this._id;
    t.caption = this._caption;
    t.background = this._background;
    this.cloneChildWindows(t);
    return t;
  }
  cloneChildWindows(windowController) {
    let t;
    if (this._children)
      for (let r of this._children)
        if ((r.tags ?? []).indexOf(WindowController.TAG_EXCLUDE) == -1) {
          windowController.addChild(r.clone());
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
          let e = this._children.pop();
          if (e && "dispose" in e) {
            e.dispose();
          }
        }
      this._children = null;
      if (this.parent) {
        this.parent = null;
      }
      if (this._events) {
        let e = WindowDisposeEvent.allocate(this);
        this._events.dispatchEvent(e);
        e.recycle();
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
  invalidate(e = null) {
    this._context.invalidate(this, e, WindowRedrawFlag.REDRAW);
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
  setRectangle(e, t, modelWidth, modelHeight) {
    e = Math.trunc(e);
    t = Math.trunc(t);
    modelWidth = Math.trunc(modelWidth);
    modelHeight = Math.trunc(modelHeight);
    if (this._rectLimits) {
      modelHeight = Math.max(this._rectLimits.minHeight, modelHeight);
      modelHeight = Math.min(this._rectLimits.maxHeight, modelHeight);
      modelWidth = Math.max(this._rectLimits.minWidth, modelWidth);
      modelWidth = Math.min(this._rectLimits.maxWidth, modelWidth);
    }
    let s = e != this._x;
    let o = modelWidth != this._modelWidth;
    let d = e != this._x || t != this._y;
    let c = o || modelHeight != this._modelHeight;
    let f;
    let l = this._hCenterRem2;
    let b = false;
    let _ = e;
    if (c && !d) {
      f = this._param & WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_HORIZONTAL_MASK;
      if (o)
        if (f == WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_CENTER) {
          let u = l - (modelWidth - this._modelWidth);
          let p = Math.trunc(u / 2);
          e += p;
          l = u - p * 2;
          b = true;
          _ = e;
          d = e != this._x || t != this._y;
        } else if (f == WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_RIGHT) {
          e -= modelWidth - this._modelWidth;
          d = true;
        }
      f = this._param & WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_VERTICAL_MASK;
      if (f == WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_MIDDLE) {
        t -= (modelHeight - this._modelHeight) / 2;
        d = true;
      } else {
        if (f == WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_BOTTOM) {
          t -= modelHeight - this._modelHeight;
          d = true;
        }
      }
    }
    e = Math.trunc(e);
    t = Math.trunc(t);
    if (
      this.testParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT) &&
      this._parent != null &&
      this._parent.name != contextSubstituteParentName
    ) {
      e = e < 0 ? 0 : e;
      t = t < 0 ? 0 : t;
      if (d) {
        e -= e + modelWidth > this._parent.width ? e + modelWidth - this._parent.width : 0;
        t -= t + modelHeight > this._parent.height ? t + modelHeight - this._parent.height : 0;
        d = e != this._x || t != this._y;
      } else {
        modelWidth -= e + modelWidth > this._parent.width ? e + modelWidth - this._parent.width : 0;
        modelHeight -= t + modelHeight > this._parent.height ? t + modelHeight - this._parent.height : 0;
        c = modelWidth != this._modelWidth || modelHeight != this._modelHeight;
      }
    }
    if (d || c) {
      let u;
      if (d) {
        u = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RELOCATE, this, null, true);
        this.update(this, u);
        if (u.isWindowOperationPrevented()) {
          d = false;
        }
        u.recycle();
      }
      if (c) {
        u = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZE, this, null, true);
        this.update(this, u);
        if (u.isWindowOperationPrevented()) {
          c = false;
        }
        u.recycle();
      }
      if (s && (d || c)) {
        this._hCenterRem2 = 0;
      } else {
        if (o && c) {
          this._hCenterRem2 = b && (!d || e == _) ? l : 0;
        }
      }
      if (d) {
        this._previousRectangle.x = this._x;
        this._previousRectangle.y = this._y;
        this._previousRectangle.width = this._modelWidth;
        this._previousRectangle.height = this._modelHeight;
        this._x = e;
        this._y = t;
      }
      if (c) {
        this._previousRectangle.width = this._modelWidth;
        this._previousRectangle.height = this._modelHeight;
        this._modelWidth = modelWidth;
        this._modelHeight = modelHeight;
      }
      if (d) {
        u = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RELOCATED, this, null);
        this.update(this, u);
        u.recycle();
      }
      if (c) {
        u = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZED, this, null);
        this.update(this, u);
        u.recycle();
      }
    }
  }
  getRegionProperties(e = null, t = null, r = null, a = null) {
    if (e != null) {
      e.x = this._x;
      e.y = this._y;
      e.width = this._modelWidth;
      e.height = this._modelHeight;
    }
    if (t != null) {
      t.x = this._previousRectangle.x;
      t.y = this._previousRectangle.y;
      t.width = this._previousRectangle.width;
      t.height = this._previousRectangle.height;
    }
    if (r != null && this._minimizedRectangle != null) {
      r.x = this._minimizedRectangle.x;
      r.y = this._minimizedRectangle.y;
      r.width = this._minimizedRectangle.width;
      r.height = this._minimizedRectangle.height;
    }
    if (a != null && this._maximizedRectangle != null) {
      a.x = this._maximizedRectangle.x;
      a.y = this._maximizedRectangle.y;
      a.width = this._maximizedRectangle.width;
      a.height = this._maximizedRectangle.height;
    }
  }
  setRegionProperties(e = null, t = null, r = null) {
    if (r != null) {
      if (r.width < 0 || r.height < 0) throw new Error("Invalid rectangle; maximized size can't be less than zero!");
      if (this._maximizedRectangle == null) {
        this._maximizedRectangle = new FlashRectangle();
      }
      this._maximizedRectangle.x = r.x;
      this._maximizedRectangle.y = r.y;
      this._maximizedRectangle.width = r.width;
      this._maximizedRectangle.height = r.height;
    }
    if (t != null) {
      if (t.width < 0 || t.height < 0) throw new Error("Invalid rectangle; minimized size can't be less than zero!");
      if (this._minimizedRectangle == null) {
        this._minimizedRectangle = new FlashRectangle();
      }
      this._minimizedRectangle.x = t.x;
      this._minimizedRectangle.y = t.y;
      this._minimizedRectangle.width = t.width;
      this._minimizedRectangle.height = t.height;
    }
    if (r != null && t != null && (r.width < t.width || r.height < t.height))
      throw (
        (r.width = t.width),
        (r.height = t.height),
        new Error("Maximized rectangle can't be smaller than minimized rectangle!")
      );
    if (e != null) {
      this.setRectangle(e.x, e.y, e.width, e.height);
    }
  }
  buildFromXML(e, map = null) {
    return this._context.getWindowParser().parseAndConstruct(e, this, map) != null;
  }
  fetchDrawBuffer() {
    return this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)
      ? this._parent != null
        ? this._parent.fetchDrawBuffer()
        : null
      : this.getGraphicContext(true).fetchDrawBuffer();
  }
  getDrawRegion(e) {
    if (this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      if (this._parent != null) {
        this._parent.getDrawRegion(e);
        e.x += this._x;
        e.y += this._y;
        e.width = this._modelWidth;
        e.height = this._modelHeight;
      } else {
        e.x = 0;
        e.y = 0;
        e.width = 0;
        e.height = 0;
      }
    } else {
      e.x = 0;
      e.y = 0;
      e.width = this._modelWidth;
      e.height = this._modelHeight;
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
    let r;
    let a;
    if (windowEvent instanceof WindowMouseEvent)
      switch (windowEvent.type) {
        case WindowMouseEvent.DOWN:
          if (this.activate() && windowEvent.cancelable) {
            windowEvent.preventDefault();
          }
          if (this.disposed) return true;
          this.setStateFlag(WindowState.WINDOW_STATE_PRESSED, true);
          a = this._context.getWindowServices().getMouseListenerService();
          a.begin(this);
          a.eventTypes.push(WindowMouseEvent.UP);
          a.areaLimit = MouseListenerType.AREA_LIMIT_OUTSIDE;
          if (this.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TRIGGER))
            for (r = this; r != null;) {
              if (r.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TARGET)) {
                this._context.getWindowServices().getMouseDraggingService().begin(r);
                break;
              }
              r = r.parent;
            }
          if ((this._param & WindowParam.WINDOW_PARAM_MOUSE_SCALING_TRIGGER_MASK) > 0)
            for (r = this; r != null;) {
              if (r.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET)) {
                this._context
                  .getWindowServices()
                  .getMouseScalingService()
                  .begin(r, this._param & WindowParam.WINDOW_PARAM_MOUSE_SCALING_TRIGGER_MASK);
                break;
              }
              r = r.parent;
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
      let s;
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
            (s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this, null)),
            this.notifyChildren(s),
            s.recycle(),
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
            s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this._parent, this);
            this._parent.update(this, s);
            s.recycle();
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
            s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_PARENT_RELOCATED, this, null);
            this.notifyChildren(s);
            s.recycle();
            if (this._parent != null) {
              s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, this._parent, this);
              this._parent.update(this, s);
              s.recycle();
            }
          }
          break;
        case WindowEvent.WINDOW_EVENT_ACTIVATED:
          if (windowController == this) {
            s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_PARENT_ACTIVATED, this, null);
            this.notifyChildren(s);
            s.recycle();
            if (this._parent != null) {
              s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED, this._parent, this);
              this._parent.update(this, s);
              s.recycle();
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
            s = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, this._parent, this);
            this._parent.update(this, s);
            s.recycle();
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
      for (let e of this._children) this.toWindowController(e)?.invalidateOwnGraphicContextDescendants();
  }
  renderDynamicStyle() {
    if (this._dynamicStyle == "") return;
    if (!this._cachedDynamicStyle || this._cachedDynamicStyle.name != this._dynamicStyle) {
      this._cachedDynamicStyle = DynamicStyleManager.getStyle(this._dynamicStyle);
    }
    let e;
    if (this.getStateFlag(WindowState.WINDOW_STATE_DISABLED)) {
      e = WindowState.WINDOW_STATE_DISABLED;
    } else {
      if (this.getStateFlag(WindowState.WINDOW_STATE_PRESSED)) {
        e = WindowState.WINDOW_STATE_PRESSED;
      } else {
        if (this.getStateFlag(WindowState.WINDOW_STATE_HOVERING)) {
          e = WindowState.WINDOW_STATE_HOVERING;
        } else {
          e = WindowState.WINDOW_STATE_DEFAULT;
        }
      }
    }
    this.applyDynamicStyleByState(this, this._cachedDynamicStyle, e);
    if (this._children) {
      this.recursivelyUpdateChildrensDynamicStyles(this._children, e);
    }
  }
  applyDynamicStyleByState(windowController, dynamicStyle, r) {
    let styleByWindowState = dynamicStyle.getStyleByWindowState(r);
    windowController.offsetX = styleByWindowState.offsetX ?? 0;
    windowController.offsetY = styleByWindowState.offsetY ?? 0;
    if (windowController.hasGraphicsContext()) {
      windowController._graphics.getDisplayObject().transform.colorTransform = dynamicStyle.getColorTransform(r);
    } else {
      windowController._dynamicStyleColor = dynamicStyle.getColorTransform(r);
      windowController.invalidate();
    }
    if (styleByWindowState.etchingPoint) {
      let s = [
        styleByWindowState.etchingColor ?? 0,
        styleByWindowState.etchingPoint[0],
        styleByWindowState.etchingPoint[1],
      ];
      windowController.etching = s;
      windowController.invalidate();
    } else {
      windowController.etching = [0, 0, 1];
      windowController.invalidate();
    }
  }
  recursivelyUpdateChildrensDynamicStyles(e, t) {
    for (let r of e) {
      let a = r;
      let childStyle = this._cachedDynamicStyle.getChildStyle(a);
      if (childStyle) {
        this.applyDynamicStyleByState(a, childStyle, t);
      }
      if (a._children) {
        this.recursivelyUpdateChildrensDynamicStyles(a._children, t);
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
  nullEventProc(...e) {}
  notifyChildren(windowEvent) {
    if (this._children) for (let t of this._children) t.update(this, windowEvent);
  }
  convertPointFromGlobalToLocalSpace(e) {
    let t = e.x;
    let r = e.y;
    if (this._parent == null) {
      e.x = this._x;
      e.y = this._y;
    } else {
      this._parent.getGlobalPosition(e);
      e.x += this._x;
      e.y += this._y;
    }
    e.x = t - e.x;
    e.y = r - e.y;
  }
  convertPointFromLocalToGlobalSpace(e) {
    let t = e.x;
    let r = e.y;
    if (this._parent == null) {
      e.x = this._x;
      e.y = this._y;
    } else {
      this._parent.getGlobalPosition(e);
      e.x += this._x;
      e.y += this._y;
    }
    e.x += t;
    e.y += r;
  }
  getRelativeMousePosition(e) {
    this.getGlobalPosition(e);
    e.x = this._context.getDesktopWindow().mouseX - e.x;
    e.y = this._context.getDesktopWindow().mouseY - e.y;
  }
  getAbsoluteMousePosition(e) {
    e.x = this._context.getDesktopWindow().mouseX;
    e.y = this._context.getDesktopWindow().mouseY;
  }
  getLocalPosition(e) {
    e.x = this._x;
    e.y = this._y;
  }
  getLocalRectangle(e) {
    e.x = this._x;
    e.y = this._y;
    e.width = this._modelWidth;
    e.height = this._modelHeight;
  }
  hitTestLocalPoint(e) {
    return e.x >= this._x && e.x < this._x + this._modelWidth && e.y >= this._y && e.y < this._y + this._modelHeight;
  }
  hitTestLocalRectangle(e) {
    return this.rectangle.intersects(e);
  }
  validateLocalPointIntersection(e, bitmapData) {
    return this.testLocalPointHitAgainstAlpha(e, bitmapData, this._mouseThreshold);
  }
  get ignoreMouseEvents() {
    return this._ignoreMouseEvents;
  }
  getGlobalPosition(e) {
    if (this._parent != null) {
      this._parent.getGlobalPosition(e);
      e.x += this._x;
      e.y += this._y;
    } else {
      e.x = this._x;
      e.y = this._y;
    }
  }
  setGlobalPosition(e) {
    let flashPoint = new FlashPoint();
    if (this._parent != null) {
      this._parent.getGlobalPosition(flashPoint);
      flashPoint.x += this._x;
      flashPoint.y += this._y;
    } else {
      flashPoint.x = this._x;
      flashPoint.y = this._y;
    }
    this.x += e.x - flashPoint.x;
    this.y += e.y - flashPoint.y;
  }
  getGlobalRectangle(e) {
    if (this._parent != null) {
      this._parent.getGlobalRectangle(e);
      e.x += this._x;
      e.y += this._y;
    } else {
      e.x = this._x;
      e.y = this._y;
    }
    e.width = this._modelWidth;
    e.height = this._modelHeight;
  }
  setGlobalRectangle(e) {
    let flashPoint = new FlashPoint();
    if (this._parent != null) {
      this._parent.getGlobalPosition(flashPoint);
      flashPoint.x += this._x;
      flashPoint.y += this._y;
    } else {
      flashPoint.x = this._x;
      flashPoint.y = this._y;
    }
    this.setRectangle(this.x + (e.x - flashPoint.x), this.y + (e.y - flashPoint.y), e.width, e.height);
  }
  hitTestGlobalPoint(e) {
    let flashRectangle = new FlashRectangle();
    this.getGlobalRectangle(flashRectangle);
    return flashRectangle.containsPoint(e);
  }
  hitTestGlobalRectangle(e) {
    let flashRectangle = new FlashRectangle();
    this.getGlobalRectangle(flashRectangle);
    return flashRectangle.intersects(e);
  }
  validateGlobalPointIntersection(e, bitmapData) {
    let flashPoint = new FlashPoint();
    this.getGlobalPosition(flashPoint);
    flashPoint.x = e.x - flashPoint.x;
    flashPoint.y = e.y - flashPoint.y;
    return this.testLocalPointHitAgainstAlpha(flashPoint, bitmapData, this._mouseThreshold);
  }
  getMouseRegion(e) {
    this.getGlobalRectangle(e);
    if (e.width < 0) {
      e.width = 0;
    }
    if (e.height < 0) {
      e.height = 0;
    }
    if (this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      let flashRectangle = new FlashRectangle();
      this._parent?.getMouseRegion(flashRectangle);
      if (e.left < flashRectangle.left) {
        e.left = flashRectangle.left;
      }
      if (e.top < flashRectangle.top) {
        e.top = flashRectangle.top;
      }
      if (e.right > flashRectangle.right) {
        e.right = flashRectangle.right;
      }
      if (e.bottom > flashRectangle.bottom) {
        e.bottom = flashRectangle.bottom;
      }
    }
  }
  static calculateMouseRegion(windowController, t) {
    let flashRectangle = new FlashRectangle();
    windowController.getGlobalRectangle(flashRectangle);
    let numChildren = windowController.numChildren;
    let s = flashRectangle.x;
    let o = flashRectangle.y;
    t.left = s < t.left ? s : t.left;
    t.top = o < t.top ? o : t.top;
    t.right = flashRectangle.right > t.right ? flashRectangle.right : t.right;
    t.bottom = flashRectangle.bottom > t.bottom ? flashRectangle.bottom : t.bottom;
    for (let i = 0; i < numChildren; i++) WindowController.calculateMouseRegion(windowController.getChildAt(i), t);
  }
  static _POINT_ZERO = new FlashPoint();
  testLocalPointHitAgainstAlpha(e, bitmapData, r) {
    let a = false;
    let s;
    if (this._modelWidth < 1 || this._modelHeight < 1) return false;
    if (this._pixelHitTestEnabled && this._mouseThreshold > 0) {
      if (this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
        a = bitmapData != null ? bitmapData.hitTest(WindowController._POINT_ZERO, r, e) : false;
      } else {
        if (e.x <= this._modelWidth && e.y <= this._modelHeight) {
          s = this.getGraphicContext(true).fetchDrawBuffer();
          if (s != null) {
            a = s.hitTest(WindowController._POINT_ZERO, r, e);
          }
        }
      }
    } else return this.isInWindowBounds(e);
    return a;
  }
  isInWindowBounds(e) {
    return e.x >= 0 && e.x < this._modelWidth && e.y >= 0 && e.y < this._modelHeight;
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
  offset(e, t) {
    this.setRectangle(this._x + e, this._y + t, this._modelWidth, this._modelHeight);
  }
  scale(e, t) {
    this.setRectangle(this._x, this._y, this._modelWidth + e, this._modelHeight + t);
  }
  static expandToAccommodateChild(windowController, windowModel) {
    let r = 0;
    let a = 0;
    let s = windowController.width;
    let o = windowController.height;
    let d = false;
    if (windowModel.x < 0) {
      r = windowModel.x;
      s -= r;
      windowModel.x = 0;
      d = true;
    }
    if (windowModel.right > s) {
      s = windowModel.x + windowModel.width;
      d = true;
    }
    if (windowModel.y < 0) {
      a = windowModel.y;
      o -= a;
      windowModel.y = 0;
      d = true;
    }
    if (windowModel.bottom > o) {
      o = windowModel.y + windowModel.height;
      d = true;
    }
    if (d) {
      let c =
        windowController.param &
        (WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN |
          WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN);
      if (c) {
        windowController.setParamFlag(c, false);
      }
      windowController.setRectangle(windowController.x + r, windowController.y + a, s, o);
      if (a != 0 || r != 0) {
        let f;
        let numChildren = windowController.numChildren;
        for (f = 0; f < numChildren; f++) windowController.getChildAt(f)?.offset(-r, -a);
      }
      if (c) {
        windowController.setParamFlag(c, true);
      }
    }
  }
  scaleToAccommodateChildren() {
    if (!this._children) return;
    let e;
    let t = 0;
    let r = 0;
    let a = 0;
    let s = 0;
    let o = false;
    let d =
      this.param &
      (WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN |
        WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN);
    for (let c of this._children) {
      if (c.visible && c.x < t) {
        a -= c.x - t;
        t = c.x;
        o = true;
      }
      if (c.visible && c.x + c.width > a) {
        a = c.x + c.width;
        o = true;
      }
      if (c.visible && c.y < r) {
        s -= c.y - r;
        r = c.y;
        o = true;
      }
      if (c.visible && c.y + c.height > s) {
        s = c.y + c.height;
        o = true;
      }
    }
    if (o) {
      let c = [];
      let f;
      for (let l of this._children) {
        f =
          l.param &
          (WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK |
            WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK);
        l.setParamFlag(f, false);
        c.push(f);
      }
      if (d) {
        this.setParamFlag(d, false);
      }
      this.setRectangle(this._x + t, this._y + r, a, s);
      for (let l of this._children) {
        l.offset(-t, -r);
        l.setParamFlag(c.shift() ?? 0, true);
      }
      if (d) {
        this.setParamFlag(d, true);
      }
    }
  }
  static resizeToAccommodateChildren(windowController) {
    let t;
    let r = 0;
    let a = 0;
    let s = Number.MIN_SAFE_INTEGER;
    let o = Number.MIN_SAFE_INTEGER;
    let d;
    let c = false;
    let numChildren = windowController.numChildren;
    for (t = 0; t < numChildren; t++) {
      d = windowController.getChildAt(t);
      if (d && d.visible && d.x + d.width > s) {
        s = d.x + d.width;
        c = true;
      }
      if (d && d.visible && d.y + d.height > o) {
        o = d.y + d.height;
        c = true;
      }
    }
    if (c) {
      let l =
        windowController.param &
        (WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN |
          WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN);
      if (l) {
        windowController.setParamFlag(l, false);
      }
      if (r != 0 || a != 0)
        for (t = 0; t < numChildren; t++) {
          d = windowController.getChildAt(t);
          let b = d.testParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT);
          if (b) {
            d.setParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT, false);
          }
          d.offset(-r, -a);
          if (b) {
            d.setParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT, true);
          }
        }
      windowController.width = s;
      windowController.height = o;
      if (l) {
        windowController.setParamFlag(l, true);
      }
    }
  }
  getStateFlag(e) {
    return (this._state & e) != 0;
  }
  setStateFlag(e, t = true) {
    let state = this._state;
    this._state = t ? (this._state |= e) : (this._state &= ~e);
    if (this._state != state) {
      this.renderDynamicStyle();
      this._context.invalidate(this, null, WindowRedrawFlag.STATE);
    }
  }
  getStyleFlag(e) {
    return (this._style & e) != 0;
  }
  setStyleFlag(e, t = true) {
    let style = this._style;
    this._style = t ? (this._style |= e) : (this._style &= ~e);
    if (this._style != style) {
      let a = [];
      this.groupChildrenWithTag(WindowController.TAG_INTERNAL, a);
      let s = a.length;
      let o;
      for (; --s > -1;) {
        o = a[s];
        if ((o.tags ?? []).indexOf(WindowController.TAG_IGNORE_INHERITED_STYLE) == -1) {
          o.style = this._style;
        }
      }
      this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
    }
  }
  getParamFlag(e) {
    return (this._param & e) != 0;
  }
  setParamFlag(e, t = true) {
    let param = this._param;
    this._param = t ? (this._param |= e) : (this._param &= ~e);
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
    let width2 = this._lastParentRectangle.width ?? 0;
    let height2 = this._lastParentRectangle.height ?? 0;
    let s = !this.testParamFlag(
      WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_FIXED,
      WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK,
    );
    let o = !this.testParamFlag(
      WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_FIXED,
      WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK,
    );
    let d;
    let c;
    let f;
    let l = this._x;
    let b = this._y;
    let _ = this._modelWidth;
    let u = this._modelHeight;
    if (s || o) {
      if (s) {
        d = width - width2;
        c = this._param & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK;
        if (c == WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH) {
          _ += d;
        } else {
          if (c == WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MOVE) {
            l += d;
          } else {
            if (c == WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER) {
              if (width < _ && this.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
                l = 0;
              } else {
                l = Math.floor(width / 2) - Math.floor(_ / 2);
              }
            }
          }
        }
      }
      if (o) {
        d = height - height2;
        c = this._param & WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK;
        if (c == WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH) {
          u += d;
        } else {
          if (c == WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MOVE) {
            b += d;
          } else {
            if (c == WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER) {
              if (height < u && this.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
                b = 0;
              } else {
                b = Math.floor(height / 2) - Math.floor(u / 2);
              }
            }
          }
        }
      }
      f = this._param;
      this._param &= ~(
        WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT |
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK |
        WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK
      );
      this.setRectangle(l, b, _, u);
      this._param = f;
    } else {
      if (this.testParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT) && this._parent != null) {
        l = l < 0 ? 0 : l;
        b = b < 0 ? 0 : b;
        l -= l + _ > width ? l + _ - width : 0;
        b -= b + u > height ? b + u - height : 0;
        _ -= l + _ > width ? l + _ - width : 0;
        u -= b + u > height ? b + u - height : 0;
        if (l != this._x || b != this._y || _ != this._modelWidth || u != this._modelHeight) {
          f = this._param;
          this._param &= ~(
            WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT |
            WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK |
            WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK
          );
          this.setRectangle(l, b, _, u);
          this._param = f;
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
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DESTROY, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DESTROYED, this, null)),
        this.update(this, e),
        e.recycle(),
        this.dispose(),
        true);
  }
  minimize() {
    if (this._state & WindowState.WINDOW_STATE_LOCKED) return false;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_MINIMIZE, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_LOCKED, true),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_MINIMIZED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  maximize() {
    if (this._state & WindowState.WINDOW_STATE_LOCKED) return false;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_MAXIMIZE, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_LOCKED, true),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_MAXIMIZED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  restore() {
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESTORE, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_LOCKED, false),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESTORED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  activate() {
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_ACTIVATE, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_ACTIVE, true),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_ACTIVATED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  deactivate() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_ACTIVE)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DEACTIVATE, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_ACTIVE, false),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DEACTIVATED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  lock() {
    if (this.getStateFlag(WindowState.WINDOW_STATE_LOCKED)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_LOCK, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_LOCKED, true),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_LOCKED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  unlock() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_LOCKED)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNLOCK, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_LOCKED, false),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNLOCKED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  enable() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_DISABLED)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_ENABLE, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_DISABLED, false),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_ENABLED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  disable() {
    if (this.getStateFlag(WindowState.WINDOW_STATE_DISABLED)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DISABLE, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_DISABLED, true),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_DISABLED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  focus() {
    if (this.getStateFlag(WindowState.WINDOW_STATE_FOCUSED)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_FOCUS, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_FOCUSED, true),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_FOCUSED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  unfocus() {
    if (!this.getStateFlag(WindowState.WINDOW_STATE_FOCUSED)) return true;
    let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNFOCUS, this, null);
    this.update(this, e);
    return e.isDefaultPrevented()
      ? (e.recycle(), false)
      : (e.recycle(),
        this.setStateFlag(WindowState.WINDOW_STATE_FOCUSED, false),
        (e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_UNFOCUSED, this, null)),
        this.update(this, e),
        e.recycle(),
        true);
  }
  getChildUnderPoint(e) {
    if (this._visible) {
      let flashRectangle = new FlashRectangle();
      this.getMouseRegion(flashRectangle);
      let r = flashRectangle.containsPoint(e);
      let a;
      let s = this.numChildren;
      if (r) {
        for (; s > 0; s--)
          if (((a = this.toWindowController(this._children[s - 1])?.getChildUnderPoint(e) ?? null), a != null))
            return a;
      }
      if (this.validateGlobalPointIntersection(e, null)) return this;
    }
    return null;
  }
  groupChildrenUnderPoint(e, t) {
    if (this._visible) {
      let r;
      if (e.x >= this._x && e.x < this._x + this._modelWidth && e.y >= this._y && e.y < this._y + this._modelHeight) {
        t.push(this);
        if (this._children) {
          e.offset(-this._x, -this._y);
          for (let a of this._children) this.toWindowController(a)?.groupChildrenUnderPoint(e, t);
          e.offset(this._x, this._y);
        }
      } else if (!this._clipping && this._children) {
        e.offset(-this._x, -this._y);
        for (let a of this._children) this.toWindowController(a)?.groupChildrenUnderPoint(e, t);
        e.offset(this._x, this._y);
      }
    }
  }
  groupParameterFilteredChildrenUnderPoint(e, t, r = 0) {
    if (this._visible) {
      let a;
      if (e.x >= this._x && e.x < this._x + this._modelWidth && e.y >= this._y && e.y < this._y + this._modelHeight) {
        if ((this._param & r) == r) {
          t.push(this);
        }
        if (this._children) {
          e.offset(-this._x, -this._y);
          for (let s of this._children) this.toWindowController(s)?.groupParameterFilteredChildrenUnderPoint(e, t, r);
          e.offset(this._x, this._y);
        }
      } else if (!this._clipping && this._children) {
        e.offset(-this._x, -this._y);
        for (let s of this._children) this.toWindowController(s)?.groupParameterFilteredChildrenUnderPoint(e, t, r);
        e.offset(this._x, this._y);
      }
    }
  }
  addEventListener(e, callback, r = 0) {
    if (!this._disposed) {
      if (!this._events) {
        this._events = new WindowEventDispatcher(this);
      }
      this._events.addEventListener(e, callback, r);
    }
  }
  hasEventListener(e) {
    return this._disposed || !this._events ? false : this._events.hasEventListener(e);
  }
  removeEventListener(e, callback) {
    if (!this._disposed && this._events) {
      this._events.removeEventListener(e, callback);
    }
  }
  get children() {
    return this._children ?? [];
  }
  get numChildren() {
    return this._children ? this._children.length : 0;
  }
  populate(e) {
    let t = false;
    if (!this._children) {
      this._children = new Array();
    }
    for (let r of e)
      if (r && r.parent != this) {
        this._children.push(r);
        r.parent = this;
        t = t || !!this.toWindowController(r)?.hasGraphicsContext();
      }
    if (this._graphicContextInitialized || t) {
      this.setupGraphicsContext();
    }
  }
  addChild(windowModel) {
    let t = windowModel;
    if (t.parent != null) {
      t.parent.removeChild(t);
    }
    if (!this._children) {
      this._children = new Array();
    }
    this._children.push(t);
    t.parent = this;
    if (this._graphicContextInitialized || t.hasGraphicsContext()) {
      this.setupGraphicsContext();
      if (t.getGraphicContext(true).parent != this._graphics) {
        this._graphics?.addChildContext(t.getGraphicContext(true));
      }
    }
    let r = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_ADDED, this, windowModel);
    this.update(this, r);
    r.recycle();
    return windowModel;
  }
  addChildAt(windowModel, t) {
    let r = windowModel;
    if (r.parent != null) {
      r.parent.removeChild(r);
    }
    if (!this._children) {
      this._children = new Array();
    }
    this._children.splice(t, 0, r);
    r.parent = this;
    if (this._graphicContextInitialized || r.hasGraphicsContext()) {
      this.setupGraphicsContext();
      if (r.getGraphicContext(true).parent != this._graphics) {
        this._graphics?.addChildContextAt(r.getGraphicContext(true), t);
      }
    }
    let a = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_ADDED, this, windowModel);
    this.update(this, a);
    a.recycle();
    return windowModel;
  }
  getChildAt(e) {
    return this._children && e < this._children.length && e > -1 ? this._children[e] : null;
  }
  getChildByID(e) {
    if (this._children) {
      for (let t of this._children) if (t.id == e) return t;
    }
    return null;
  }
  getChildByName(e) {
    if (this._lookupCache?.has(e)) return this._lookupCache.get(e) ?? null;
    if (this._children) {
      for (let t of this._children)
        if (t.name == e) {
          if (this._lookupCache != null) {
            this._lookupCache.set(e, t);
          }
          return t;
        }
    }
    return null;
  }
  enableLookupCache() {
    if (this._lookupCache == null) {
      this._lookupCache = new Map();
    }
  }
  findChildByName(e) {
    if (this._lookupCache?.has(e)) return this._lookupCache.get(e) ?? null;
    let t;
    if (this._children) {
      for (let r of this._children)
        if (r.name == e) {
          if (this._lookupCache != null) {
            this._lookupCache.set(e, r);
          }
          return r;
        }
      for (let r of this._children)
        if (((t = r.findChildByName(e)), t)) {
          if (this._lookupCache != null) {
            this._lookupCache.set(e, t);
          }
          return t;
        }
    }
    return null;
  }
  getChildByTag(e) {
    if (this._children) {
      for (let t of this._children) if ((t.tags ?? []).indexOf(e) > -1) return t;
    }
    return null;
  }
  findChildByTag(e) {
    if ((this._tags ?? []).indexOf(e) > -1) return this;
    let t = this.getChildByTag(e);
    if (t == null && this._children) {
      for (let r of this._children) if (((t = r.findChildByTag(e)), t != null)) break;
    }
    return t;
  }
  windowIsChild(windowModel) {
    if (this == windowModel) return true;
    if (this._children) {
      for (let t of this._children) if (t.windowIsChild(windowModel)) return true;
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
    let r = this.toGraphicContextHost(windowModel);
    if (r && r.hasGraphicsContext()) {
      this._graphics?.removeChildContext(r.getGraphicContext(true));
    }
    let a = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_REMOVED, this, windowModel);
    this.update(this, a);
    a.recycle();
    return windowModel;
  }
  removeChildAt(e) {
    let t = this.getChildAt(e);
    return t ? this.removeChild(t) : null;
  }
  setChildIndex(windowModel, t) {
    if (!this._children) return;
    let index = this._children.indexOf(windowModel);
    if (index > -1 && t != index) {
      this._children.splice(index, 1);
      this._children.splice(t, 0, windowModel);
      let a = windowModel;
      if (a.hasGraphicsContext()) {
        this._graphics?.setChildContextIndex(a.getGraphicContext(true), this.getChildIndex(a));
      }
    }
  }
  swapChildren(e, t) {
    if (this._children && e != null && t != null && e != t) {
      let r = this._children.indexOf(e);
      if (r < 0) return;
      let a = this._children.indexOf(t);
      if (a < 0) return;
      if (a < r) {
        let s = e;
        e = t;
        t = s;
        let o = r;
        r = a;
        a = o;
      }
      this._children.splice(a, 1);
      this._children.splice(r, 1);
      this._children.splice(r, 0, t);
      this._children.splice(a, 0, e);
      if (e.hasGraphicsContext() || t.hasGraphicsContext()) {
        this._graphics?.swapChildContexts(e.getGraphicContext(true), t.getGraphicContext(true));
      }
    }
  }
  swapChildrenAt(e, t) {
    if (this._children) {
      this.swapChildren(this._children[e], this._children[t]);
      this._graphics?.swapChildContextsAt(e, t);
    }
  }
  groupChildrenWithID(e, t, r = 0) {
    if (!this._children) return 0;
    let a;
    let s = 0;
    for (let o of this._children) {
      if (o.id == e) {
        t.push(o);
        s++;
      }
      if (r > 0 || r < 0) {
        r--;
        s += this.toWindowController(o)?.groupChildrenWithID(e, t, r) ?? 0;
      }
    }
    return s;
  }
  groupChildrenWithTag(e, t, r = 0) {
    if (!this._children) return 0;
    let a;
    let s = 0;
    for (let o of this._children) {
      if ((o.tags ?? []).indexOf(e) > -1) {
        t.push(o);
        s++;
      }
      if (r > 0 || r < 0) {
        s += this.toWindowController(o)?.groupChildrenWithTag(e, t, r - 1) ?? 0;
      }
    }
    return s;
  }
  findParentByName(e) {
    return this._name == e
      ? this
      : this._parent != null
        ? this._parent.name == e
          ? this._parent
          : this._parent.findParentByName(e)
        : null;
  }
  requiresOwnGraphicContext() {
    if (this.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
      let e;
      if (this._children) {
        for (let t of this._children) if (this.toWindowController(t)?.requiresOwnGraphicContext()) return true;
      }
      return false;
    } else return true;
  }
  createProperty(e, t) {
    return this._propertyDefaults.get(e).withValue(t);
  }
  getDefaultProperty(e) {
    return this._propertyDefaults.get(e);
  }
  isEnabled() {
    return !this.getStateFlag(WindowState.WINDOW_STATE_DISABLED);
  }
  enableChildren(e, t) {
    for (let r of t) {
      let childByName = this.findChildByName(r);
      if (childByName != null) {
        if (e) {
          childByName.enable();
        } else {
          childByName.disable();
        }
      }
    }
  }
  activateChildren(e, t) {
    for (let r of t) {
      let childByName = this.findChildByName(r);
      if (childByName != null) {
        if (e) {
          childByName.activate();
        } else {
          childByName.deactivate();
        }
      }
    }
  }
  setVisibleChildren(e, t) {
    for (let r of t) {
      let childByName = this.findChildByName(r);
      if (childByName != null) {
        childByName.visible = e;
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
    let t = event;
    let flashPoint = new FlashPoint(t.stageX, t.stageY);
    let a = [];
    for (this.desktop.groupChildrenUnderPoint(flashPoint, a); a.length > 0;) {
      let o = a.pop();
      if (o == this) break;
      if (o && o.getParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR)) return;
    }
    this.getRelativeMousePosition(flashPoint);
    let s = WindowMouseEvent.allocate(
      WindowMouseEvent.CLICK,
      this,
      null,
      flashPoint.x,
      flashPoint.y,
      t.stageX,
      t.stageY,
      t.altKey,
      t.ctrlKey,
      t.shiftKey,
      t.buttonDown,
      t.delta,
    );
    if (this._events) {
      this._events.dispatchEvent(s);
    }
    if (!s.isWindowOperationPrevented()) {
      let procedure = this.procedure;
      procedure?.(s, this);
    }
    event.stopImmediatePropagation();
    s.recycle();
  }
};
