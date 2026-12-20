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
  show(trackedWindow, frameController, r, a, s, o = false, d = 0, c = 0, f = 0, l = 0) {
    let b = this.removeWindow(trackedWindow.getType(), trackedWindow.getId());
    if (b != null && !b.disposed) {
      if (s) {
        trackedWindow.dispose();
        b.dispose();
        return;
      }
      trackedWindow.show();
      let frame = b.getFrame();
      let frame2 = trackedWindow.getFrame();
      frame2.x = o ? d : frame.x;
      frame2.y = o ? c : frame.y;
      frame2.width = o ? f : frame.width;
      frame2.height = o ? l : frame.height;
      this.getWindowsForType(trackedWindow.getType()).set(trackedWindow.getId(), trackedWindow);
      b.dispose();
      return;
    }
    if (a) return;
    trackedWindow.show();
    if (frameController != null) {
      if (r) {
        trackedWindow.getFrame().x = o ? d : frameController.x;
        trackedWindow.getFrame().y = o ? c : frameController.y + frameController.height + 5;
      } else {
        trackedWindow.getFrame().x = o ? d : frameController.x + frameController.width + 5;
        trackedWindow.getFrame().y = o ? c : frameController.y;
      }
    } else if (o) {
      trackedWindow.getFrame().x = d;
      trackedWindow.getFrame().y = c;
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
  removeWindow(e, t) {
    let windowsForType = this.getWindowsForType(e);
    let a = windowsForType.get(t) ?? null;
    windowsForType.delete(t);
    return a;
  }
  getWindowsForType(e) {
    let t = this._windowsByType.get(e) ?? null;
    if (t == null) {
      t = new Map();
      this._windowsByType.set(e, t);
    }
    return t;
  }
};
