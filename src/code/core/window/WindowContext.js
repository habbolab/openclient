var WindowContext = class WindowContext {
  static {
    __name(this, "WindowContext");
  }
  static INPUT_MODE_MOUSE = 0;
  static INPUT_MODE_TOUCH = 1;
  static ERROR_UNKNOWN = 0;
  static ERROR_INVALID_WINDOW = 1;
  static ERROR_WINDOW_NOT_FOUND = 2;
  static ERROR_WINDOW_ALREADY_EXISTS = 3;
  static ERROR_UNKNOWN_WINDOW_TYPE = 4;
  static ERROR_DURING_EVENT_HANDLING = 5;
  static inputEventQueue = null;
  static inputEventProcessor = null;
  static inputModeFlag = WindowContext.INPUT_MODE_MOUSE;
  static _renderer = null;
  static _displayStage = null;
  inputEventTrackers;
  _linkEventTrackers;
  _eventProcessorState;
  _localization;
  _rootDisplayObject;
  _throwErrors = true;
  _lastError = null;
  _lastErrorCode = -1;
  _windowServices;
  _windowParser;
  _windowFactory;
  _widgetFactory;
  _resourceManager;
  _desktopWindow;
  _substituteParent;
  _disposed = false;
  _updating = false;
  _rendering = false;
  _name;
  _configuration;
  stageResizedHandler = __name((...e) => {
    if (this._desktopWindow === null || this._desktopWindow.disposed || this._rootDisplayObject === null) return;
    let t;
    let r;
    if (this._rootDisplayObject instanceof Stage) {
      t = this._rootDisplayObject.stageWidth;
      r = this._rootDisplayObject.stageHeight;
    } else {
      t = this._rootDisplayObject.width;
      r = this._rootDisplayObject.height;
    }
    if (t >= 10 && r >= 10) {
      if (this._desktopWindow.width === t && this._desktopWindow.height === r) return;
      this._desktopWindow.limits.maxWidth = t;
      this._desktopWindow.limits.maxHeight = r;
      this._desktopWindow.setRectangle(this._desktopWindow.x, this._desktopWindow.y, t, r);
    }
  }, "stageResizedHandler");
  static get inputMode() {
    return WindowContext.inputModeFlag;
  }
  static set inputMode(e) {
    switch (
      (WindowContext.inputEventQueue !== null &&
        isDisposableObject(WindowContext.inputEventQueue) &&
        WindowContext.inputEventQueue.dispose(),
      WindowContext.inputEventProcessor !== null &&
        isDisposableObject(WindowContext.inputEventProcessor) &&
        WindowContext.inputEventProcessor.dispose(),
      e)
    ) {
      case WindowContext.INPUT_MODE_MOUSE:
        WindowContext.inputEventQueue = new MouseEventQueue(WindowContext._displayStage);
        WindowContext.inputEventProcessor = new MouseEventProcessor();
        try {
          Multitouch.inputMode = MultitouchInputMode.NONE;
        } catch {}
        break;
      case WindowContext.INPUT_MODE_TOUCH:
        WindowContext.inputEventQueue = new TabletEventQueue(WindowContext._displayStage);
        WindowContext.inputEventProcessor = new TabletEventProcessor();
        try {
          Multitouch.inputMode = MultitouchInputMode.TOUCH_POINT;
        } catch {}
        break;
      default:
        throw ((WindowContext.inputMode = WindowContext.INPUT_MODE_MOUSE), new Error(`Unknown input mode ${e}`));
    }
  }
  get disposed() {
    return this._disposed;
  }
  constructor(
    name,
    windowRenderer,
    windowFactory,
    widgetFactory,
    resourceManager,
    localization,
    configuration,
    rootDisplayObject,
    f,
    linkEventTrackers,
  ) {
    this._name = name;
    WindowContext._renderer = windowRenderer;
    this._localization = localization;
    this._configuration = configuration;
    this._rootDisplayObject = rootDisplayObject;
    this._windowServices = new ServiceManager(this, rootDisplayObject);
    this._windowFactory = windowFactory;
    this._widgetFactory = widgetFactory;
    this._resourceManager = resourceManager;
    this._windowParser = new WindowParser(this);
    this.inputEventTrackers = [];
    this._linkEventTrackers = linkEventTrackers;
    if (WindowContext._displayStage === null) {
      if (this._rootDisplayObject instanceof Stage) {
        WindowContext._displayStage = this._rootDisplayObject;
      } else {
        if (this._rootDisplayObject.stage !== null) {
          WindowContext._displayStage = this._rootDisplayObject.stage;
        }
      }
    }
    Classes.init();
    let b = f ?? new FlashRectangle(0, 0, 800, 600);
    this._desktopWindow = new DesktopController();
    this._desktopWindow.constructWindow(
      `_CONTEXT_DESKTOP_${this._name}`,
      0,
      0,
      0,
      this,
      b,
      null,
      null,
      null,
      null,
      0,
      "",
    );
    this._desktopWindow.limits.maxWidth = b.width;
    this._desktopWindow.limits.maxHeight = b.height;
    this._rootDisplayObject.addChild(this._desktopWindow.getDisplayObject());
    this._rootDisplayObject.doubleClickEnabled = true;
    this._rootDisplayObject.addEventListener(FlashEvent.RESIZE, this.stageResizedHandler);
    this._eventProcessorState = new EventProcessorState(
      windowRenderer,
      this._desktopWindow,
      this._desktopWindow,
      null,
      null,
      null,
      this.inputEventTrackers,
    );
    WindowContext.inputMode = WindowContext.INPUT_MODE_MOUSE;
    this._substituteParent = new SubstituteParentController();
    this._substituteParent.constructWindow(
      SubstituteParentController.NAME,
      0,
      0,
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
      this,
      new FlashRectangle(0, 0, 1, 1),
      null,
      null,
      null,
      null,
      0,
      "",
    );
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._rootDisplayObject !== null) {
        this._rootDisplayObject.removeEventListener(FlashEvent.RESIZE, this.stageResizedHandler);
      }
      if (this._rootDisplayObject !== null && this._desktopWindow !== null) {
        let displayObject = this._desktopWindow.getDisplayObject();
        if (displayObject !== null) {
          this._rootDisplayObject.removeChild(displayObject);
        }
      }
      this._desktopWindow?.destroy();
      this._desktopWindow = null;
      this._substituteParent?.destroy();
      this._substituteParent = null;
      if (this._windowServices !== null && isDisposableObject(this._windowServices)) {
        this._windowServices.dispose();
      }
      this._windowServices = null;
      this._windowParser?.dispose();
      this._windowParser = null;
      WindowContext._renderer = null;
      this._localization = null;
      this._rootDisplayObject = null;
      this._windowFactory = null;
      this._widgetFactory = null;
      this._resourceManager = null;
    }
  }
  getLastError() {
    return this._lastError;
  }
  getLastErrorCode() {
    return this._lastErrorCode;
  }
  handleError(lastErrorCode, lastError) {
    this._lastError = lastError;
    this._lastErrorCode = lastErrorCode;
    if (this._throwErrors) throw lastError;
  }
  flushError() {
    this._lastError = null;
    this._lastErrorCode = -1;
  }
  getWindowServices() {
    if (this._windowServices === null) throw new Error("Window services are not available.");
    return this._windowServices;
  }
  getWindowParser() {
    if (this._windowParser === null) throw new Error("Window parser is not available.");
    return this._windowParser;
  }
  getWindowFactory() {
    if (this._windowFactory === null) throw new Error("Window factory is not available.");
    return this._windowFactory;
  }
  getDesktopWindow() {
    if (this._desktopWindow === null) throw new Error("Desktop window is not available.");
    return this._desktopWindow;
  }
  findWindowByName(e) {
    return this._desktopWindow?.findChildByName(e) ?? null;
  }
  findWindowByTag(e) {
    return this._desktopWindow?.findChildByTag(e) ?? null;
  }
  groupChildrenWithTag(e, t, r = 0) {
    return this._desktopWindow === null ? 0 : this._desktopWindow.groupChildrenWithTag(e, t, r);
  }
  registerLocalizationListener(e, windowModel) {
    this._localization?.registerListener(e, windowModel);
  }
  removeLocalizationListener(e, windowModel) {
    this._localization?.removeListener(e, windowModel);
  }
  create(e, t, r, a, s, o, callback, windowModel, f, l = null, b = "", _ = null) {
    t ??= "";
    let windowClassByType = Classes.getWindowClassByType(r);
    if (windowClassByType === null) {
      this.handleError(
        WindowContext.ERROR_UNKNOWN_WINDOW_TYPE,
        new Error(`Failed to solve implementation for window "${e}"!`),
      );
      return null;
    }
    let p = windowModel;
    if (p === null && (s & WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) !== 0) {
      p = this._substituteParent;
    }
    let m = windowClassByType;
    let v = new m();
    v.constructWindow(e, r, a, s, this, o, p ?? this.getDesktopWindow(), callback, l, _, f, b);
    if (t.length > 0) {
      v.caption = t;
    }
    return v;
  }
  destroy(windowModel) {
    if (windowModel === this._desktopWindow) {
      this._desktopWindow = null;
    }
    if (windowModel.state !== WindowState.WINDOW_STATE_DISPOSED) {
      windowModel.destroy();
    }
    return true;
  }
  invalidate(windowModel, t, r) {
    if (!this.disposed && WindowContext._renderer !== null) {
      WindowContext._renderer.addToRenderQueue(windowModel, t, r);
    }
  }
  update(e) {
    this._updating = true;
    if (this._lastError !== null) {
      let lastError = this._lastError;
      throw ((this._lastError = null), lastError);
    }
    if (WindowContext.inputEventProcessor !== null && WindowContext.inputEventQueue !== null) {
      WindowContext.inputEventProcessor.process(this._eventProcessorState, WindowContext.inputEventQueue);
    }
    this._updating = false;
  }
  render(e) {
    this._rendering = true;
    WindowContext._renderer?.render();
    this._rendering = false;
  }
  addMouseEventTracker(inputEventTracker) {
    if (!this.inputEventTrackers.includes(inputEventTracker)) {
      this.inputEventTrackers.push(inputEventTracker);
    }
  }
  removeMouseEventTracker(inputEventTracker) {
    let index = this.inputEventTrackers.indexOf(inputEventTracker);
    if (index > -1) {
      this.inputEventTrackers.splice(index, 1);
    }
  }
  getResourceManager() {
    if (this._resourceManager === null) throw new Error("Resource manager is not available.");
    return this._resourceManager;
  }
  getWidgetFactory() {
    if (this._widgetFactory === null) throw new Error("Widget factory is not available.");
    return this._widgetFactory;
  }
  get linkEventTrackers() {
    return this._linkEventTrackers;
  }
};
