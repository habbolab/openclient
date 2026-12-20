var VariableFxStackAddition = class VariableFxStackAddition {
  constructor(configId, variableId, manager, assetProvider, rendererRegistry) {
    this._configId = configId;
    this._variableId = variableId;
    this._manager = manager;
    this._assetProvider = assetProvider;
    this._rendererRegistry = rendererRegistry;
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
  set isPartOfStack(isPartOfStack) {
    if (this._isPartOfStack !== isPartOfStack) {
      this._isPartOfStack = isPartOfStack;
      this._spriteApplied = false;
    }
  }
  get contributesToStackLayout() {
    return this._showing && !this._invisible;
  }
  get invisible() {
    return this._invisible;
  }
  show(variableFxStatusModelEntry, currentTime) {
    let changed = false;
    if (this._manager == null) return false;
    let config = this._manager.getConfig(this._configId);
    if (config == null) return this.hide(currentTime);
    this._createdAt = variableFxStatusModelEntry.createdAt;
    let configUpdateId = this._manager.getConfigUpdateId(this._configId);
    let isInitialize = variableFxStatusModelEntry.isInitialize || variableFxStatusModelEntry.invisible;
    let variableFxStatusData = new VariableFxStatusData(
      variableFxStatusModelEntry.value,
      variableFxStatusModelEntry.overrideMinValue,
      variableFxStatusModelEntry.overrideMaxValue,
      variableFxStatusModelEntry.extra.clone(),
      isInitialize,
    );
    if (this._visualizer == null || this._configUpdateId !== configUpdateId) {
      this.disposeVisualizer();
      this._visualizer = new VariableFxVisualizer(
        config,
        variableFxStatusData,
        currentTime,
        this._assetProvider,
        this._rendererRegistry,
      );
      this._configUpdateId = configUpdateId;
      this._statusUpdateId = variableFxStatusModelEntry.updateId;
      changed = true;
    } else {
      if (this._statusUpdateId !== variableFxStatusModelEntry.updateId) {
        this._visualizer.updateData(variableFxStatusData, currentTime);
        this._statusUpdateId = variableFxStatusModelEntry.updateId;
        changed = true;
      }
    }
    if (this._isFinished) {
      changed = true;
    }
    this._isFinished = false;
    return variableFxStatusModelEntry.invisible
      ? this.startInvisibleFade(currentTime) || changed
      : ((this._invisible || !this._showing) && (changed = true),
        (this._invisible = false),
        (this._showing = true),
        this.startFade(255, VariableFxStackAddition.FADE_IN_DURATION_MS, currentTime) || changed);
  }
  hide(currentTime) {
    let changed = this._invisible;
    this._invisible = false;
    return !this._showing && this._fadeTargetAlpha === 0
      ? (this._alpha === 0 && ((changed = changed || !this._isFinished), this.finishHidden()), changed)
      : ((changed = true),
        (this._showing = false),
        (changed = this.startFade(0, VariableFxStackAddition.FADE_OUT_DURATION_MS, currentTime) || changed),
        this._alpha === 0 && ((changed = changed || !this._isFinished), this.finishHidden()),
        changed);
  }
  update(roomObjectSprite, scale) {
    let timer = getTimer();
    this.updateFade(timer);
    this.updateVisualizer(timer);
    this.applyToSprite(roomObjectSprite);
  }
  animate(roomObjectSprite) {
    let timer = getTimer();
    let changed = this.updateFade(timer);
    if (this.updateVisualizer(timer)) {
      changed = true;
    }
    return !changed && this._spriteApplied ? false : (this.applyToSprite(roomObjectSprite), true);
  }
  dispose() {
    this.disposeVisualizer();
    this._manager = null;
    this._assetProvider = null;
    this._rendererRegistry = null;
  }
  startFade(fadeTargetAlpha, fadeDurationMs, fadeStartTime) {
    let faded = this.updateFade(fadeStartTime);
    return this._fadeTargetAlpha === fadeTargetAlpha
      ? faded
      : ((this._fadeStartTime = fadeStartTime),
        (this._fadeStartAlpha = this._alpha),
        (this._fadeTargetAlpha = fadeTargetAlpha),
        (this._fadeDurationMs = fadeDurationMs),
        true);
  }
  updateFade(time) {
    if (this._alpha === this._fadeTargetAlpha) return false;
    let progress =
      this._fadeDurationMs <= 0 ? 1 : Math.max(0, Math.min(1, (time - this._fadeStartTime) / this._fadeDurationMs));
    let alpha = Math.round(this._fadeStartAlpha + (this._fadeTargetAlpha - this._fadeStartAlpha) * progress) | 0;
    return alpha === this._alpha
      ? false
      : ((this._alpha = alpha), this._alpha === 0 && !this._showing && !this._invisible && this.finishHidden(), true);
  }
  finishHidden() {
    this._isFinished = true;
    this.disposeVisualizer();
  }
  updateVisualizer(time) {
    return this._visualizer == null || (this._invisible && !this._showing && this._alpha <= 0)
      ? false
      : this._visualizer.needsUpdate(time)
        ? this._visualizer.update(time)
        : false;
  }
  applyToSprite(roomObjectSprite) {
    if (roomObjectSprite == null) {
      this._spriteApplied = false;
      return;
    }
    if (this._visualizer == null || this._alpha <= 0) {
      roomObjectSprite.alpha = 0;
      roomObjectSprite.visible = false;
      this._spriteApplied = true;
      return;
    }
    let frame = this._visualizer.frame;
    if (frame == null || frame.bitmapData == null) {
      roomObjectSprite.alpha = 0;
      roomObjectSprite.visible = false;
      this._spriteApplied = true;
      return;
    }
    roomObjectSprite.asset = frame.bitmapData;
    roomObjectSprite.offsetX = -Math.trunc(frame.bitmapData.width / 2) + frame.anchorX;
    roomObjectSprite.offsetY = this._isPartOfStack ? frame.anchorY : -frame.bitmapData.height + frame.anchorY;
    roomObjectSprite.relativeDepth = VariableFxStackAddition.DEFAULT_RELATIVE_DEPTH;
    roomObjectSprite.alpha = this._alpha;
    roomObjectSprite.visible = true;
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
  startInvisibleFade(time) {
    let changed = !this._invisible || this._showing;
    this._invisible = true;
    this._showing = false;
    return this.startFade(0, VariableFxStackAddition.FADE_OUT_DURATION_MS, time) || changed;
  }
};
