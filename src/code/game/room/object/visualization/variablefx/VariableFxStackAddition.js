var VariableFxStackAddition = class VariableFxStackAddition {
  constructor(e, t, r, a, s) {
    this._configId = e;
    this._variableId = t;
    this._manager = r;
    this._assetProvider = a;
    this._rendererRegistry = s;
    this._id = VariableFxStackAddition._nextId++;
  }
  static {
    __name(this, "VariableFxStackAddition");
  }
  static FADE_IN_DURATION_MS = 150;
  static FADE_OUT_DURATION_MS = 350;
  static DEFAULT_RELATIVE_DEPTH = -0.2;
  static _nextId = 1e4;
  _id;
  _createdAt = 0;
  _visualizer = null;
  _statusUpdateId = -1;
  _configUpdateId = -1;
  _isPartOfStack = false;
  _showing = false;
  _invisible = false;
  _isFinished = false;
  _alpha = 0;
  _fadeStartTime = 0;
  _fadeStartAlpha = 0;
  _fadeTargetAlpha = 0;
  _fadeDurationMs = 0;
  _spriteApplied = false;
  get id() {
    return this._id;
  }
  get configId() {
    return this._configId;
  }
  get variableId() {
    return this._variableId;
  }
  get createdAt() {
    return this._createdAt;
  }
  get isFinished() {
    return this._isFinished;
  }
  get requiresAnimationTick() {
    return (
      !this._spriteApplied ||
      this._alpha !== this._fadeTargetAlpha ||
      (this._visualizer != null && this._visualizer.requiresAnimationTick)
    );
  }
  get disposed() {
    return this._manager == null;
  }
  get isPartOfStack() {
    return this._isPartOfStack;
  }
  set isPartOfStack(e) {
    if (this._isPartOfStack !== e) {
      this._isPartOfStack = e;
      this._spriteApplied = false;
    }
  }
  get contributesToStackLayout() {
    return this._showing && !this._invisible;
  }
  get invisible() {
    return this._invisible;
  }
  show(e, t) {
    let r = false;
    if (this._manager == null) return false;
    let a = this._manager.getConfig(this._configId);
    if (a == null) return this.hide(t);
    this._createdAt = e.createdAt;
    let s = this._manager.getConfigUpdateId(this._configId);
    let o = e.isInitialize || e.invisible;
    let d = new VariableFxStatusData(e.value, e.overrideMinValue, e.overrideMaxValue, e.extra.clone(), o);
    if (this._visualizer == null || this._configUpdateId !== s) {
      this.disposeVisualizer();
      this._visualizer = new VariableFxVisualizer(a, d, t, this._assetProvider, this._rendererRegistry);
      this._configUpdateId = s;
      this._statusUpdateId = e.updateId;
      r = true;
    } else {
      if (this._statusUpdateId !== e.updateId) {
        this._visualizer.updateData(d, t);
        this._statusUpdateId = e.updateId;
        r = true;
      }
    }
    if (this._isFinished) {
      r = true;
    }
    this._isFinished = false;
    return e.invisible
      ? this.startInvisibleFade(t) || r
      : ((this._invisible || !this._showing) && (r = true),
        (this._invisible = false),
        (this._showing = true),
        this.startFade(255, VariableFxStackAddition.FADE_IN_DURATION_MS, t) || r);
  }
  hide(e) {
    let t = this._invisible;
    this._invisible = false;
    return !this._showing && this._fadeTargetAlpha === 0
      ? (this._alpha === 0 && ((t = t || !this._isFinished), this.finishHidden()), t)
      : ((t = true),
        (this._showing = false),
        (t = this.startFade(0, VariableFxStackAddition.FADE_OUT_DURATION_MS, e) || t),
        this._alpha === 0 && ((t = t || !this._isFinished), this.finishHidden()),
        t);
  }
  update(e, t) {
    let r = getTimer();
    this.updateFade(r);
    this.updateVisualizer(r);
    this.applyToSprite(e);
  }
  animate(e) {
    let t = getTimer();
    let r = this.updateFade(t);
    if (this.updateVisualizer(t)) {
      r = true;
    }
    return !r && this._spriteApplied ? false : (this.applyToSprite(e), true);
  }
  dispose() {
    this.disposeVisualizer();
    this._manager = null;
    this._assetProvider = null;
    this._rendererRegistry = null;
  }
  startFade(e, t, r) {
    let a = this.updateFade(r);
    return this._fadeTargetAlpha === e
      ? a
      : ((this._fadeStartTime = r),
        (this._fadeStartAlpha = this._alpha),
        (this._fadeTargetAlpha = e),
        (this._fadeDurationMs = t),
        true);
  }
  updateFade(e) {
    if (this._alpha === this._fadeTargetAlpha) return false;
    let t = this._fadeDurationMs <= 0 ? 1 : Math.max(0, Math.min(1, (e - this._fadeStartTime) / this._fadeDurationMs));
    let r = Math.round(this._fadeStartAlpha + (this._fadeTargetAlpha - this._fadeStartAlpha) * t) | 0;
    return r === this._alpha
      ? false
      : ((this._alpha = r), this._alpha === 0 && !this._showing && !this._invisible && this.finishHidden(), true);
  }
  finishHidden() {
    this._isFinished = true;
    this.disposeVisualizer();
  }
  updateVisualizer(e) {
    return this._visualizer == null || (this._invisible && !this._showing && this._alpha <= 0)
      ? false
      : this._visualizer.needsUpdate(e)
        ? this._visualizer.update(e)
        : false;
  }
  applyToSprite(e) {
    if (e == null) {
      this._spriteApplied = false;
      return;
    }
    if (this._visualizer == null || this._alpha <= 0) {
      e.alpha = 0;
      e.visible = false;
      this._spriteApplied = true;
      return;
    }
    let t = this._visualizer.frame;
    if (t == null || t.bitmapData == null) {
      e.alpha = 0;
      e.visible = false;
      this._spriteApplied = true;
      return;
    }
    e.asset = t.bitmapData;
    e.offsetX = -Math.trunc(t.bitmapData.width / 2) + t.anchorX;
    e.offsetY = this._isPartOfStack ? t.anchorY : -t.bitmapData.height + t.anchorY;
    e.relativeDepth = VariableFxStackAddition.DEFAULT_RELATIVE_DEPTH;
    e.alpha = this._alpha;
    e.visible = true;
    this._spriteApplied = true;
  }
  disposeVisualizer() {
    if (this._visualizer != null) {
      this._visualizer.dispose();
      this._visualizer = null;
    }
    this._configUpdateId = -1;
    this._statusUpdateId = -1;
    this._spriteApplied = false;
  }
  startInvisibleFade(e) {
    let t = !this._invisible || this._showing;
    this._invisible = true;
    this._showing = false;
    return this.startFade(0, VariableFxStackAddition.FADE_OUT_DURATION_MS, e) || t;
  }
};
