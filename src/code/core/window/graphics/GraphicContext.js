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
  set mouse(enabled) {
    super.mouseEnabled = enabled;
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
    let dropShadowFilter = contextFilters.find(
      (filter) => filter instanceof FlashDropShadowFilter && !filter.inner && !isPlainDropShadow(filter),
    );
    let remainingFilters = contextFilters.filter((filter) => filter !== dropShadowFilter);
    this._dropShadowFilter = dropShadowFilter ?? null;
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
      displayObject.filters = remainingFilters;
    }
  }
  get liveResizeApproximation() {
    return this._liveResizeApproximation;
  }
  set liveResizeActive(isLiveResizing) {
    this._isLiveResizing = isLiveResizing;
  }
  constructor(name, type, rectangle) {
    switch (
      (super(),
      (GraphicContext._counter += 1),
      (this._rectangle = rectangle?.clone() ?? new FlashRectangle()),
      (this.name = name),
      (this.mouseEnabled = false),
      (this.doubleClickEnabled = false),
      (this.x = this._rectangle.x),
      (this.y = this._rectangle.y),
      type)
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
        throw new Error(`Unsupported graphic context type: ${type}!`);
    }
    let pixiContainer = this.getPixiContainer();
    pixiContainer.containsPoint = ({ x, y }) =>
      this._displayObject != null &&
      !(this._displayObject instanceof FlashSprite) &&
      x >= 0 &&
      y >= 0 &&
      x < this._rectangle.width &&
      y < this._rectangle.height;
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
  offSet(point) {
    this.x = point.x;
    this.y = point.y;
  }
  getDrawRegion() {
    return this._rectangle.clone();
  }
  setDrawRegion(region, updateBuffer, maskRegion) {
    if (region.width < 1 || region.height < 1) return null;
    let withNameSuffix = __name((label) => `${label}:${this.name}`, "withNameSuffix");
    let displayObject = this.getDisplayObject();
    let rectChanged = !this.rectanglesMatch(this._rectangle, region);
    let sizeChanged = this._rectangle.width !== region.width || this._rectangle.height !== region.height;
    let maskChanged = !this.rectanglesMatch(this._maskRectangle, maskRegion);
    let bufferUpdate = this._hasDrawBuffer && updateBuffer;
    let bufferResized = this._hasDrawBuffer && updateBuffer && !this.drawBufferMatchesSize(region.width, region.height);
    let approximateResize = bufferResized && this.shouldApproximateLiveResize(region, displayObject);
    if (!rectChanged && !maskChanged && !bufferUpdate) {
      recordResizeProfileSample(
        "GraphicContext.setDrawRegion.noop",
        0,
        "byPhaseWindow",
        withNameSuffix("GraphicContext.setDrawRegion.noop"),
      );
      return null;
    }
    let drawBuffer = null;
    if (bufferUpdate) {
      if (approximateResize) {
        drawBuffer = this.fetchDrawBuffer();
      } else {
        drawBuffer = measureResizeProfile(
          "GraphicContext.setDrawRegion.allocateBuffer",
          () => this.allocateDrawBuffer(region.width, region.height),
          "byPhaseWindow",
          withNameSuffix("GraphicContext.setDrawRegion.allocateBuffer"),
        );
      }
    } else {
      if (approximateResize) {
        recordResizeProfileSample(
          "GraphicContext.setDrawRegion.liveResizeApproximation",
          0,
          "byPhaseWindow",
          withNameSuffix("GraphicContext.setDrawRegion.liveResizeApproximation"),
        );
      }
    }
    if (rectChanged) {
      measureResizeProfile(
        "GraphicContext.setDrawRegion.applyRect",
        () => {
          this.x = region.x;
          this.y = region.y;
          this._rectangle.x = region.x;
          this._rectangle.y = region.y;
          this._rectangle.width = region.width;
          this._rectangle.height = region.height;
        },
        "byPhaseWindow",
        withNameSuffix("GraphicContext.setDrawRegion.applyRect"),
      );
    }
    if (this._hasDrawBuffer && displayObject instanceof Bitmap && sizeChanged) {
      this.setBitmapDisplaySize(displayObject, region.width, region.height);
    }
    if (maskChanged) {
      measureResizeProfile(
        "GraphicContext.setDrawRegion.updateMask",
        () => {
          if (displayObject instanceof TextField && displayObject.isSurfaceRendered()) {
            if (this._mask != null) {
              super.removeChild(this._mask);
              this._mask.graphics.clear();
              this._mask = null;
            }
            displayObject.setVisibleClipRect(maskRegion != null ? maskRegion.clone() : null);
            displayObject.mask = null;
            this._maskRectangle = maskRegion?.clone() ?? null;
          } else {
            if (maskRegion != null && displayObject != null) {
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
              this._mask.graphics.drawRect(maskRegion.x, maskRegion.y, maskRegion.width, maskRegion.height);
              this._mask.graphics.endFill();
              displayObject.mask = this._mask;
              this._maskRectangle = maskRegion.clone();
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
        withNameSuffix("GraphicContext.setDrawRegion.updateMask"),
      );
    }
    if ((sizeChanged || maskChanged || bufferResized) && this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
    this._liveResizeApproximation = approximateResize;
    return drawBuffer;
  }
  getDisplayObject() {
    return this._displayObject;
  }
  setDisplayObject(displayObject) {
    let previousDisplayObject = this._displayObject;
    if (previousDisplayObject != null) {
      if (super.contains(previousDisplayObject)) {
        super.removeChild(previousDisplayObject);
      }
      previousDisplayObject.filters = [];
    }
    this._displayObject = displayObject;
    let index = this._dropShadowBitmap != null ? 1 : 0;
    super.addChildAt(displayObject, index);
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
        : this._contextFilters.filter((filter) => filter !== this._dropShadowFilter);
    this._dropShadowDirty = true;
    return previousDisplayObject;
  }
  getAbsoluteMousePosition(point) {
    point.x = this.stage?.mouseX ?? 0;
    point.y = this.stage?.mouseY ?? 0;
  }
  getRelativeMousePosition(point) {
    let displayObject = this.getDisplayObject();
    point.x = displayObject?.mouseX ?? 0;
    point.y = displayObject?.mouseY ?? 0;
  }
  fetchDrawBuffer() {
    if (!this._hasDrawBuffer) return null;
    let displayObject = this.getDisplayObject();
    return displayObject instanceof Bitmap ? displayObject.bitmapData : null;
  }
  showRedrawRegion(region) {
    this.graphics.clear();
    this.graphics.lineStyle(1, 4278255360);
    this.graphics.drawRect(0, 0, this.width, this.height);
    if (region != null) {
      this.graphics.lineStyle(1, 4278190335);
      this.graphics.drawRect(region.x, region.y, region.width, region.height);
    }
  }
  allocateDrawBuffer(width, height) {
    return measureResizeProfile(
      "GraphicContext.allocateDrawBuffer",
      () => {
        if (!this._hasDrawBuffer) return null;
        let displayObject = this.getDisplayObject();
        if (!(displayObject instanceof Bitmap)) return null;
        let bitmapData = displayObject.bitmapData;
        if (bitmapData != null && (bitmapData.width !== width || bitmapData.height !== height)) {
          displayObject.bitmapData = null;
          GraphicContext._allocatedDrawBufferBytes -= bitmapData.width * bitmapData.height * 4;
          bitmapData.dispose();
          bitmapData = null;
        }
        if (bitmapData == null && width > 0 && height > 0) {
          bitmapData = new TrackedBitmapData(this, width, height, this._useAlpha, 16777215);
          GraphicContext._allocatedDrawBufferBytes += bitmapData.width * bitmapData.height * 4;
          displayObject.bitmapData = bitmapData;
          recordResizeProfileSample(
            "GraphicContext.allocateDrawBuffer.bytes",
            bitmapData.width * bitmapData.height * 4,
            "byAllocationOwner",
            this.name,
          );
        }
        if (bitmapData != null) {
          this.setBitmapDisplaySize(displayObject, width, height);
        }
        this._liveResizeApproximation = false;
        return bitmapData;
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
  drawBufferMatchesSize(width, height) {
    let displayObject = this.getDisplayObject();
    return (
      displayObject instanceof Bitmap &&
      displayObject.bitmapData != null &&
      displayObject.bitmapData.width === width &&
      displayObject.bitmapData.height === height
    );
  }
  rectanglesMatch(first, second) {
    return first == null || second == null
      ? first == null && second == null
      : first.x === second.x && first.y === second.y && first.width === second.width && first.height === second.height;
  }
  shouldApproximateLiveResize(region, displayObject) {
    if (!(displayObject instanceof Bitmap) || displayObject.bitmapData == null || !this._isLiveResizing) return false;
    let currentArea = Math.max(displayObject.bitmapData.width * displayObject.bitmapData.height, 0);
    let newArea = Math.max(Math.ceil(region.width) * Math.ceil(region.height), 0);
    return Math.max(currentArea, newArea) >= GraphicContext.LIVE_RESIZE_MIN_AREA;
  }
  setBitmapDisplaySize(bitmap, width, height) {
    if (bitmap.width !== width) {
      bitmap.width = width;
    }
    if (bitmap.height !== height) {
      bitmap.height = height;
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
    let added = this.setupChildContainer().addChild(graphicContext);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
    return added;
  }
  addChildContextAt(graphicContext, index) {
    let added = this.setupChildContainer().addChildAt(graphicContext, index);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
    return added;
  }
  getChildContextAt(index) {
    return this.setupChildContainer().getChildAt(index);
  }
  getChildContextByName(name) {
    return this.setupChildContainer().getChildByName(name);
  }
  getChildContextIndex(graphicContext) {
    return this.setupChildContainer().getChildIndex(graphicContext);
  }
  removeChildContext(graphicContext) {
    let removed = this.setupChildContainer().removeChild(graphicContext);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
    return removed;
  }
  removeChildContextAt(index) {
    let child = this.setupChildContainer().getChildAt(index);
    return child == null ? null : this.removeChildContext(child);
  }
  setChildContextIndex(graphicContext, index) {
    let child = graphicContext;
    if (child == null) throw new Error("Provided child must implement IGraphicContext!");
    this.setupChildContainer().setChildIndex(child, index);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
  }
  swapChildContexts(first, second) {
    this.setupChildContainer().swapChildren(first, second);
    if (this._dropShadowFilter != null) {
      this._dropShadowDirty = true;
    }
  }
  swapChildContextsAt(firstIndex, secondIndex) {
    this.setupChildContainer().swapChildrenAt(firstIndex, secondIndex);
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
    let dropShadowBitmap = this.ensureDropShadowBitmap();
    if (dropShadowBitmap == null) return;
    dropShadowBitmap.visible = false;
    let sourceCanvas = null;
    let drawBuffer = this.fetchDrawBuffer();
    if (drawBuffer instanceof BitmapData) {
      sourceCanvas = drawBuffer.getSyncedSurfaceCanvas();
    }
    if (sourceCanvas == null)
      try {
        sourceCanvas = extractRendererCanvas(applicationRenderer, {
          target: this.getPixiContainer(),
          resolution: 1,
          antialias: false,
          clearColor: "#00000000",
        });
      } catch {
        dropShadowBitmap.visible = false;
        return;
      }
    let shadowCanvas = this.renderDropShadow(sourceCanvas, this._dropShadowFilter);
    if (shadowCanvas == null) {
      dropShadowBitmap.visible = false;
      return;
    }
    let graphicContextCanvas2d = getGraphicContextCanvas2d(shadowCanvas);
    let width = Math.max(1, Math.ceil(shadowCanvas.width || 1));
    let height = Math.max(1, Math.ceil(shadowCanvas.height || 1));
    let imageData = graphicContextCanvas2d?.getImageData(0, 0, width, height) ?? null;
    if (imageData == null) {
      dropShadowBitmap.visible = false;
      return;
    }
    let shadowBitmapData = BitmapData.fromRgbaBytes(width, height, imageData.data);
    let bitmapData = dropShadowBitmap.bitmapData;
    dropShadowBitmap.bitmapData = shadowBitmapData;
    dropShadowBitmap.x = -this._dropShadowOffsetX;
    dropShadowBitmap.y = -this._dropShadowOffsetY;
    dropShadowBitmap.visible = true;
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
  renderDropShadow(source, filter) {
    if (filter.inner) return null;
    let width = Math.max(1, Math.ceil(source.width || 1));
    let height = Math.max(1, Math.ceil(source.height || 1));
    let passes = Math.max(1, Math.round(filter.quality * Math.max(1, filter.strength)));
    let radians = (filter.angle * Math.PI) / 180;
    let blur = Math.max(0, Math.max(filter.blurX, filter.blurY));
    let offsetX = Math.cos(radians) * filter.distance;
    let offsetY = Math.sin(radians) * filter.distance;
    let padLeft = Math.ceil(blur * 2 + Math.max(0, -offsetX));
    let padTop = Math.ceil(blur * 2 + Math.max(0, -offsetY));
    let padRight = Math.ceil(blur * 2 + Math.max(0, offsetX));
    let padBottom = Math.ceil(blur * 2 + Math.max(0, offsetY));
    let graphicContextCanvas = createGraphicContextCanvas(width + padLeft + padRight, height + padTop + padBottom);
    let graphicContextCanvas2d = getGraphicContextCanvas2d(graphicContextCanvas);
    if (graphicContextCanvas == null || graphicContextCanvas2d == null) return null;
    let drawX = padLeft;
    let drawY = padTop;
    graphicContextCanvas2d.clearRect(0, 0, graphicContextCanvas.width, graphicContextCanvas.height);
    graphicContextCanvas2d.save();
    graphicContextCanvas2d.shadowColor = graphicContextRgbaColor(filter.color, filter.alpha);
    graphicContextCanvas2d.shadowBlur = blur;
    graphicContextCanvas2d.shadowOffsetX = offsetX;
    graphicContextCanvas2d.shadowOffsetY = offsetY;
    for (let i = 0; i < passes; i++) graphicContextCanvas2d.drawImage(source, drawX, drawY);
    graphicContextCanvas2d.restore();
    this._dropShadowOffsetX = padLeft;
    this._dropShadowOffsetY = padTop;
    return graphicContextCanvas;
  }
};
