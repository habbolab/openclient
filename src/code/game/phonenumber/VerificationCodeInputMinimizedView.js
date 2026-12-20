var VerificationCodeInputMinimizedView = class VerificationCodeInputMinimizedView {
  static {
    __name(this, "VerificationCodeInputMinimizedView");
  }
  static BG_COLOR_LIGHT = 4286084205;
  static BG_COLOR_DARK = 4283781966;
  _component;
  _window = null;
  constructor(component) {
    this._component = component;
    this.createWindow();
  }
  get window() {
    if (this._window == null) throw new Error("Verification code minimized window is not available.");
    return this._window;
  }
  dispose() {
    this._window?.removeEventListener(WindowMouseEvent.CLICK, this.onWindowClick);
    this._window?.dispose();
    this._window = null;
    this._component = null;
  }
  createWindow() {
    if (this._window != null || this._component == null) return;
    this._window = this._component.windowManager.buildFromXML(
      this._component.assets.getAssetByName("phonenumber_verify_minimized_xml")?.content,
    );
    this._window?.addEventListener(WindowMouseEvent.CLICK, this.onWindowClick);
    this._window?.addEventListener(WindowMouseEvent.OVER, this.onContainerMouseOver);
    this._window?.addEventListener(WindowMouseEvent.OUT, this.onContainerMouseOut);
    let childByTag = this._window?.findChildByTag("BGCOLOR");
    if (childByTag != null) {
      childByTag.color = VerificationCodeInputMinimizedView.BG_COLOR_DARK;
    }
  }
  onWindowClick = __name((event) => {
    this._component?.setVerifyViewMinimized(false);
  }, "onWindowClick");
  onContainerMouseOver = __name((event) => {
    let childByTag = this._window?.findChildByTag("BGCOLOR");
    if (childByTag != null) {
      childByTag.color = VerificationCodeInputMinimizedView.BG_COLOR_LIGHT;
    }
  }, "onContainerMouseOver");
  onContainerMouseOut = __name((event) => {
    let childByTag = this._window?.findChildByTag("BGCOLOR");
    if (childByTag != null) {
      childByTag.color = VerificationCodeInputMinimizedView.BG_COLOR_DARK;
    }
  }, "onContainerMouseOut");
};
