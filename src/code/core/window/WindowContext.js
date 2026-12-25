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
  stageResizedHandler = __name((...args) => {
    if (this._desktopWindow === null || this._desktopWindow.disposed || this._rootDisplayObject === null) return;
    let width;
    let height;
    if (this._rootDisplayObject instanceof Stage) {
      width = this._rootDisplayObject.stageWidth;
      height = this._rootDisplayObject.stageHeight;
    } else {
      width = this._rootDisplayObject.width;
      height = this._rootDisplayObject.height;
    }
    if (width >= 10 && height >= 10) {
      if (this._desktopWindow.width === width && this._desktopWindow.height === height) return;
      this._desktopWindow.limits.maxWidth = width;
      this._desktopWindow.limits.maxHeight = height;
      this._desktopWindow.setRectangle(this._desktopWindow.x, this._desktopWindow.y, width, height);
    }
  }, "stageResizedHandler");
  static get inputMode() {
    return WindowContext.inputModeFlag;
  }
  static set inputMode(mode) {
    switch (
      (WindowContext.inputEventQueue !== null &&
        isDisposableObject(WindowContext.inputEventQueue) &&
        WindowContext.inputEventQueue.dispose(),
      WindowContext.inputEventProcessor !== null &&
        isDisposableObject(WindowContext.inputEventProcessor) &&
        WindowContext.inputEventProcessor.dispose(),
      mode)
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
        throw ((WindowContext.inputMode = WindowContext.INPUT_MODE_MOUSE), new Error(`Unknown input mode ${mode}`));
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
    rectangle,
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
    let desktopRectangle = rectangle ?? new FlashRectangle(0, 0, 800, 600);
    this._desktopWindow = new DesktopController();
    this._desktopWindow.constructWindow(
      `_CONTEXT_DESKTOP_${this._name}`,
      0,
      0,
      0,
      this,
      desktopRectangle,
      null,
      null,
      null,
      null,
      0,
      "",
    );
    this._desktopWindow.limits.maxWidth = desktopRectangle.width;
    this._desktopWindow.limits.maxHeight = desktopRectangle.height;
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
  findWindowByName(name) {
    return this._desktopWindow?.findChildByName(name) ?? null;
  }
  findWindowByTag(tag) {
    return this._desktopWindow?.findChildByTag(tag) ?? null;
  }
  groupChildrenWithTag(tag, windows, depth = 0) {
    return this._desktopWindow === null ? 0 : this._desktopWindow.groupChildrenWithTag(tag, windows, depth);
  }
  registerLocalizationListener(key, windowModel) {
    this._localization?.registerListener(key, windowModel);
  }
  removeLocalizationListener(key, windowModel) {
    this._localization?.removeListener(key, windowModel);
  }
  create(
    name,
    caption,
    type,
    style,
    param,
    rectangle,
    callback,
    windowModel,
    id,
    properties = null,
    dynamicStyle = "",
    tags = null,
  ) {
    caption ??= "";
    let windowClassByType = Classes.getWindowClassByType(type);
    if (windowClassByType === null) {
      this.handleError(
        WindowContext.ERROR_UNKNOWN_WINDOW_TYPE,
        new Error(`Failed to solve implementation for window "${name}"!`),
      );
      return null;
    }
    let parentWindow = windowModel;
    if (parentWindow === null && (param & WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT) !== 0) {
      parentWindow = this._substituteParent;
    }
    let windowClass = windowClassByType;
    let createdWindow = new windowClass();
    createdWindow.constructWindow(
      name,
      type,
      style,
      param,
      this,
      rectangle,
      parentWindow ?? this.getDesktopWindow(),
      callback,
      properties,
      tags,
      id,
      dynamicStyle,
    );
    if (caption.length > 0) {
      createdWindow.caption = caption;
    }
    return createdWindow;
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
  invalidate(windowModel, region, redrawFlag) {
    if (!this.disposed && WindowContext._renderer !== null) {
      WindowContext._renderer.addToRenderQueue(windowModel, region, redrawFlag);
    }
  }
  update(unused) {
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
  render(unused) {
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
