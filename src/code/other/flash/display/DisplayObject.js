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
  constructor(e) {
    super();
    this.pixiObject = e ?? new Container();
    this.pixiObject.roundPixels = 1;
    this._displayTransform = new FlashTransform(this);
    this.updateEventMode();
  }
  get graphics() {
    this._graphics ??= new FlashGraphics(this);
    return this._graphics;
  }
  attachGraphics(e) {
    this.getContentContainer().addChildAt(e, 0);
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
  addEventListener(e, t, r = false, a = 0, s = false) {
    super.addEventListener(e, t, r, a, s);
    if (this.usesPointerEventBinding() && DisplayObject.isPointerEventType(e)) {
      this.bindPointerEvents();
    }
  }
  dispatchEvent(e) {
    if (!(e instanceof FlashEvent)) return false;
    let t = super.dispatchEvent(e);
    if (e.bubbles && !e.isPropagationStopped) {
      this.parent?.dispatchEvent(e);
    }
    return t;
  }
  resolveStage() {
    return this.stage;
  }
  get x() {
    return this.pixiObject.position.x;
  }
  set x(e) {
    this.pixiObject.position.x = e;
  }
  get y() {
    return this.pixiObject.position.y;
  }
  set y(e) {
    this.pixiObject.position.y = e;
  }
  get width() {
    return this.pixiObject.width;
  }
  set width(e) {
    this.pixiObject.width = e;
  }
  get height() {
    return this.pixiObject.height;
  }
  set height(e) {
    this.pixiObject.height = e;
  }
  get alpha() {
    return this.pixiObject.alpha;
  }
  set alpha(e) {
    this.pixiObject.alpha = e;
    this.updateFilterAlpha();
  }
  get scaleX() {
    return this.pixiObject.scale.x;
  }
  set scaleX(e) {
    this.pixiObject.scale.x = e;
  }
  get scaleY() {
    return this.pixiObject.scale.y;
  }
  set scaleY(e) {
    this.pixiObject.scale.y = e;
  }
  get visible() {
    return this.pixiObject.visible;
  }
  set visible(e) {
    this.pixiObject.visible = e;
  }
  get blendMode() {
    return this._blendMode;
  }
  set blendMode(e) {
    if (this._blendMode !== e) {
      this._blendMode = e;
      if (e === BlendMode.LAYER) {
        this._layerBlendFilter = new AlphaFilterExport();
        this.pixiObject.once("destroyed", this.destroyLayerBlendFilter, this);
      } else {
        this.pixiObject.off("destroyed", this.destroyLayerBlendFilter, this);
        this.destroyLayerBlendFilter();
      }
      this.pixiObject.blendMode = e === BlendMode.LAYER ? BlendMode.NORMAL : e;
      this.updatePixiFilters();
    }
  }
  get name() {
    return this.pixiObject.label ?? "";
  }
  set name(e) {
    this.pixiObject.label = e;
  }
  get mouseEnabled() {
    return this._mouseEnabled;
  }
  set mouseEnabled(e) {
    this._mouseEnabled = e;
    this.updateEventMode();
  }
  get doubleClickEnabled() {
    return this._doubleClickEnabled;
  }
  set doubleClickEnabled(e) {
    this._doubleClickEnabled = e;
    this.updateEventMode();
  }
  get filters() {
    return this._displayFilters;
  }
  set filters(e) {
    let t = this._displayFilters;
    let r = this._pixiFilters;
    this._displayFilters = e;
    this._pixiFilters = convertDisplayFilters(e, this.pixiObject);
    this.updatePixiFilters();
    destroyConvertedFilters([...t, ...e], r);
  }
  get mask() {
    return this._displayMask;
  }
  set mask(e) {
    this._displayMask = e;
    this.applyMaskTarget(this.resolveMaskTarget());
  }
  get scrollRect() {
    return this._scrollRect?.clone() ?? null;
  }
  set scrollRect(e) {
    this._scrollRect = e?.clone() ?? null;
    this.updateScrollRect();
  }
  get parent() {
    return this._displayParent;
  }
  set parent(e) {
    this._displayParent = e;
  }
  get stage() {
    return this._rendererDisplayStage;
  }
  set stage(e) {
    this._rendererDisplayStage = e;
  }
  get transform() {
    return this._displayTransform;
  }
  setColorTransformFilter(e) {
    this._colorTransformFilter = e;
    this.updatePixiFilters();
  }
  get mouseX() {
    let e = this.stage;
    return e === null ? 0 : this.globalToLocal(new FlashPoint(e.mouseX, e.mouseY)).x;
  }
  get mouseY() {
    let e = this.stage;
    return e === null ? 0 : this.globalToLocal(new FlashPoint(e.mouseX, e.mouseY)).y;
  }
  globalToLocal(e) {
    let t = this.pixiObject.toLocal({ x: e.x, y: e.y });
    return new FlashPoint(t.x, t.y);
  }
  localToGlobal(e) {
    let t = this.pixiObject.toGlobal({ x: e.x, y: e.y });
    return new FlashPoint(t.x, t.y);
  }
  getBounds(e = null) {
    let t = this.pixiObject.getLocalBounds();
    let r = [
      new FlashPoint(t.x, t.y),
      new FlashPoint(t.x + t.width, t.y),
      new FlashPoint(t.x, t.y + t.height),
      new FlashPoint(t.x + t.width, t.y + t.height),
    ].map((o) => {
      let d = this.localToGlobal(o);
      return e == null ? d : e.globalToLocal(d);
    });
    let a = Math.min(...r.map((o) => o.x));
    let s = Math.min(...r.map((o) => o.y));
    return new FlashRectangle(a, s, Math.max(...r.map((o) => o.x)) - a, Math.max(...r.map((o) => o.y)) - s);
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
  applyMaskTarget(e) {
    this.pixiObject.mask = e;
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
    let e = this.pixiObject;
    e.hitArea ??= {
      contains: __name((t, r) => {
        if (this._scrollRect != null)
          return t >= 0 && r >= 0 && t < this._scrollRect.width && r < this._scrollRect.height;
        let a = this.pixiObject.getLocalBounds();
        return !Number.isFinite(a.x) || !Number.isFinite(a.y) || !Number.isFinite(a.width) || !Number.isFinite(a.height)
          ? false
          : t >= a.x && r >= a.y && t < a.x + a.width && r < a.y + a.height;
      }, "contains"),
    };
    e.on?.("pointerdown", (t) => this.dispatchPointerEvent(FlashMouseEvent.MOUSE_DOWN, t, true));
    e.on?.("pointermove", (t) => this.dispatchPointerEvent(FlashMouseEvent.MOUSE_MOVE, t, true));
    e.on?.("pointerup", (t) => this.dispatchPointerEvent(FlashMouseEvent.MOUSE_UP, t, false));
    e.on?.("pointerover", (t) => this.dispatchPointerEvent(FlashMouseEvent.MOUSE_OVER, t, false));
    e.on?.("pointerout", (t) => this.dispatchPointerEvent(FlashMouseEvent.MOUSE_OUT, t, false));
    if (!this.isClickBridged()) {
      e.on?.("click", (t) => this.dispatchPointerEvent(FlashMouseEvent.CLICK, t, false));
      e.on?.("dblclick", (t) => this.dispatchPointerEvent(FlashMouseEvent.DOUBLE_CLICK, t, false));
    }
    this._pointerEventsBound = true;
  }
  dispatchPointerEvent(e, t, r) {
    let a = DisplayObject.getGlobalPoint(t);
    if (a == null) return;
    let s = this.pixiObject.toLocal(a);
    let o = new FlashMouseEvent(
      e,
      false,
      false,
      s.x,
      s.y,
      null,
      isShortcutModifierPressed(t ?? {}),
      DisplayObject.isModifierKeyDown(t, "altKey"),
      DisplayObject.isModifierKeyDown(t, "shiftKey"),
      r,
      0,
      a.x,
      a.y,
      DisplayObject.getClickCount(t),
    );
    this.dispatchEvent(o);
    if (o.isPropagationStopped || o.isImmediatePropagationStopped || o.isDefaultPrevented()) {
      let d = t;
      if (o.isImmediatePropagationStopped) {
        d?.stopImmediatePropagation?.();
      }
      if (o.isPropagationStopped) {
        d?.stopPropagation?.();
      }
      if (o.isDefaultPrevented()) {
        d?.preventDefault?.();
      }
    }
  }
  updatePixiFilters() {
    let e = this._colorTransformFilter == null ? this._pixiFilters : [...this._pixiFilters, this._colorTransformFilter];
    for (let r of e) r.habboUpdateDisplayAlpha?.(this.alpha);
    let t = this._layerBlendFilter == null ? e : [this._layerBlendFilter, ...e];
    this.pixiObject.filters = t.length > 0 ? t : null;
  }
  destroyLayerBlendFilter() {
    this._layerBlendFilter?.destroy();
    this._layerBlendFilter = null;
  }
  updateFilterAlpha() {
    let e = this._colorTransformFilter == null ? this._pixiFilters : [...this._pixiFilters, this._colorTransformFilter];
    for (let t of e) t.habboUpdateDisplayAlpha?.(this.alpha);
  }
  updateScrollRect() {
    if (this._scrollRect == null) {
      this.removeScrollRect();
      return;
    }
    let e = this.getOrCreateScrollRectContainer();
    let t = this.getOrCreateScrollRectMask();
    e.position.x = -this._scrollRect.x;
    e.position.y = -this._scrollRect.y;
    e.mask = t;
    t.clear();
    if (this._scrollRect.width > 0 && this._scrollRect.height > 0) {
      t.rect(0, 0, this._scrollRect.width, this._scrollRect.height).fill({ color: 16777215, alpha: 1 });
    }
  }
  getOrCreateScrollRectContainer() {
    if (this._scrollRectContainer != null) return this._scrollRectContainer;
    let e = new Container();
    e.roundPixels = 1;
    let t = [...this.pixiObject.children];
    for (let r of t) {
      this.pixiObject.removeChild(r);
      e.addChild(r);
    }
    this.pixiObject.addChild(e);
    this._scrollRectContainer = e;
    return e;
  }
  getOrCreateScrollRectMask() {
    if (this._scrollRectMask != null) return this._scrollRectMask;
    let e = new Graphics();
    this.pixiObject.addChild(e);
    this._scrollRectMask = e;
    return e;
  }
  removeScrollRect() {
    let e = this._scrollRectContainer;
    if (e == null) return;
    e.mask = null;
    e.position.x = 0;
    e.position.y = 0;
    let t = [...e.children];
    for (let r of t) {
      e.removeChild(r);
      this.pixiObject.addChild(r);
    }
    if (e.parent === this.pixiObject) {
      this.pixiObject.removeChild(e);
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
  static isPointerEventType(e) {
    return (
      e === FlashMouseEvent.CLICK ||
      e === FlashMouseEvent.DOUBLE_CLICK ||
      e === FlashMouseEvent.MOUSE_DOWN ||
      e === FlashMouseEvent.MOUSE_MOVE ||
      e === FlashMouseEvent.MOUSE_OUT ||
      e === FlashMouseEvent.MOUSE_OVER ||
      e === FlashMouseEvent.MOUSE_UP
    );
  }
  static getGlobalPoint(e) {
    let t = e?.global ?? e?.data?.global ?? null;
    return t == null ? null : { x: t.x, y: t.y };
  }
  static getClickCount(e) {
    let t = Number(e?.detail);
    return !Number.isFinite(t) || t <= 0 ? 0 : Math.trunc(t);
  }
  static isModifierKeyDown(e, t) {
    return !!e?.[t];
  }
};
