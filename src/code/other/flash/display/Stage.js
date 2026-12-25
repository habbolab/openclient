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
  set quality(quality) {
    this._quality = quality;
    TextField.defaultStageQuality = quality;
  }
  _mousePosition = new FlashPoint();
  _isRenderRequested = false;
  invalidate() {
    this._isRenderRequested = true;
  }
  consumeRenderRequest() {
    let isRenderRequested = this._isRenderRequested;
    this._isRenderRequested = false;
    return isRenderRequested;
  }
  get focus() {
    return this._focus;
  }
  set focus(focus) {
    if (this._focus === focus) return;
    let previousFocus = this._focus;
    this._focus = focus;
    previousFocus?.dispatchEvent(new FlashFocusEvent(FlashFocusEvent.FOCUS_OUT, true));
    if (focus != null && this._focus === focus) {
      focus.dispatchEvent(new FlashFocusEvent(FlashFocusEvent.FOCUS_IN, true));
    }
  }
  dispatchKeyboardEventWithCapture(event, target = this.focus ?? this) {
    if (!(
      this.hasCaptureListener(event.type) &&
      ((event.target = target), this.dispatchCaptureEvent(event), event.isPropagationStopped)
    )) {
      target.dispatchEvent(event);
    }
  }
  dispatchEvent(event) {
    let result = super.dispatchEvent(event);
    if (
      !(event instanceof FlashKeyboardEvent) ||
      event.type !== FlashKeyboardEvent.KEY_DOWN ||
      event.keyCode !== 9 ||
      event.isDefaultPrevented() ||
      (event.target instanceof TextField && event.target.canEditSelection())
    )
      return result;
    event.preventDefault();
    let focusTarget = event.target instanceof DisplayObject ? event.target : this.focus;
    this.moveFocusToNextTextField(focusTarget, event.shiftKey);
    return result;
  }
  get stage() {
    return this;
  }
  set stage(stage) {}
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
  setMousePosition(x, y) {
    this._mousePosition.x = x;
    this._mousePosition.y = y;
  }
  resolveNativeHitTarget(event) {
    return event.target instanceof DisplayObject && event.target !== this
      ? event.target.getPixiContainer()
      : (this._nativeHitTargetCache.has(event) ||
          this._nativeHitTargetCache.set(event, this._eventBoundary.hitTest(event.stageX, event.stageY) ?? null),
        this._nativeHitTargetCache.get(event) ?? null);
  }
  setFrameRate(frameRate) {
    if (this.frameRate !== frameRate) {
      this.frameRate = frameRate;
      this.dispatchEvent(new FlashEvent(FlashEvent.FRAME_RATE_CHANGE));
    }
  }
  moveFocusToNextTextField(current = null, backwards = false) {
    let nextFocusableTextField = this.findNextFocusableTextField(current ?? this.focus, backwards);
    if (nextFocusableTextField == null) return false;
    let eventTarget = current ?? this.focus ?? this;
    let flashFocusEvent = new FlashFocusEvent(FlashFocusEvent.KEY_FOCUS_CHANGE, true, true);
    this.dispatchKeyboardEventWithCapture(flashFocusEvent, eventTarget);
    return flashFocusEvent.isDefaultPrevented()
      ? false
      : ((this.focus = nextFocusableTextField),
        nextFocusableTextField.setSelection(0, nextFocusableTextField.length),
        true);
  }
  findNextFocusableTextField(current, backwards) {
    let displayObjects = [];
    this.collectVisibleDisplayObjects(this, displayObjects);
    if (displayObjects.length === 0) return null;
    let currentIndex = current == null ? -1 : displayObjects.indexOf(current);
    if (currentIndex >= 0) {
      let firstIndex = currentIndex + (backwards ? -1 : 1);
      let endIndex = backwards ? -1 : displayObjects.length;
      let step = backwards ? -1 : 1;
      for (let index = firstIndex; index !== endIndex; index += step) {
        let candidate = displayObjects[index];
        if (candidate !== current && this.isFocusableTextField(candidate)) return candidate;
      }
      return null;
    }
    let startIndex = backwards ? displayObjects.length - 1 : 0;
    let stopIndex = backwards ? -1 : displayObjects.length;
    let stride = backwards ? -1 : 1;
    for (let index = startIndex; index !== stopIndex; index += stride) {
      let candidate = displayObjects[index];
      if (this.isFocusableTextField(candidate)) return candidate;
    }
    return null;
  }
  collectVisibleDisplayObjects(displayObject, result) {
    if (!(displayObject !== this && !displayObject.visible)) {
      result.push(displayObject);
      for (let child of displayObject.getDisplayChildren()) this.collectVisibleDisplayObjects(child, result);
    }
  }
  isFocusableTextField(displayObject) {
    return displayObject instanceof TextField && displayObject._isKeyboardFocusable && displayObject.canEditSelection();
  }
};
