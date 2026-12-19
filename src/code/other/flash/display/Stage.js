var Stage = class extends DisplayObjectContainer {
  static {
    __name(this, "Stage");
  }
  _focus = null;
  _eventBoundary = new EventBoundary(this.getPixiContainer());
  _nativeHitTargetCache = new WeakMap();
  frameRate = 60;
  _quality = "high";
  get quality() {
    return this._quality;
  }
  set quality(e) {
    this._quality = e;
    TextField.defaultStageQuality = e;
  }
  _mousePosition = new FlashPoint();
  _ra519591ac9733e = false;
  invalidate() {
    this._ra519591ac9733e = true;
  }
  _rf6cd3a2baf9a84() {
    let e = this._ra519591ac9733e;
    this._ra519591ac9733e = false;
    return e;
  }
  get focus() {
    return this._focus;
  }
  set focus(e) {
    if (this._focus === e) return;
    let t = this._focus;
    this._focus = e;
    t?.dispatchEvent(new FlashFocusEvent(FlashFocusEvent.FOCUS_OUT, true));
    if (e != null && this._focus === e) {
      e.dispatchEvent(new FlashFocusEvent(FlashFocusEvent.FOCUS_IN, true));
    }
  }
  _r3197faf107a697(e, t = this.focus ?? this) {
    if (!(this.hasCaptureListener(e.type) && ((e.target = t), this.dispatchCaptureEvent(e), e.isPropagationStopped))) {
      t.dispatchEvent(e);
    }
  }
  dispatchEvent(e) {
    let t = super.dispatchEvent(e);
    if (
      !(e instanceof FlashKeyboardEvent) ||
      e.type !== FlashKeyboardEvent.KEY_DOWN ||
      e.keyCode !== 9 ||
      e.isDefaultPrevented() ||
      (e.target instanceof TextField && e.target.canEditSelection())
    )
      return t;
    e.preventDefault();
    let r = e.target instanceof DisplayObject ? e.target : this.focus;
    this.moveFocusToNextTextField(r, e.shiftKey);
    return t;
  }
  get stage() {
    return this;
  }
  set stage(e) {}
  resolveStage() {
    return this;
  }
  usesPointerEventBinding() {
    return false;
  }
  get stageWidth() {
    return this.width;
  }
  get stageHeight() {
    return this.height;
  }
  get mouseX() {
    return this._mousePosition.x;
  }
  get mouseY() {
    return this._mousePosition.y;
  }
  setMousePosition(e, t) {
    this._mousePosition.x = e;
    this._mousePosition.y = t;
  }
  resolveNativeHitTarget(e) {
    return e.target instanceof DisplayObject && e.target !== this
      ? e.target.getPixiContainer()
      : (this._nativeHitTargetCache.has(e) ||
          this._nativeHitTargetCache.set(e, this._eventBoundary.hitTest(e.stageX, e.stageY) ?? null),
        this._nativeHitTargetCache.get(e) ?? null);
  }
  setFrameRate(e) {
    if (this.frameRate !== e) {
      this.frameRate = e;
      this.dispatchEvent(new FlashEvent(FlashEvent.FRAME_RATE_CHANGE));
    }
  }
  moveFocusToNextTextField(e = null, t = false) {
    let r = this.findNextFocusableTextField(e ?? this.focus, t);
    if (r == null) return false;
    let a = e ?? this.focus ?? this;
    let s = new FlashFocusEvent(FlashFocusEvent.KEY_FOCUS_CHANGE, true, true);
    this._r3197faf107a697(s, a);
    return s.isDefaultPrevented() ? false : ((this.focus = r), r.setSelection(0, r.length), true);
  }
  findNextFocusableTextField(e, t) {
    let r = [];
    this.collectVisibleDisplayObjects(this, r);
    if (r.length === 0) return null;
    let a = e == null ? -1 : r.indexOf(e);
    if (a >= 0) {
      let c = a + (t ? -1 : 1);
      let f = t ? -1 : r.length;
      let l = t ? -1 : 1;
      for (let b = c; b !== f; b += l) {
        let _ = r[b];
        if (_ !== e && this.isFocusableTextField(_)) return _;
      }
      return null;
    }
    let s = t ? r.length - 1 : 0;
    let o = t ? -1 : r.length;
    let d = t ? -1 : 1;
    for (let c = s; c !== o; c += d) {
      let f = r[c];
      if (this.isFocusableTextField(f)) return f;
    }
    return null;
  }
  collectVisibleDisplayObjects(e, t) {
    if (!(e !== this && !e.visible)) {
      t.push(e);
      for (let r of e.getDisplayChildren()) this.collectVisibleDisplayObjects(r, t);
    }
  }
  isFocusableTextField(e) {
    return e instanceof TextField && e._r50f488a3218447 && e.canEditSelection();
  }
};
