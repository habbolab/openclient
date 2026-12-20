var GraphicContext = class GraphicContext extends FlashSprite {
  static {
    __name(this, "GraphicContext");
  }
  static GC_TYPE_NULL = 0;
  static GC_TYPE_BITMAP = 1;
  static GC_TYPE_TEXTFIELD = 2;
  static GC_TYPE_CONTAINER = 4;
  static GC_TYPE_SHAPE = 8;
  static GC_TYPE_MORPH_SHAPE = 16;
  static GC_TYPE_VIDEO = 64;
  static GC_TYPE_SIMPLE_BUTTON = 128;
  static GC_TYPE_DESKTOP = 256;
  static LIVE_RESIZE_MIN_AREA = 16e4;
  static _counter = 0;
  static _allocatedDrawBufferBytes = 0;
  _childContainer = null;
  _useAlpha = true;
  _hasDrawBuffer = false;
  _disposed = false;
  _rectangle;
  _mask = null;
  _displayObject = null;
  _maskRectangle = null;
  _isLiveResizing = false;
  _liveResizeApproximation = false;
  _contextFilters = [];
  _dropShadowFilter = null;
  _dropShadowBitmap = null;
  _dropShadowDirty = false;
  _dropShadowOffsetX = 0;
  _dropShadowOffsetY = 0;
  static get numGraphicContexts() {
    return this._counter;
  }
  static get allocatedByteCount() {
    return this._allocatedDrawBufferBytes;
  }
  get parent() {
    return super.parent;
  }
  set parent(displayObjectContainer) {
    super.parent = displayObjectContainer;
  }
  get blend() {
    return this.alpha;
  }
  set blend(alpha) {
    if (this.alpha !== alpha && this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
    this.alpha = alpha;
  }
  get mouse() {
    return super.mouseEnabled;
  }
  get hasDisplayObject() {
    return this._displayObject != null;
  }
  set mouse(e) {
    super.mouseEnabled = e;
  }
  usesStageClickBridge() {
    return true;
  }
  get disposed() {
    return this._disposed;
  }
  get filters() {
    return this._contextFilters;
  }
  set filters(contextFilters) {
    this._contextFilters = contextFilters;
    let t = contextFilters.find((s) => s instanceof FlashDropShadowFilter && !s.inner && !isPlainDropShadow(s));
    let r = contextFilters.filter((s) => s !== t);
    this._dropShadowFilter = t ?? null;
    this._dropShadowDirty = true;
    let displayObject = this._displayObject;
    if (displayObject != null) {
      displayObject.filters = [];
    }
    if (this._dropShadowFilter == null) {
      super.filters = [];
      if (displayObject != null) {
        displayObject.filters = contextFilters;
      }
      this.disposeDropShadowBitmap();
      return;
    }
    super.filters = [];
    if (displayObject != null) {
      displayObject.filters = r;
    }
  }
  get liveResizeApproximation() {
    return this._liveResizeApproximation;
  }
  set liveResizeActive(isLiveResizing) {
    this._isLiveResizing = isLiveResizing;
  }
  constructor(name, t, r) {
    switch (
      (super(),
      (GraphicContext._counter += 1),
      (this._rectangle = r?.clone() ?? new FlashRectangle()),
      (this.name = name),
      (this.mouseEnabled = false),
      (this.doubleClickEnabled = false),
      (this.x = this._rectangle.x),
      (this.y = this._rectangle.y),
      t)
    ) {
      case GraphicContext.GC_TYPE_BITMAP:
        this._hasDrawBuffer = true;
        this.setDisplayObject(new Bitmap());
        this.allocateDrawBuffer(this._rectangle.width, this._rectangle.height);
        break;
      case GraphicContext.GC_TYPE_TEXTFIELD: {
        let textField = new TextField();
        textField.width = this._rectangle.width;
        textField.height = this._rectangle.height;
        textField.type = TextFieldType.INPUT;
        this.setDisplayObject(textField);
        break;
      }
      case GraphicContext.GC_TYPE_SHAPE:
        this.setDisplayObject(new Shape());
        break;
      case GraphicContext.GC_TYPE_MORPH_SHAPE:
        this.setDisplayObject(new MorphShape());
        break;
      case GraphicContext.GC_TYPE_CONTAINER:
        this.setDisplayObject(new FlashSprite());
        break;
      case GraphicContext.GC_TYPE_DESKTOP:
      case GraphicContext.GC_TYPE_NULL:
        break;
      default:
        throw new Error(`Unsupported graphic context type: ${t}!`);
    }
    let pixiContainer = this.getPixiContainer();
    pixiContainer.containsPoint = ({ x: s, y: o }) =>
      this._displayObject != null &&
      !(this._displayObject instanceof FlashSprite) &&
      s >= 0 &&
      o >= 0 &&
      s < this._rectangle.width &&
      o < this._rectangle.height;
  }
  dispose() {
    if (!this._disposed) {
      for (this.parent != null && this.parent.removeChild(this); this.numChildContexts > 0;)
        this.removeChildContextAt(0);
      if (this._hasDrawBuffer) {
        this.releaseDrawBuffer();
      }
      if (this._childContainer != null)
        for (; this._childContainer.numChildren > 0;) this._childContainer.removeChildAt(0);
      for (
        this._childContainer = null, this._displayObject = null, this.disposeDropShadowBitmap();
        this.numChildren > 0;
      )
        this.removeChildAt(0);
      this._mask = null;
      this._liveResizeApproximation = false;
      this._disposed = true;
      GraphicContext._counter -= 1;
    }
  }
  toString() {
    return `[object GraphicContext name="${this.name}"]`;
  }
  offSet(e) {
    this.x = e.x;
    this.y = e.y;
  }
  getDrawRegion() {
    return this._rectangle.clone();
  }
  setDrawRegion(e, t, r) {
    if (e.width < 1 || e.height < 1) return null;
    let a = __name((u) => `${u}:${this.name}`, "withNameSuffix");
    let displayObject = this.getDisplayObject();
    let o = !this.rectanglesMatch(this._rectangle, e);
    let d = this._rectangle.width !== e.width || this._rectangle.height !== e.height;
    let c = !this.rectanglesMatch(this._maskRectangle, r);
    let f = this._hasDrawBuffer && t;
    let l = this._hasDrawBuffer && t && !this.drawBufferMatchesSize(e.width, e.height);
    let b = l && this.shouldApproximateLiveResize(e, displayObject);
    if (!o && !c && !f) {
      recordResizeProfileSample(
        "GraphicContext.setDrawRegion.noop",
        0,
        "byPhaseWindow",
        a("GraphicContext.setDrawRegion.noop"),
      );
      return null;
    }
    let _ = null;
    if (f) {
      if (b) {
        _ = this.fetchDrawBuffer();
      } else {
        _ = measureResizeProfile(
          "GraphicContext.setDrawRegion.allocateBuffer",
          () => this.allocateDrawBuffer(e.width, e.height),
          "byPhaseWindow",
          a("GraphicContext.setDrawRegion.allocateBuffer"),
        );
      }
    } else {
      if (b) {
        recordResizeProfileSample(
          "GraphicContext.setDrawRegion.liveResizeApproximation",
          0,
          "byPhaseWindow",
          a("GraphicContext.setDrawRegion.liveResizeApproximation"),
        );
      }
    }
    if (o) {
      measureResizeProfile(
        "GraphicContext.setDrawRegion.applyRect",
        () => {
          this.x = e.x;
          this.y = e.y;
          this._rectangle.x = e.x;
          this._rectangle.y = e.y;
          this._rectangle.width = e.width;
          this._rectangle.height = e.height;
        },
        "byPhaseWindow",
        a("GraphicContext.setDrawRegion.applyRect"),
      );
    }
    if (this._hasDrawBuffer && displayObject instanceof Bitmap && d) {
      this.setBitmapDisplaySize(displayObject, e.width, e.height);
    }
    if (c) {
      measureResizeProfile(
        "GraphicContext.setDrawRegion.updateMask",
        () => {
          if (displayObject instanceof TextField && displayObject.isSurfaceRendered()) {
            if (this._mask != null) {
              super.removeChild(this._mask);
              this._mask.graphics.clear();
              this._mask = null;
            }
            displayObject.setVisibleClipRect(r != null ? r.clone() : null);
            displayObject.mask = null;
            this._maskRectangle = r?.clone() ?? null;
          } else {
            if (r != null && displayObject != null) {
              if (displayObject instanceof TextField) {
                displayObject.setVisibleClipRect(null);
              }
              if (this._mask == null) {
                this._mask = new Shape();
                this._mask.visible = true;
                super.addChild(this._mask);
              }
              this._mask.graphics.clear();
              this._mask.graphics.beginFill(255);
              this._mask.graphics.drawRect(r.x, r.y, r.width, r.height);
              this._mask.graphics.endFill();
              displayObject.mask = this._mask;
              this._maskRectangle = r.clone();
            } else {
              if (this._mask != null) {
                super.removeChild(this._mask);
                this._mask.graphics.clear();
                if (displayObject != null) {
                  displayObject.mask = null;
                }
                this._mask = null;
              }
              if (displayObject instanceof TextField) {
                displayObject.setVisibleClipRect(null);
              }
              this._maskRectangle = null;
            }
          }
        },
        "byPhaseWindow",
        a("GraphicContext.setDrawRegion.updateMask"),
      );
    }
    if ((d || c || l) && this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
    this._liveResizeApproximation = b;
    return _;
  }
  getDisplayObject() {
    return this._displayObject;
  }
  setDisplayObject(displayObject) {
    let displayObject2 = this._displayObject;
    if (displayObject2 != null) {
      if (super.contains(displayObject2)) {
        super.removeChild(displayObject2);
      }
      displayObject2.filters = [];
    }
    this._displayObject = displayObject;
    let r = this._dropShadowBitmap != null ? 1 : 0;
    super.addChildAt(displayObject, r);
    if (displayObject instanceof TextField && displayObject.isSurfaceRendered()) {
      displayObject.setVisibleClipRect(this._maskRectangle);
      displayObject.mask = null;
    } else {
      if (displayObject instanceof TextField) {
        displayObject.setVisibleClipRect(null);
      }
      displayObject.mask = this._mask;
    }
    displayObject.filters =
      this._dropShadowFilter == null
        ? this._contextFilters
        : this._contextFilters.filter((a) => a !== this._dropShadowFilter);
    this._dropShadowDirty = true;
    return displayObject2;
  }
  getAbsoluteMousePosition(e) {
    e.x = this.stage?.mouseX ?? 0;
    e.y = this.stage?.mouseY ?? 0;
  }
  getRelativeMousePosition(e) {
    let displayObject = this.getDisplayObject();
    e.x = displayObject?.mouseX ?? 0;
    e.y = displayObject?.mouseY ?? 0;
  }
  fetchDrawBuffer() {
    if (!this._hasDrawBuffer) return null;
    let displayObject = this.getDisplayObject();
    return displayObject instanceof Bitmap ? displayObject.bitmapData : null;
  }
  showRedrawRegion(e) {
    this.graphics.clear();
    this.graphics.lineStyle(1, 4278255360);
    this.graphics.drawRect(0, 0, this.width, this.height);
    if (e != null) {
      this.graphics.lineStyle(1, 4278190335);
      this.graphics.drawRect(e.x, e.y, e.width, e.height);
    }
  }
  allocateDrawBuffer(e, t) {
    return measureResizeProfile(
      "GraphicContext.allocateDrawBuffer",
      () => {
        if (!this._hasDrawBuffer) return null;
        let displayObject = this.getDisplayObject();
        if (!(displayObject instanceof Bitmap)) return null;
        let a = displayObject.bitmapData;
        if (a != null && (a.width !== e || a.height !== t)) {
          displayObject.bitmapData = null;
          GraphicContext._allocatedDrawBufferBytes -= a.width * a.height * 4;
          a.dispose();
          a = null;
        }
        if (a == null && e > 0 && t > 0) {
          a = new TrackedBitmapData(this, e, t, this._useAlpha, 16777215);
          GraphicContext._allocatedDrawBufferBytes += a.width * a.height * 4;
          displayObject.bitmapData = a;
          recordResizeProfileSample(
            "GraphicContext.allocateDrawBuffer.bytes",
            a.width * a.height * 4,
            "byAllocationOwner",
            this.name,
          );
        }
        if (a != null) {
          this.setBitmapDisplaySize(displayObject, e, t);
        }
        this._liveResizeApproximation = false;
        return a;
      },
      "byPhaseWindow",
      `GraphicContext.allocateDrawBuffer:${this.name}`,
    );
  }
  releaseDrawBuffer() {
    if (!this._hasDrawBuffer) return;
    let displayObject = this.getDisplayObject();
    if (displayObject instanceof Bitmap && displayObject.bitmapData != null) {
      let bitmapData = displayObject.bitmapData;
      displayObject.bitmapData = null;
      GraphicContext._allocatedDrawBufferBytes -= bitmapData.width * bitmapData.height * 4;
      bitmapData.dispose();
    }
    this._liveResizeApproximation = false;
  }
  drawBufferMatchesSize(e, t) {
    let displayObject = this.getDisplayObject();
    return (
      displayObject instanceof Bitmap &&
      displayObject.bitmapData != null &&
      displayObject.bitmapData.width === e &&
      displayObject.bitmapData.height === t
    );
  }
  rectanglesMatch(e, t) {
    return e == null || t == null
      ? e == null && t == null
      : e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
  }
  shouldApproximateLiveResize(e, t) {
    if (!(t instanceof Bitmap) || t.bitmapData == null || !this._isLiveResizing) return false;
    let r = Math.max(t.bitmapData.width * t.bitmapData.height, 0);
    let a = Math.max(Math.ceil(e.width) * Math.ceil(e.height), 0);
    return Math.max(r, a) >= GraphicContext.LIVE_RESIZE_MIN_AREA;
  }
  setBitmapDisplaySize(e, t, r) {
    if (e.width !== t) {
      e.width = t;
    }
    if (e.height !== r) {
      e.height = r;
    }
  }
  setupChildContainer() {
    if (this._childContainer == null) {
      this._childContainer = new FlashSprite();
      this._childContainer.name = `${this.name} - Child Container`;
      this._childContainer.mouseEnabled = false;
      this.addChild(this._childContainer);
    }
    return this._childContainer;
  }
  removeChildContainer() {
    if (this._childContainer != null) {
      this.removeChild(this._childContainer);
      this._childContainer = null;
    }
  }
  get numChildContexts() {
    return this._childContainer?.numChildren ?? 0;
  }
  addChildContext(graphicContext) {
    let t = this.setupChildContainer().addChild(graphicContext);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
    return t;
  }
  addChildContextAt(graphicContext, t) {
    let r = this.setupChildContainer().addChildAt(graphicContext, t);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
    return r;
  }
  getChildContextAt(e) {
    return this.setupChildContainer().getChildAt(e);
  }
  getChildContextByName(e) {
    return this.setupChildContainer().getChildByName(e);
  }
  getChildContextIndex(graphicContext) {
    return this.setupChildContainer().getChildIndex(graphicContext);
  }
  removeChildContext(graphicContext) {
    let t = this.setupChildContainer().removeChild(graphicContext);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
    return t;
  }
  removeChildContextAt(e) {
    let t = this.setupChildContainer().getChildAt(e);
    return t == null ? null : this.removeChildContext(t);
  }
  setChildContextIndex(graphicContext, t) {
    let r = graphicContext;
    if (r == null) throw new Error("Provided child must implement IGraphicContext!");
    this.setupChildContainer().setChildIndex(r, t);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
  }
  swapChildContexts(e, t) {
    this.setupChildContainer().swapChildren(e, t);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
  }
  swapChildContextsAt(e, t) {
    this.setupChildContainer().swapChildrenAt(e, t);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
  }
  invalidateDropShadow() {
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
  }
  updateDropShadow() {
    if (this._dropShadowFilter == null || !this._dropShadowDirty || !this.visible) {
      if (!this.visible) {
        this.hideDropShadowBitmap();
      }
      return;
    }
    let applicationRenderer = getApplicationRenderer();
    if (applicationRenderer == null) return;
    let t = this.ensureDropShadowBitmap();
    if (t == null) return;
    t.visible = false;
    let r = null;
    let drawBuffer = this.fetchDrawBuffer();
    if (drawBuffer instanceof BitmapData) {
      r = drawBuffer.getSyncedSurfaceCanvas();
    }
    if (r == null)
      try {
        r = extractRendererCanvas(applicationRenderer, {
          target: this.getPixiContainer(),
          resolution: 1,
          antialias: false,
          clearColor: "#00000000",
        });
      } catch {
        t.visible = false;
        return;
      }
    let s = this.renderDropShadow(r, this._dropShadowFilter);
    if (s == null) {
      t.visible = false;
      return;
    }
    let graphicContextCanvas2d = getGraphicContextCanvas2d(s);
    let d = Math.max(1, Math.ceil(s.width || 1));
    let c = Math.max(1, Math.ceil(s.height || 1));
    let imageData = graphicContextCanvas2d?.getImageData(0, 0, d, c) ?? null;
    if (imageData == null) {
      t.visible = false;
      return;
    }
    let l = BitmapData.fromRgbaBytes(d, c, imageData.data);
    let bitmapData = t.bitmapData;
    t.bitmapData = l;
    t.x = -this._dropShadowOffsetX;
    t.y = -this._dropShadowOffsetY;
    t.visible = true;
    this._dropShadowDirty = false;
    bitmapData?.dispose();
  }
  ensureDropShadowBitmap() {
    if (this._dropShadowBitmap != null) return this._dropShadowBitmap;
    let bitmap = new Bitmap();
    bitmap.name = `${this.name} - Drop Shadow`;
    bitmap.mouseEnabled = false;
    bitmap.doubleClickEnabled = false;
    bitmap.visible = false;
    this._dropShadowBitmap = bitmap;
    super.addChildAt(bitmap, 0);
    return this._dropShadowBitmap;
  }
  hideDropShadowBitmap() {
    if (this._dropShadowBitmap != null) {
      this._dropShadowBitmap.visible = false;
    }
  }
  disposeDropShadowBitmap() {
    if (this._dropShadowBitmap == null) return;
    let bitmapData = this._dropShadowBitmap.bitmapData;
    if (super.contains(this._dropShadowBitmap)) {
      super.removeChild(this._dropShadowBitmap);
    }
    this._dropShadowBitmap.bitmapData = null;
    bitmapData?.dispose();
    this._dropShadowBitmap = null;
    this._dropShadowOffsetX = 0;
    this._dropShadowOffsetY = 0;
  }
  renderDropShadow(e, t) {
    if (t.inner) return null;
    let r = Math.max(1, Math.ceil(e.width || 1));
    let a = Math.max(1, Math.ceil(e.height || 1));
    let s = Math.max(1, Math.round(t.quality * Math.max(1, t.strength)));
    let o = (t.angle * Math.PI) / 180;
    let d = Math.max(0, Math.max(t.blurX, t.blurY));
    let c = Math.cos(o) * t.distance;
    let f = Math.sin(o) * t.distance;
    let l = Math.ceil(d * 2 + Math.max(0, -c));
    let b = Math.ceil(d * 2 + Math.max(0, -f));
    let _ = Math.ceil(d * 2 + Math.max(0, c));
    let u = Math.ceil(d * 2 + Math.max(0, f));
    let graphicContextCanvas = createGraphicContextCanvas(r + l + _, a + b + u);
    let graphicContextCanvas2d = getGraphicContextCanvas2d(graphicContextCanvas);
    if (graphicContextCanvas == null || graphicContextCanvas2d == null) return null;
    let v = l;
    let w = b;
    graphicContextCanvas2d.clearRect(0, 0, graphicContextCanvas.width, graphicContextCanvas.height);
    graphicContextCanvas2d.save();
    graphicContextCanvas2d.shadowColor = graphicContextRgbaColor(t.color, t.alpha);
    graphicContextCanvas2d.shadowBlur = d;
    graphicContextCanvas2d.shadowOffsetX = c;
    graphicContextCanvas2d.shadowOffsetY = f;
    for (let i = 0; i < s; i++) graphicContextCanvas2d.drawImage(e, v, w);
    graphicContextCanvas2d.restore();
    this._dropShadowOffsetX = l;
    this._dropShadowOffsetY = b;
    return graphicContextCanvas;
  }
};
