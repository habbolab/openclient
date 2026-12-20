var WindowTracker = class {
  static {
    __name(this, "WindowTracker");
  }
  static TYPE_USERINFO = 1;
  static TYPE_SENDMSGS = 2;
  static TYPE_CFHCHATLOG = 3;
  static TYPE_ROOMCHATLOG = 4;
  static TYPE_USERCHATLOG = 5;
  static TYPE_ROOMVISITS = 6;
  static TYPE_MODACTION = 7;
  static TYPE_ISSUEHANDLER = 8;
  static TYPE_ROOMINFO = 9;
  _windowsByType = new Map();
  show(
    trackedWindow,
    frameController,
    openBelow,
    replaceOnly,
    toggle,
    useBounds = false,
    boundsX = 0,
    boundsY = 0,
    boundsWidth = 0,
    boundsHeight = 0,
  ) {
    let existing = this.removeWindow(trackedWindow.getType(), trackedWindow.getId());
    if (existing != null && !existing.disposed) {
      if (toggle) {
        trackedWindow.dispose();
        existing.dispose();
        return;
      }
      trackedWindow.show();
      let frame = existing.getFrame();
      let trackedFrame = trackedWindow.getFrame();
      trackedFrame.x = useBounds ? boundsX : frame.x;
      trackedFrame.y = useBounds ? boundsY : frame.y;
      trackedFrame.width = useBounds ? boundsWidth : frame.width;
      trackedFrame.height = useBounds ? boundsHeight : frame.height;
      this.getWindowsForType(trackedWindow.getType()).set(trackedWindow.getId(), trackedWindow);
      existing.dispose();
      return;
    }
    if (replaceOnly) return;
    trackedWindow.show();
    if (frameController != null) {
      if (openBelow) {
        trackedWindow.getFrame().x = useBounds ? boundsX : frameController.x;
        trackedWindow.getFrame().y = useBounds ? boundsY : frameController.y + frameController.height + 5;
      } else {
        trackedWindow.getFrame().x = useBounds ? boundsX : frameController.x + frameController.width + 5;
        trackedWindow.getFrame().y = useBounds ? boundsY : frameController.y;
      }
    } else if (useBounds) {
      trackedWindow.getFrame().x = boundsX;
      trackedWindow.getFrame().y = boundsY;
    } else {
      let desktop = trackedWindow.getFrame().desktop;
      trackedWindow.getFrame().x = desktop.width / 2 - trackedWindow.getFrame().width / 2;
      trackedWindow.getFrame().y = desktop.height / 2 - trackedWindow.getFrame().height / 2;
    }
    let desktop = trackedWindow.getFrame().desktop;
    trackedWindow.getFrame().x = Math.max(
      0,
      Math.min(trackedWindow.getFrame().x, desktop.width - trackedWindow.getFrame().width),
    );
    trackedWindow.getFrame().y = Math.max(
      0,
      Math.min(trackedWindow.getFrame().y, desktop.height - trackedWindow.getFrame().height),
    );
    this.getWindowsForType(trackedWindow.getType()).set(trackedWindow.getId(), trackedWindow);
  }
  removeWindow(type, id) {
    let windowsForType = this.getWindowsForType(type);
    let removed = windowsForType.get(id) ?? null;
    windowsForType.delete(id);
    return removed;
  }
  getWindowsForType(type) {
    let windows = this._windowsByType.get(type) ?? null;
    if (windows == null) {
      windows = new Map();
      this._windowsByType.set(type, windows);
    }
    return windows;
  }
};
