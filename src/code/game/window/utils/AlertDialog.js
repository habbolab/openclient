var AlertDialog = class AlertDialog {
  static {
    __name(this, "AlertDialog");
  }
  static LIST_BUTTONS = "_alert_button_list";
  static BUTTON_OK = "_alert_button_ok";
  static BUTTON_CANCEL = "_alert_button_cancel";
  static BUTTON_CUSTOM = "_alert_button_custom";
  static BUTTON_CLOSE = "header_button_close";
  _title = "";
  _summary = "";
  _disposed = false;
  _callback = null;
  _window;
  _modalDialog = null;
  constructor(e, t, r, a, s, o, d) {
    if (d) {
      this._modalDialog = e.buildModalDialogFromXML(t);
      this._window = this._modalDialog?.rootWindow;
    } else {
      this._window = e.buildFromXML(t, 2);
    }
    if (s === HabboAlertDialogFlag.NULL) {
      s = HabboAlertDialogFlag.BUTTON_OK | HabboAlertDialogFlag.TEXT_TITLE | HabboAlertDialogFlag.TEXT_SUMMARY;
    }
    let c = this._window?.findChildByName(AlertDialog.LIST_BUTTONS);
    if (c != null) {
      if ((s & HabboAlertDialogFlag.BUTTON_OK) === 0) {
        c.getListItemByName(AlertDialog.BUTTON_OK)?.dispose();
      }
      if ((s & HabboAlertDialogFlag.BUTTON_CANCEL) === 0) {
        c.getListItemByName(AlertDialog.BUTTON_CANCEL)?.dispose();
      }
      if ((s & HabboAlertDialogFlag.BUTTON_CUSTOM) === 0) {
        c.getListItemByName(AlertDialog.BUTTON_CUSTOM)?.dispose();
      }
    }
    if (this._window != null) {
      this._window.procedure = (...f) => {
        let [l, b] = f;
        this.dialogEventProc(l, b);
      };
      this._window.center();
    }
    this.title = r;
    this.summary = a;
    this.callback = o;
  }
  get disposed() {
    return this._disposed;
  }
  bringToFront() {
    let e = this._window;
    if (e == null) return;
    let t = e.parent;
    t?.setChildIndex(e, t.numChildren - 1);
  }
  dispose() {
    if (!this._disposed) {
      if (this._modalDialog != null && !this._modalDialog.disposed) {
        this._modalDialog.dispose();
        this._modalDialog = null;
        this._window = null;
      }
      if (this._window != null && !this._window.disposed) {
        this._window.dispose();
        this._window = null;
      }
      this._callback = null;
      this._disposed = true;
    }
  }
  dialogEventProc(e, t) {
    if (e.type !== WindowMouseEvent.CLICK) return;
    let r = null;
    switch (t.name) {
      case AlertDialog.BUTTON_OK:
        if (this._callback != null) {
          r = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OK, null, null);
          this._callback(this, r);
          r.recycle();
        } else {
          this.dispose();
        }
        break;
      case AlertDialog.BUTTON_CLOSE:
      case AlertDialog.BUTTON_CANCEL:
        if (this._callback != null) {
          r = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CANCEL, null, null);
          this._callback(this, r);
          r.recycle();
        } else {
          this.dispose();
        }
        break;
    }
  }
  getButtonCaption(e) {
    let t = null;
    if (!this._disposed && this._window != null)
      switch (e) {
        case HabboAlertDialogFlag.BUTTON_OK:
          t = this._window.findChildByName(AlertDialog.BUTTON_OK);
          break;
        case HabboAlertDialogFlag.BUTTON_CANCEL:
          t = this._window.findChildByName(AlertDialog.BUTTON_CANCEL);
          break;
        case HabboAlertDialogFlag.BUTTON_CUSTOM:
          t = this._window.findChildByName(AlertDialog.BUTTON_CUSTOM);
          break;
      }
    return t != null ? new AlertDialogCaption(t.caption, t.toolTipCaption, t.visible) : null;
  }
  setButtonCaption(e, t) {
    let r = null;
    if (!this._disposed && this._window != null)
      switch (e) {
        case HabboAlertDialogFlag.BUTTON_OK:
          r = this._window.findChildByName(AlertDialog.BUTTON_OK);
          break;
        case HabboAlertDialogFlag.BUTTON_CANCEL:
          r = this._window.findChildByName(AlertDialog.BUTTON_CANCEL);
          break;
        case HabboAlertDialogFlag.BUTTON_CUSTOM:
          r = this._window.findChildByName(AlertDialog.BUTTON_CUSTOM);
          break;
      }
    if (r != null) {
      r.caption = t.text;
      r.toolTipCaption = t.toolTip;
      r.visible = t.visible;
    }
  }
  set title(e) {
    this._title = e;
    if (this._window != null) {
      this._window.caption = this._title;
    }
  }
  get title() {
    return this._title;
  }
  set summary(e) {
    this._summary = e;
    if (this._window != null) {
      let t = this._window.findChildByTag("DESCRIPTION");
      if (t != null) {
        t.text = this._summary;
      }
    }
  }
  get summary() {
    return this._summary;
  }
  set titleBarColor(e) {
    if (this._window != null) {
      this._window.color = e;
    }
  }
  get titleBarColor() {
    return this._window?.color ?? 0;
  }
  set callback(e) {
    this._callback = e;
  }
  get callback() {
    return this._callback;
  }
};
