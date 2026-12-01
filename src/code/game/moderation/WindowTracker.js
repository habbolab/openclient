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
  show(e, t, r, a, s, o = false, d = 0, c = 0, f = 0, l = 0) {
    let b = this.removeWindow(e.getType(), e.getId());
    if (b != null && !b.disposed) {
      if (s) {
        e.dispose();
        b.dispose();
        return;
      }
      e.show();
      let u = b.getFrame();
      let p = e.getFrame();
      p.x = o ? d : u.x;
      p.y = o ? c : u.y;
      p.width = o ? f : u.width;
      p.height = o ? l : u.height;
      this.getWindowsForType(e.getType()).set(e.getId(), e);
      b.dispose();
      return;
    }
    if (a) return;
    e.show();
    if (t != null) {
      if (r) {
        e.getFrame().x = o ? d : t.x;
        e.getFrame().y = o ? c : t.y + t.height + 5;
      } else {
        e.getFrame().x = o ? d : t.x + t.width + 5;
        e.getFrame().y = o ? c : t.y;
      }
    } else if (o) {
      e.getFrame().x = d;
      e.getFrame().y = c;
    } else {
      let u = e.getFrame().desktop;
      e.getFrame().x = u.width / 2 - e.getFrame().width / 2;
      e.getFrame().y = u.height / 2 - e.getFrame().height / 2;
    }
    let _ = e.getFrame().desktop;
    e.getFrame().x = Math.max(0, Math.min(e.getFrame().x, _.width - e.getFrame().width));
    e.getFrame().y = Math.max(0, Math.min(e.getFrame().y, _.height - e.getFrame().height));
    this.getWindowsForType(e.getType()).set(e.getId(), e);
  }
  removeWindow(e, t) {
    let r = this.getWindowsForType(e);
    let a = r.get(t) ?? null;
    r.delete(t);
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
