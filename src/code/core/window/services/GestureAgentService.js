var GestureAgentService = class {
  static {
    __name(this, "GestureAgentService");
  }
  _disposed = false;
  _working = false;
  _window = null;
  _timer = null;
  _flags = 0;
  _callback = null;
  _deltaX = 0;
  _deltaY = 0;
  operate = __name((...args) => {
    this._deltaX *= 0.75;
    this._deltaY *= 0.75;
    if (Math.abs(this._deltaX) <= 1 && Math.abs(this._deltaY) <= 1) {
      if (this._window !== null) {
        this.end(this._window);
      }
    } else {
      if (this._callback !== null) {
        this._callback(this._deltaX, this._deltaY);
      }
    }
  }, "operate");
  clientWindowDestroyed = __name((...args) => {
    if (this._window !== null) {
      this.end(this._window);
    }
  }, "clientWindowDestroyed");
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (this._window !== null) {
      this.end(this._window);
    }
    this._disposed = true;
  }
  begin(window, callback, flags, deltaX, deltaY) {
    this._flags = flags;
    let previousWindow = this._window;
    if (this._window !== null) {
      this.end(this._window);
    }
    if (!window.disposed) {
      this._window = window;
      this._window.addEventListener(WindowEvent.WINDOW_EVENT_DESTROYED, this.clientWindowDestroyed);
      this._callback = callback;
      this._working = true;
      this._deltaX = deltaX;
      this._deltaY = deltaY;
      this._timer = new Timer(40, 0);
      this._timer.addEventListener(TimerEvent.TIMER, this.operate);
      this._timer.start();
    }
    return previousWindow;
  }
  end(windowModel) {
    let window = this._window;
    if (this._timer !== null) {
      this._timer.stop();
      this._timer.removeEventListener(TimerEvent.TIMER, this.operate);
      this._timer = null;
    }
    if (this._working && this._window === windowModel) {
      if (!this._window.disposed) {
        this._window.removeEventListener(WindowEvent.WINDOW_EVENT_DESTROYED, this.clientWindowDestroyed);
      }
      this._window = null;
      this._callback = null;
      this._working = false;
    }
    return window;
  }
};
