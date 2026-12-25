var GroupInvitationSettingsView = class {
  constructor(controller) {
    this._controller = controller;
    this._window = controller.createFrame("group_invitation_settings");
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this.mode.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onModeChanged);
    this._window.center();
  }
  static {
    __name(this, "GroupInvitationSettingsView");
  }
  _window;
  _currentMode = -1;
  _pendingRequest = false;
  _updating = false;
  _disposed = false;
  show() {
    this._window.visible = true;
    this._window.activate();
  }
  hide() {
    this._updating = true;
    this.mode.selection = this.mode.selection;
    this._updating = false;
    this._window.visible = false;
  }
  setPendingRequest(pendingRequest) {
    this._pendingRequest = pendingRequest;
    WindowUtils.disableSection(this.mode, pendingRequest || this._currentMode < 0);
  }
  applySettingsResult(resultCode, currentMode) {
    this._updating = true;
    if (resultCode === 0) {
      this._currentMode = currentMode;
    }
    this.mode.selection = this._currentMode;
    this._updating = false;
    this.setPendingRequest(false);
  }
  onClose = __name(() => this.hide(), "onClose");
  onModeChanged = __name(() => {
    if (!(
      this._updating ||
      this._pendingRequest ||
      this._currentMode < 0 ||
      this.mode.selection === this._currentMode
    )) {
      this._controller.setInvitationSettingsMode(this.mode.selection);
    }
  }, "onModeChanged");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.closeButton.removeEventListener(WindowMouseEvent.CLICK, this.onClose);
      this.mode.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onModeChanged);
      this._window.dispose();
    }
  }
  get disposed() {
    return this._disposed;
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get mode() {
    return this._window.findChildByName("invitation_mode");
  }
};
