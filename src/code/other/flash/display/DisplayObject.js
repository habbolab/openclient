var DisplayObject = class DisplayObject extends EventDispatcher {
  static {
    __name(this, "DisplayObject");
  }
  pixiObject;
  _graphics = null;
  _displayFilters = [];
  _pixiFilters = [];
  _colorTransformFilter = null;
  _blendMode = BlendMode.NORMAL;
  _layerBlendFilter = null;
  _displayMask = null;
  _displayParent = null;
  _scrollRect = null;
  _rendererDisplayStage = null;
  _displayTransform;
  _scrollRectMask = null;
  _scrollRectContainer = null;
  _pointerEventsBound = false;
  _mouseEnabled = true;
  _doubleClickEnabled = false;
  cacheAsBitmap = false;
  buttonMode = false;
  _useHandCursor = true;
  constructor(pixiObject) {
    super();
    this.pixiObject = pixiObject ?? new Container();
    this.pixiObject.roundPixels = 1;
    this._displayTransform = new FlashTransform(this);
    this.updateEventMode();
  }
  get graphics() {
    this._graphics ??= new FlashGraphics(this);
    return this._graphics;
  }
  attachGraphics(pixiGraphics) {
    this.getContentContainer().addChildAt(pixiGraphics, 0);
  }
  getGraphicsChildCount() {
    return this._graphics == null ? 0 : 1;
  }
  getContentContainer() {
    return this._scrollRectContainer ?? this.pixiObject;
  }
  getPixiContainer() {
    return this.pixiObject;
  }
  getDisplayChildren() {
    return [];
  }
  addEventListener(type, listener, useCapture = false, priority = 0, useWeakReference = false) {
    super.addEventListener(type, listener, useCapture, priority, useWeakReference);
    if (this.usesPointerEventBinding() && DisplayObject.isPointerEventType(type)) {
      this.bindPointerEvents();
    }
  }
  dispatchEvent(event) {
    if (!(event instanceof FlashEvent)) return false;
    let dispatched = super.dispatchEvent(event);
    if (event.bubbles && !event.isPropagationStopped) {
      this.parent?.dispatchEvent(event);
    }
    return dispatched;
  }
  resolveStage() {
    return this.stage;
  }
  get x() {
    return this.pixiObject.position.x;
  }
  set x(x) {
    this.pixiObject.position.x = x;
  }
  get y() {
    return this.pixiObject.position.y;
  }
  set y(y) {
    this.pixiObject.position.y = y;
  }
  get width() {
    return this.pixiObject.width;
  }
  set width(width) {
    this.pixiObject.width = width;
  }
  get height() {
    return this.pixiObject.height;
  }
  set height(height) {
    this.pixiObject.height = height;
  }
  get alpha() {
    return this.pixiObject.alpha;
  }
  set alpha(alpha) {
    this.pixiObject.alpha = alpha;
    this.updateFilterAlpha();
  }
  get scaleX() {
    return this.pixiObject.scale.x;
  }
  set scaleX(scaleX) {
    this.pixiObject.scale.x = scaleX;
  }
  get scaleY() {
    return this.pixiObject.scale.y;
  }
  set scaleY(scaleY) {
    this.pixiObject.scale.y = scaleY;
  }
  get visible() {
    return this.pixiObject.visible;
  }
  set visible(visible) {
    this.pixiObject.visible = visible;
  }
  get blendMode() {
    return this._blendMode;
  }
  set blendMode(blendMode) {
    if (this._blendMode !== blendMode) {
      this._blendMode = blendMode;
      if (blendMode === BlendMode.LAYER) {
        this._layerBlendFilter = new AlphaFilterExport();
        this.pixiObject.once("destroyed", this.destroyLayerBlendFilter, this);
      } else {
        this.pixiObject.off("destroyed", this.destroyLayerBlendFilter, this);
        this.destroyLayerBlendFilter();
      }
      this.pixiObject.blendMode = blendMode === BlendMode.LAYER ? BlendMode.NORMAL : blendMode;
      this.updatePixiFilters();
    }
  }
  get name() {
    return this.pixiObject.label ?? "";
  }
  set name(name) {
    this.pixiObject.label = name;
  }
  get mouseEnabled() {
    return this._mouseEnabled;
  }
  set mouseEnabled(mouseEnabled) {
    this._mouseEnabled = mouseEnabled;
    this.updateEventMode();
  }
  get doubleClickEnabled() {
    return this._doubleClickEnabled;
  }
  set doubleClickEnabled(doubleClickEnabled) {
    this._doubleClickEnabled = doubleClickEnabled;
    this.updateEventMode();
  }
  get filters() {
    return this._displayFilters;
  }
  set filters(displayFilters) {
    let previousDisplayFilters = this._displayFilters;
    let pixiFilters = this._pixiFilters;
    this._displayFilters = displayFilters;
    this._pixiFilters = convertDisplayFilters(displayFilters, this.pixiObject);
    this.updatePixiFilters();
    destroyConvertedFilters([...previousDisplayFilters, ...displayFilters], pixiFilters);
  }
  get mask() {
    return this._displayMask;
  }
  set mask(displayMask) {
    this._displayMask = displayMask;
    this.applyMaskTarget(this.resolveMaskTarget());
  }
  get scrollRect() {
    return this._scrollRect?.clone() ?? null;
  }
  set scrollRect(scrollRect) {
    this._scrollRect = scrollRect?.clone() ?? null;
    this.updateScrollRect();
  }
  get parent() {
    return this._displayParent;
  }
  set parent(displayParent) {
    this._displayParent = displayParent;
  }
  get stage() {
    return this._rendererDisplayStage;
  }
  set stage(rendererDisplayStage) {
    this._rendererDisplayStage = rendererDisplayStage;
  }
  get transform() {
    return this._displayTransform;
  }
  setColorTransformFilter(colorTransformFilter) {
    this._colorTransformFilter = colorTransformFilter;
    this.updatePixiFilters();
  }
  get mouseX() {
    let stage = this.stage;
    return stage === null ? 0 : this.globalToLocal(new FlashPoint(stage.mouseX, stage.mouseY)).x;
  }
  get mouseY() {
    let stage = this.stage;
    return stage === null ? 0 : this.globalToLocal(new FlashPoint(stage.mouseX, stage.mouseY)).y;
  }
  globalToLocal(globalPoint) {
    let localPoint = this.pixiObject.toLocal({ x: globalPoint.x, y: globalPoint.y });
    return new FlashPoint(localPoint.x, localPoint.y);
  }
  localToGlobal(localPoint) {
    let globalPoint = this.pixiObject.toGlobal({ x: localPoint.x, y: localPoint.y });
    return new FlashPoint(globalPoint.x, globalPoint.y);
  }
  getBounds(targetCoordinateSpace = null) {
    let localBounds = this.pixiObject.getLocalBounds();
    let corners = [
      new FlashPoint(localBounds.x, localBounds.y),
      new FlashPoint(localBounds.x + localBounds.width, localBounds.y),
      new FlashPoint(localBounds.x, localBounds.y + localBounds.height),
      new FlashPoint(localBounds.x + localBounds.width, localBounds.y + localBounds.height),
    ].map((corner) => {
      let globalCorner = this.localToGlobal(corner);
      return targetCoordinateSpace == null ? globalCorner : targetCoordinateSpace.globalToLocal(globalCorner);
    });
    let minX = Math.min(...corners.map((point) => point.x));
    let minY = Math.min(...corners.map((point) => point.y));
    return new FlashRectangle(
      minX,
      minY,
      Math.max(...corners.map((point) => point.x)) - minX,
      Math.max(...corners.map((point) => point.y)) - minY,
    );
  }
  resolveEventMode() {
    return this._mouseEnabled ? (this._doubleClickEnabled ? "dynamic" : "static") : "none";
  }
  getMaskTarget() {
    return this.pixiObject;
  }
  resolveMaskTarget() {
    return this._displayMask?.getMaskTarget() ?? null;
  }
  applyMaskTarget(maskTarget) {
    this.pixiObject.mask = maskTarget;
  }
  updateEventMode() {
    this.pixiObject.eventMode = this.resolveEventMode();
  }
  usesPointerEventBinding() {
    return true;
  }
  usesStageClickBridge() {
    return false;
  }
  isClickBridged() {
    return stageClickBridgeEnabled && this.usesStageClickBridge();
  }
  bindPointerEvents() {
    if (this._pointerEventsBound) return;
    let pixiObject = this.pixiObject;
    pixiObject.hitArea ??= {
      contains: __name((x, y) => {
        if (this._scrollRect != null)
          return x >= 0 && y >= 0 && x < this._scrollRect.width && y < this._scrollRect.height;
        let localBounds = this.pixiObject.getLocalBounds();
        return !Number.isFinite(localBounds.x) ||
          !Number.isFinite(localBounds.y) ||
          !Number.isFinite(localBounds.width) ||
          !Number.isFinite(localBounds.height)
          ? false
          : x >= localBounds.x &&
              y >= localBounds.y &&
              x < localBounds.x + localBounds.width &&
              y < localBounds.y + localBounds.height;
      }, "contains"),
    };
    pixiObject.on?.("pointerdown", (event) => this.dispatchPointerEvent(FlashMouseEvent.MOUSE_DOWN, event, true));
    pixiObject.on?.("pointermove", (event) => this.dispatchPointerEvent(FlashMouseEvent.MOUSE_MOVE, event, true));
    pixiObject.on?.("pointerup", (event) => this.dispatchPointerEvent(FlashMouseEvent.MOUSE_UP, event, false));
    pixiObject.on?.("pointerover", (event) => this.dispatchPointerEvent(FlashMouseEvent.MOUSE_OVER, event, false));
    pixiObject.on?.("pointerout", (event) => this.dispatchPointerEvent(FlashMouseEvent.MOUSE_OUT, event, false));
    if (!this.isClickBridged()) {
      pixiObject.on?.("click", (event) => this.dispatchPointerEvent(FlashMouseEvent.CLICK, event, false));
      pixiObject.on?.("dblclick", (event) => this.dispatchPointerEvent(FlashMouseEvent.DOUBLE_CLICK, event, false));
    }
    this._pointerEventsBound = true;
  }
  dispatchPointerEvent(type, pointerEvent, buttonDown) {
    let globalPoint = DisplayObject.getGlobalPoint(pointerEvent);
    if (globalPoint == null) return;
    let localPoint = this.pixiObject.toLocal(globalPoint);
    let flashMouseEvent = new FlashMouseEvent(
      type,
      false,
      false,
      localPoint.x,
      localPoint.y,
      null,
      isShortcutModifierPressed(pointerEvent ?? {}),
      DisplayObject.isModifierKeyDown(pointerEvent, "altKey"),
      DisplayObject.isModifierKeyDown(pointerEvent, "shiftKey"),
      buttonDown,
      0,
      globalPoint.x,
      globalPoint.y,
      DisplayObject.getClickCount(pointerEvent),
    );
    this.dispatchEvent(flashMouseEvent);
    if (
      flashMouseEvent.isPropagationStopped ||
      flashMouseEvent.isImmediatePropagationStopped ||
      flashMouseEvent.isDefaultPrevented()
    ) {
      let originalEvent = pointerEvent;
      if (flashMouseEvent.isImmediatePropagationStopped) {
        originalEvent?.stopImmediatePropagation?.();
      }
      if (flashMouseEvent.isPropagationStopped) {
        originalEvent?.stopPropagation?.();
      }
      if (flashMouseEvent.isDefaultPrevented()) {
        originalEvent?.preventDefault?.();
      }
    }
  }
  updatePixiFilters() {
    let activeFilters =
      this._colorTransformFilter == null ? this._pixiFilters : [...this._pixiFilters, this._colorTransformFilter];
    for (let filter of activeFilters) filter.habboUpdateDisplayAlpha?.(this.alpha);
    let allFilters = this._layerBlendFilter == null ? activeFilters : [this._layerBlendFilter, ...activeFilters];
    this.pixiObject.filters = allFilters.length > 0 ? allFilters : null;
  }
  destroyLayerBlendFilter() {
    this._layerBlendFilter?.destroy();
    this._layerBlendFilter = null;
  }
  updateFilterAlpha() {
    let activeFilters =
      this._colorTransformFilter == null ? this._pixiFilters : [...this._pixiFilters, this._colorTransformFilter];
    for (let filter of activeFilters) filter.habboUpdateDisplayAlpha?.(this.alpha);
  }
  updateScrollRect() {
    if (this._scrollRect == null) {
      this.removeScrollRect();
      return;
    }
    let orCreateScrollRectContainer = this.getOrCreateScrollRectContainer();
    let orCreateScrollRectMask = this.getOrCreateScrollRectMask();
    orCreateScrollRectContainer.position.x = -this._scrollRect.x;
    orCreateScrollRectContainer.position.y = -this._scrollRect.y;
    orCreateScrollRectContainer.mask = orCreateScrollRectMask;
    orCreateScrollRectMask.clear();
    if (this._scrollRect.width > 0 && this._scrollRect.height > 0) {
      orCreateScrollRectMask
        .rect(0, 0, this._scrollRect.width, this._scrollRect.height)
        .fill({ color: 16777215, alpha: 1 });
    }
  }
  getOrCreateScrollRectContainer() {
    if (this._scrollRectContainer != null) return this._scrollRectContainer;
    let container = new Container();
    container.roundPixels = 1;
    let children = [...this.pixiObject.children];
    for (let child of children) {
      this.pixiObject.removeChild(child);
      container.addChild(child);
    }
    this.pixiObject.addChild(container);
    this._scrollRectContainer = container;
    return container;
  }
  getOrCreateScrollRectMask() {
    if (this._scrollRectMask != null) return this._scrollRectMask;
    let graphics = new Graphics();
    this.pixiObject.addChild(graphics);
    this._scrollRectMask = graphics;
    return graphics;
  }
  removeScrollRect() {
    let scrollRectContainer = this._scrollRectContainer;
    if (scrollRectContainer == null) return;
    scrollRectContainer.mask = null;
    scrollRectContainer.position.x = 0;
    scrollRectContainer.position.y = 0;
    let children = [...scrollRectContainer.children];
    for (let child of children) {
      scrollRectContainer.removeChild(child);
      this.pixiObject.addChild(child);
    }
    if (scrollRectContainer.parent === this.pixiObject) {
      this.pixiObject.removeChild(scrollRectContainer);
    }
    if (this._scrollRectMask != null) {
      this._scrollRectMask.clear();
      if (this._scrollRectMask.parent === this.pixiObject) {
        this.pixiObject.removeChild(this._scrollRectMask);
      }
    }
    this._scrollRectContainer = null;
    this._scrollRectMask = null;
  }
  static isPointerEventType(type) {
    return (
      type === FlashMouseEvent.CLICK ||
      type === FlashMouseEvent.DOUBLE_CLICK ||
      type === FlashMouseEvent.MOUSE_DOWN ||
      type === FlashMouseEvent.MOUSE_MOVE ||
      type === FlashMouseEvent.MOUSE_OUT ||
      type === FlashMouseEvent.MOUSE_OVER ||
      type === FlashMouseEvent.MOUSE_UP
    );
  }
  static getGlobalPoint(event) {
    let global = event?.global ?? event?.data?.global ?? null;
    return global == null ? null : { x: global.x, y: global.y };
  }
  static getClickCount(event) {
    let detail = Number(event?.detail);
    return !Number.isFinite(detail) || detail <= 0 ? 0 : Math.trunc(detail);
  }
  static isModifierKeyDown(event, key) {
    return !!event?.[key];
  }
};
