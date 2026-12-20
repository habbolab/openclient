var CalendarArrowButton = class CalendarArrowButton {
  constructor(assetLibraryCollection, window, direction, callback) {
    this._window = window;
    this._callback = callback;
    switch ((this._window && (this._window.procedure = this.procedure), direction)) {
      case CalendarArrowButton.DIRECTION_BACK:
        this._activeBitmap = assetLibraryCollection.getAssetByName("arrow_back_active")?.content?.clone() ?? null;
        this._inactiveBitmap = assetLibraryCollection.getAssetByName("arrow_back_inactive")?.content?.clone() ?? null;
        this._hiliteBitmap = assetLibraryCollection.getAssetByName("arrow_back_hilite")?.content?.clone() ?? null;
        break;
      case CalendarArrowButton.DIRECTION_NEXT:
        this._activeBitmap = assetLibraryCollection.getAssetByName("arrow_next_active")?.content?.clone() ?? null;
        this._inactiveBitmap = assetLibraryCollection.getAssetByName("arrow_next_inactive")?.content?.clone() ?? null;
        this._hiliteBitmap = assetLibraryCollection.getAssetByName("arrow_next_hilite")?.content?.clone() ?? null;
        break;
    }
    this._unpressedPosition = new FlashPoint(this._window?.x ?? 0, this._window?.y ?? 0);
    this.updateWindow();
  }
  static {
    __name(this, "CalendarArrowButton");
  }
  static DIRECTION_BACK = 0;
  static DIRECTION_NEXT = 1;
  static STATE_INACTIVE = 0;
  static STATE_ACTIVE = 1;
  static STATE_HILITE = 2;
  static PRESSED_OFFSET_PIXELS = new FlashPoint(1, 1);
  _state = CalendarArrowButton.STATE_INACTIVE;
  _pressed = false;
  _unpressedPosition;
  _inactiveBitmap = null;
  _activeBitmap = null;
  _hiliteBitmap = null;
  dispose() {
    this._activeBitmap = null;
    this._hiliteBitmap = null;
    this._inactiveBitmap = null;
    if (this._window != null) {
      this._window.procedure = null;
    }
    this._window = null;
    this._callback = null;
  }
  get disposed() {
    return this._window == null;
  }
  activate() {
    if (this._state !== CalendarArrowButton.STATE_ACTIVE && this._state !== CalendarArrowButton.STATE_HILITE) {
      this._state = CalendarArrowButton.STATE_ACTIVE;
    }
    this.updateWindow();
  }
  deactivate() {
    this._state = CalendarArrowButton.STATE_INACTIVE;
    this.updateWindow();
  }
  isInactive() {
    return this._state === CalendarArrowButton.STATE_INACTIVE;
  }
  updateWindow() {
    if (this._window != null) {
      switch (this._state) {
        case CalendarArrowButton.STATE_INACTIVE:
          this._window.bitmap = this._inactiveBitmap;
          break;
        case CalendarArrowButton.STATE_HILITE:
          this._window.bitmap = this._hiliteBitmap;
          break;
        case CalendarArrowButton.STATE_ACTIVE:
          this._window.bitmap = this._activeBitmap;
          break;
      }
      if (this._pressed) {
        this._window.x = this._unpressedPosition.x + CalendarArrowButton.PRESSED_OFFSET_PIXELS.x;
        this._window.y = this._unpressedPosition.y + CalendarArrowButton.PRESSED_OFFSET_PIXELS.y;
      } else {
        this._window.position = this._unpressedPosition;
      }
    }
  }
  procedure = __name((event, window) => {
    if (event instanceof WindowMouseEvent) {
      switch (event.type) {
        case WindowMouseEvent.OVER:
          if (this._state !== CalendarArrowButton.STATE_INACTIVE) {
            this._state = CalendarArrowButton.STATE_HILITE;
          }
          break;
        case WindowMouseEvent.OUT:
          if (this._state !== CalendarArrowButton.STATE_INACTIVE) {
            this._state = CalendarArrowButton.STATE_ACTIVE;
          }
          break;
        case WindowMouseEvent.DOWN:
          this._pressed = true;
          break;
        case WindowMouseEvent.UP:
        case WindowMouseEvent.UP_OUTSIDE:
          this._pressed = false;
          break;
      }
      this.updateWindow();
      this._callback?.(event, window);
    }
  }, "procedure");
};
