var WindowState = class {
  static {
    __name(this, "WindowState");
  }
  static WINDOW_STATE_DEFAULT = 0;
  static WINDOW_STATE_ACTIVE = 1;
  static WINDOW_STATE_FOCUSED = 2;
  static WINDOW_STATE_HOVERING = 4;
  static WINDOW_STATE_SELECTED = 8;
  static WINDOW_STATE_PRESSED = 16;
  static WINDOW_STATE_DISABLED = 32;
  static WINDOW_STATE_LOCKED = 64;
  static WINDOW_STATE_DISPOSED = 1 << 30;
};
