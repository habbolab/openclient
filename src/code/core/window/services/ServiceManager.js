var ServiceManager = class {
  static {
    __name(this, "ServiceManager");
  }
  _serviceFlags = 0;
  _widgetRoot;
  _disposed = false;
  _windowContext;
  _mouseDraggingService;
  _mouseScalingService;
  _mouseListenerService;
  _focusManagerService;
  _toolTipAgentService;
  _gestureAgentService;
  constructor(e, t) {
    this._widgetRoot = t;
    this._windowContext = e;
    this._mouseDraggingService = new WindowMouseDragger(t);
    this._mouseScalingService = new WindowMouseScaler(t);
    this._mouseListenerService = new WindowMouseListener(t);
    this._focusManagerService = new FocusManager(t);
    this._toolTipAgentService = new WindowToolTipAgent(t);
    this._gestureAgentService = new GestureAgentService();
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (this._mouseDraggingService !== null) {
      this._mouseDraggingService.dispose();
      this._mouseDraggingService = null;
    }
    if (this._mouseScalingService !== null) {
      this._mouseScalingService.dispose();
      this._mouseScalingService = null;
    }
    if (this._mouseListenerService !== null) {
      this._mouseListenerService.dispose();
      this._mouseListenerService = null;
    }
    if (this._focusManagerService !== null) {
      this._focusManagerService.dispose();
      this._focusManagerService = null;
    }
    if (this._toolTipAgentService !== null) {
      this._toolTipAgentService.dispose();
      this._toolTipAgentService = null;
    }
    if (this._gestureAgentService !== null) {
      this._gestureAgentService.dispose();
      this._gestureAgentService = null;
    }
    this._serviceFlags = 0;
    this._widgetRoot = null;
    this._windowContext = null;
    this._disposed = true;
  }
  getMouseDraggingService() {
    if (this._mouseDraggingService === null) throw new Error("Window mouse dragging service has been disposed.");
    return this._mouseDraggingService;
  }
  getMouseScalingService() {
    if (this._mouseScalingService === null) throw new Error("Window mouse scaling service has been disposed.");
    return this._mouseScalingService;
  }
  getMouseListenerService() {
    if (this._mouseListenerService === null) throw new Error("Window mouse listener service has been disposed.");
    return this._mouseListenerService;
  }
  getFocusManagerService() {
    if (this._focusManagerService === null) throw new Error("Window focus manager service has been disposed.");
    return this._focusManagerService;
  }
  getToolTipAgentService() {
    if (this._toolTipAgentService === null) throw new Error("Window tooltip agent service has been disposed.");
    return this._toolTipAgentService;
  }
  getGestureAgentService() {
    if (this._gestureAgentService === null) throw new Error("Window gesture agent service has been disposed.");
    return this._gestureAgentService;
  }
};
