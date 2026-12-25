var WiredUICutsceneView = class extends WiredUICutsceneBaseView {
  constructor(host, submitViewInput) {
    super(host);
    this._host = host;
    this._submitViewInput = submitViewInput;
  }
  static {
    __name(this, "WiredUICutsceneView");
  }
  _desktop = null;
  _data;
  _page = 0;
  _pendingRequestId = 0;
  get data() {
    return this._data;
  }
  show(data) {
    this._data = data;
    this._pendingRequestId = 0;
    this._page = 0;
    this.initialize(
      (option) => this._submitViewInput(option.inputKey, ""),
      (page) => this.onPageButtonClick(page),
    );
    if (!this._desktop) {
      this._desktop = this.window.desktop;
      this._desktop.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
      this._host.roomEngine.events?.addEventListener?.(
        RoomEngineEvent.CINEMATIC_CAMERA_CONTROL,
        this.onCinematicCameraControl,
      );
    }
    this.layout();
    this.scrollOptionsToTop();
    this.window.visible = true;
    this.window.activate();
  }
  layout() {
    let desktop = this._desktop;
    let verticalInset = (this._host.roomEngine.isCinematicCameraActive ? Math.round(desktop.height * 0.12) : 0) + 12;
    let bottomEdge = desktop.height - Math.max(80, verticalInset);
    this.render(this._data, Math.min(520, desktop.width - 32), bottomEdge - verticalInset, this._page);
    this.window.x = Math.floor((desktop.width - this.window.width) / 2);
    this.window.y = Math.max(8, bottomEdge - this.window.height);
  }
  onPageButtonClick(event) {
    if (this._pendingRequestId === 0) {
      this._page += event.window === this.previousPageButton ? -1 : 1;
      this.layout();
      this.scrollOptionsToTop();
    }
  }
  onDesktopResized = __name((event) => {
    if (event instanceof WindowEvent && event.window === this._desktop && this.window.visible) {
      this.layout();
    }
  }, "onDesktopResized");
  onCinematicCameraControl = __name(() => {
    if (this.window.visible) {
      this.layout();
    }
  }, "onCinematicCameraControl");
  hide() {
    this._pendingRequestId = 0;
    if (this.window) {
      this.window.visible = false;
    }
  }
  tryLockInput() {
    return false;
  }
  tryBeginRequest(pendingRequestId, input) {
    return !this.window?.visible || this._pendingRequestId !== 0
      ? false
      : ((this._pendingRequestId = pendingRequestId), true);
  }
  onInputResult(requestId, input, accepted, value) {
    if (this._pendingRequestId === requestId) {
      this._pendingRequestId = 0;
      if (accepted) {
        this.hide();
      }
    }
  }
  dispose() {
    if (!this.disposed) {
      if (this._desktop) {
        this._desktop.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
        this._host.roomEngine.events?.removeEventListener?.(
          RoomEngineEvent.CINEMATIC_CAMERA_CONTROL,
          this.onCinematicCameraControl,
        );
        this._desktop = null;
      }
      super.dispose();
    }
  }
};
