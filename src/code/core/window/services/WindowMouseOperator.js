var WindowMouseOperator = class {
  static {
    __name(this, "WindowMouseOperator");
  }
  _widgetRoot;
  _window;
  _working;
  _offset;
  _mouse;
  _delta;
  _flags;
  _disposed = false;
  handler = __name((...args) => {
    let event = args[0];
    if (!(
      !this._working ||
      event == null ||
      this._window === null ||
      this._widgetRoot === null ||
      this._mouse === null
    )) {
      if (event.type === FlashEvent.ENTER_FRAME) {
        if (this._window.disposed) {
          this.end(this._window);
        } else {
          if (this._mouse.x !== this._widgetRoot.mouseX || this._mouse.y !== this._widgetRoot.mouseY) {
            this.operate(this._widgetRoot.mouseX, this._widgetRoot.mouseY);
            this._mouse.x = this._widgetRoot.mouseX;
            this._mouse.y = this._widgetRoot.mouseY;
          }
        }
        return;
      }
      if (event instanceof FlashMouseEvent && event.type === FlashMouseEvent.MOUSE_UP) {
        this.end(this._window);
      }
    }
  }, "handler");
  clientWindowDestroyed = __name((...args) => {
    if (this._window !== null) {
      this.end(this._window);
    }
  }, "clientWindowDestroyed");
  get disposed() {
    return this._disposed;
  }
  constructor(widgetRoot) {
    this._widgetRoot = widgetRoot;
    this._delta = new FlashPoint();
    this._mouse = new FlashPoint();
    this._offset = new FlashPoint();
    this._working = false;
    this._flags = 0;
    this._window = null;
  }
  dispose() {
    if (this._window !== null) {
      this.end(this._window);
    }
    this._offset = null;
    this._mouse = null;
    this._delta = null;
    this._widgetRoot = null;
    this._disposed = true;
  }
  begin(window, flags = 0) {
    this._flags = flags;
    let previousWindow = this._window;
    if (this._window !== null) {
      this.end(this._window);
    }
    if (!window.disposed && this._widgetRoot !== null && this._mouse !== null && this._offset !== null) {
      this._widgetRoot.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.handler);
      this._widgetRoot.addEventListener(FlashMouseEvent.MOUSE_UP, this.handler);
      this._widgetRoot.addEventListener(FlashEvent.ENTER_FRAME, this.handler);
      this._mouse.x = this._widgetRoot.mouseX;
      this._mouse.y = this._widgetRoot.mouseY;
      this._window = window;
      this.getMousePositionRelativeTo(window, this._mouse, this._offset);
      this._window.addEventListener(WindowEvent.WINDOW_EVENT_DESTROYED, this.clientWindowDestroyed);
      this._working = true;
    }
    return previousWindow;
  }
  end(windowModel) {
    let window = this._window;
    if (this._working && this._window === windowModel && this._widgetRoot !== null) {
      this._widgetRoot.removeEventListener(FlashMouseEvent.MOUSE_DOWN, this.handler);
      this._widgetRoot.removeEventListener(FlashMouseEvent.MOUSE_UP, this.handler);
      this._widgetRoot.removeEventListener(FlashEvent.ENTER_FRAME, this.handler);
      if (!this._window.disposed) {
        this._window.removeEventListener(WindowEvent.WINDOW_EVENT_DESTROYED, this.clientWindowDestroyed);
      }
      this._window = null;
      this._working = false;
    }
    return window;
  }
  operate(mouseX, mouseY) {
    if (!(this._mouse === null || this._delta === null || this._offset === null || this._window === null)) {
      this._mouse.x = mouseX;
      this._mouse.y = mouseY;
      this.getMousePositionRelativeTo(this._window, this._mouse, this._delta);
      this._window.offset(this._delta.x - this._offset.x, this._delta.y - this._offset.y);
    }
  }
  getMousePositionRelativeTo(windowModel, mouse, position) {
    windowModel.getGlobalPosition(position);
    position.x = mouse.x - position.x;
    position.y = mouse.y - position.y;
  }
};
