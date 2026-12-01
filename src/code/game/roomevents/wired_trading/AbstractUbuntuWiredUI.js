var AbstractUbuntuWiredUI = class {
  static {
    __name(this, "AbstractUbuntuWiredUI");
  }
  _framePreset = null;
  _footerPreset;
  _roomEvents;
  _presetManager;
  _disposed = false;
  _abstractUbuntuWiredUILocationInitialized = false;
  constructor(e, t) {
    this._roomEvents = e;
    this._presetManager = t;
    this._footerPreset = this.createFooterPreset();
  }
  createFooterPreset() {
    return this.presetManager.createFooterPreset(
      () => this.onSaveClicked(),
      () => this.onCloseClicked(),
    );
  }
  get footerPreset() {
    return this._footerPreset;
  }
  onSaveClicked = __name(() => {}, "onSaveClicked");
  onCloseClicked = __name(() => {
    this.hide();
  }, "onCloseClicked");
  isShowing() {
    return this._framePreset != null && this._framePreset.window.parent != null && this._framePreset.window.visible;
  }
  get xOffsetFromCenter() {
    return 0;
  }
  showFrame() {
    if (!this.isShowing()) {
      let e = this._roomEvents.windowManager.getDesktop(1);
      e?.addChild(this._framePreset.window);
      if (!this.isRememberLocation || !this._abstractUbuntuWiredUILocationInitialized) {
        this._framePreset.window.center();
        this._framePreset.window.x += this.xOffsetFromCenter;
        this._abstractUbuntuWiredUILocationInitialized = true;
      }
    }
    this._framePreset.window.activate();
  }
  get window() {
    return this._framePreset.window;
  }
  forgetLocation() {
    this._abstractUbuntuWiredUILocationInitialized = false;
  }
  get isRememberLocation() {
    return false;
  }
  get isBoundToParentRect() {
    return false;
  }
  hide() {
    this.hideFrame();
  }
  hideFrame() {
    if (this.isShowing()) {
      let e = this._roomEvents.windowManager.getDesktop(1);
      e?.removeChild(this._framePreset.window);
    }
  }
  set framePreset(e) {
    this._framePreset = e;
    if (this.isBoundToParentRect) {
      e.window.setParamFlag(WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT, true);
    }
  }
  get framePreset() {
    return this._framePreset;
  }
  get roomEvents() {
    return this._roomEvents;
  }
  get localization() {
    return this._roomEvents.localization;
  }
  get presetManager() {
    return this._presetManager;
  }
  dispose() {
    if (!this._disposed) {
      this._framePreset.dispose();
      this._framePreset = null;
      this._footerPreset = null;
      this._roomEvents = null;
      this._presetManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
