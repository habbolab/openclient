var HintManager = class HintManager {
  constructor(windowManager) {
    this._windowManager = windowManager;
  }
  static {
    __name(this, "HintManager");
  }
  static HINT_TARGET_GAP = 10;
  static HINT_START_DISTANCE = 400;
  static HINT_MOVE_STEP = 15;
  _registeredWindows = new Map();
  _activeHint = null;
  _hint = null;
  _targetRect = null;
  get disposed() {
    return this._windowManager == null;
  }
  dispose() {
    if (!this.disposed) {
      this.hideHint();
      this._registeredWindows.clear();
      this._activeHint = null;
      this._windowManager = null;
    }
  }
  registerWindow(key, windowModel, style) {
    if (this._registeredWindows.has(key)) {
      this.unregisterWindow(key);
    }
    this._registeredWindows.set(key, new RegisteredHintWindow(windowModel, key, style));
  }
  unregisterWindow(key) {
    if (this.activeKey === key) {
      this.hideHint();
    }
    this._registeredWindows.delete(key);
  }
  showHint(key, startPoint = null) {
    let registeredWindow = this._registeredWindows.get(key) ?? null;
    if (
      !(registeredWindow == null || registeredWindow.window == null || key === this.activeKey) &&
      (this.hideHint(),
      (this._hint = registeredWindow.window.context?.create(
        "",
        "",
        WindowType.WINDOW_TYPE_STATIC_BITMAP_WRAPPER,
        0,
        0,
        null,
        null,
        null,
        0,
      )),
      this._hint != null)
    ) {
      this._hint.fitSizeToContents = true;
      this._hint.visible = false;
      this._hint.assetUri =
        registeredWindow.style === HintArrowOrientationEnum.ARROW_VERTICAL
          ? "common_green_arrow_vertical"
          : "common_green_arrow_horizontal";
      this._activeHint = registeredWindow;
      this._targetRect = this.getTargetRect(registeredWindow.window);
      if (this._targetRect == null) {
        this.hideHint();
        return;
      }
      if (startPoint != null) {
        this.animateHint(startPoint);
        return;
      }
      this._windowManager?.registerUpdateReceiver(this, 10);
      this.update(0);
    }
  }
  hideHint() {
    this._windowManager?.removeUpdateReceiver(this);
    this._activeHint = null;
    this._targetRect = null;
    if (this._hint == null) return;
    let motionByTarget = Motions.getMotionByTarget(this._hint);
    if (motionByTarget != null) {
      Motions.removeMotion(motionByTarget);
    }
    this._hint.dispose();
    this._hint = null;
  }
  hideMatchingHint(key) {
    if (key === this.activeKey) {
      this.hideHint();
    }
  }
  update(elapsedMs) {
    if (this._activeHint == null || this._hint == null) return;
    let flashPoint = new FlashPoint();
    this._activeHint.window.getGlobalPosition(flashPoint);
    if (flashPoint.x === 0 && flashPoint.y === 0) return;
    let zoomX = this._hint.zoomX;
    let zoomY = this._hint.zoomY;
    switch (this._activeHint.style) {
      case HintArrowOrientationEnum.ARROW_VERTICAL: {
        if (flashPoint.y - this._hint.height - HintManager.HINT_TARGET_GAP > 0) {
          let targetY = flashPoint.y - this._hint.height;
          if (this._hint.y === 0) {
            this._hint.y = Math.max(targetY - HintManager.HINT_START_DISTANCE, HintManager.HINT_MOVE_STEP);
          }
          if (targetY - this._hint.y > HintManager.HINT_MOVE_STEP + HintManager.HINT_TARGET_GAP) {
            this._hint.y += HintManager.HINT_MOVE_STEP;
          } else {
            this._hint.y = targetY - HintManager.HINT_TARGET_GAP - 5 * Math.abs(Math.sin(getTimer() * 0.003));
          }
          this._hint.zoomY = 1;
        } else {
          let targetY = flashPoint.y + this._activeHint.window.height;
          if (this._hint.y === 0) {
            let stageHeight =
              this._windowManager?.context.displayObjectContainer_?.stage?.stageHeight ??
              this._windowManager?.context.displayObjectContainer_?.height ??
              this._hint.height;
            this._hint.y = Math.min(stageHeight - this._hint.height, this._hint.y + HintManager.HINT_START_DISTANCE);
          }
          if (targetY - this._hint.y > HintManager.HINT_MOVE_STEP + HintManager.HINT_TARGET_GAP) {
            this._hint.y -= HintManager.HINT_MOVE_STEP;
          } else {
            this._hint.y = targetY + HintManager.HINT_TARGET_GAP + 5 * Math.abs(Math.sin(getTimer() * 0.003));
          }
          this._hint.zoomY = -1;
        }
        this._hint.x = flashPoint.x + (this._activeHint.window.width - this._hint.width) / 2;
        break;
      }
      default:
        if (flashPoint.x + this._activeHint.window.width / 2 > this._activeHint.window.desktop.width / 2) {
          this._hint.x =
            flashPoint.x - this._hint.width - HintManager.HINT_TARGET_GAP - 5 * Math.abs(Math.sin(getTimer() * 0.003));
          this._hint.zoomX = 1;
        } else {
          this._hint.x =
            flashPoint.x +
            this._activeHint.window.width +
            HintManager.HINT_TARGET_GAP +
            5 * Math.abs(Math.sin(getTimer() * 0.003));
          this._hint.zoomX = -1;
        }
        this._hint.y = flashPoint.y + (this._activeHint.window.height - this._hint.height) / 2;
        break;
    }
    if (this._hint.zoomX !== zoomX || this._hint.zoomY !== zoomY) {
      this._hint.invalidate();
    }
    this._hint.visible = this._activeHint.window.visible;
  }
  animateHint(startPoint) {
    if (this._hint == null || this._targetRect == null) return;
    this._hint.x = startPoint.x;
    this._hint.y = startPoint.y;
    this._hint.visible = true;
    let deltaX = startPoint.x - this._targetRect.x;
    let deltaY = startPoint.y - this._targetRect.y;
    let distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    let duration = 500 - Math.abs((1 / Math.max(distance, 1)) * 100 * 500 * 0.5);
    let width = this._hint.width;
    let height = this._hint.height;
    this._hint.width *= 0.4;
    this._hint.height *= 0.4;
    let queue = new Queue(
      new Combo(
        new EaseOut(new MoveTo(this._hint, duration, this._targetRect.x, this._targetRect.y), 1),
        new ResizeTo(this._hint, duration, width, height),
      ),
      new Callback(() => {
        this._windowManager?.registerUpdateReceiver(this, 10);
        this.update(0);
      }),
    );
    Motions.runMotion(queue);
  }
  getTargetRect(windowModel) {
    if (this._hint == null || this._activeHint == null) return null;
    let flashRectangle = new FlashRectangle();
    let flashPoint = new FlashPoint();
    switch ((windowModel.getGlobalPosition(flashPoint), this._activeHint.style)) {
      case HintArrowOrientationEnum.ARROW_VERTICAL:
        if (flashPoint.y - this._hint.height - HintManager.HINT_TARGET_GAP > 0) {
          flashRectangle.y = flashPoint.y - this._hint.height - HintManager.HINT_TARGET_GAP;
        } else {
          flashRectangle.y = flashPoint.y + windowModel.height + HintManager.HINT_TARGET_GAP;
        }
        flashRectangle.x = flashPoint.x + (windowModel.width - this._hint.width) / 2;
        break;
      default:
        if (flashPoint.x + windowModel.width / 2 > windowModel.desktop.width / 2) {
          flashRectangle.x = flashPoint.x - this._hint.width - HintManager.HINT_TARGET_GAP;
        } else {
          flashRectangle.x = flashPoint.x + windowModel.width + HintManager.HINT_TARGET_GAP;
        }
        flashRectangle.y = flashPoint.y + (windowModel.height - this._hint.height) / 2;
        break;
    }
    return flashRectangle;
  }
  get activeKey() {
    return this._activeHint?.key ?? null;
  }
};
