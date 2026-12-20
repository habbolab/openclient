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
  constructor(windowManagerComponent, xml, title, summary, flags, callback, modal) {
    if (modal) {
      this._modalDialog = windowManagerComponent.buildModalDialogFromXML(xml);
      this._window = this._modalDialog?.rootWindow;
    } else {
      this._window = windowManagerComponent.buildFromXML(xml, 2);
    }
    if (flags === HabboAlertDialogFlag.NULL) {
      flags = HabboAlertDialogFlag.BUTTON_OK | HabboAlertDialogFlag.TEXT_TITLE | HabboAlertDialogFlag.TEXT_SUMMARY;
    }
    let childByName = this._window?.findChildByName(AlertDialog.LIST_BUTTONS);
    if (childByName != null) {
      if ((flags & HabboAlertDialogFlag.BUTTON_OK) === 0) {
        childByName.getListItemByName(AlertDialog.BUTTON_OK)?.dispose();
      }
      if ((flags & HabboAlertDialogFlag.BUTTON_CANCEL) === 0) {
        childByName.getListItemByName(AlertDialog.BUTTON_CANCEL)?.dispose();
      }
      if ((flags & HabboAlertDialogFlag.BUTTON_CUSTOM) === 0) {
        childByName.getListItemByName(AlertDialog.BUTTON_CUSTOM)?.dispose();
      }
    }
    if (this._window != null) {
      this._window.procedure = (...args) => {
        let [windowEvent, target] = args;
        this.dialogEventProc(windowEvent, target);
      };
      this._window.center();
    }
    this.title = title;
    this.summary = summary;
    this.callback = callback;
  }
  get disposed() {
    return this._disposed;
  }
  bringToFront() {
    let window = this._window;
    if (window == null) return;
    let parent = window.parent;
    parent?.setChildIndex(window, parent.numChildren - 1);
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
  dialogEventProc(windowEvent, target) {
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let resultEvent = null;
    switch (target.name) {
      case AlertDialog.BUTTON_OK:
        if (this._callback != null) {
          resultEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OK, null, null);
          this._callback(this, resultEvent);
          resultEvent.recycle();
        } else {
          this.dispose();
        }
        break;
      case AlertDialog.BUTTON_CLOSE:
      case AlertDialog.BUTTON_CANCEL:
        if (this._callback != null) {
          resultEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CANCEL, null, null);
          this._callback(this, resultEvent);
          resultEvent.recycle();
        } else {
          this.dispose();
        }
        break;
    }
  }
  getButtonCaption(buttonFlag) {
    let button = null;
    if (!this._disposed && this._window != null)
      switch (buttonFlag) {
        case HabboAlertDialogFlag.BUTTON_OK:
          button = this._window.findChildByName(AlertDialog.BUTTON_OK);
          break;
        case HabboAlertDialogFlag.BUTTON_CANCEL:
          button = this._window.findChildByName(AlertDialog.BUTTON_CANCEL);
          break;
        case HabboAlertDialogFlag.BUTTON_CUSTOM:
          button = this._window.findChildByName(AlertDialog.BUTTON_CUSTOM);
          break;
      }
    return button != null ? new AlertDialogCaption(button.caption, button.toolTipCaption, button.visible) : null;
  }
  setButtonCaption(buttonFlag, mouseCursorControl) {
    let button = null;
    if (!this._disposed && this._window != null)
      switch (buttonFlag) {
        case HabboAlertDialogFlag.BUTTON_OK:
          button = this._window.findChildByName(AlertDialog.BUTTON_OK);
          break;
        case HabboAlertDialogFlag.BUTTON_CANCEL:
          button = this._window.findChildByName(AlertDialog.BUTTON_CANCEL);
          break;
        case HabboAlertDialogFlag.BUTTON_CUSTOM:
          button = this._window.findChildByName(AlertDialog.BUTTON_CUSTOM);
          break;
      }
    if (button != null) {
      button.caption = mouseCursorControl.text;
      button.toolTipCaption = mouseCursorControl.toolTip;
      button.visible = mouseCursorControl.visible;
    }
  }
  set title(title) {
    this._title = title;
    if (this._window != null) {
      this._window.caption = this._title;
    }
  }
  get title() {
    return this._title;
  }
  set summary(summary) {
    this._summary = summary;
    if (this._window != null) {
      let description = this._window.findChildByTag("DESCRIPTION");
      if (description != null) {
        description.text = this._summary;
      }
    }
  }
  get summary() {
    return this._summary;
  }
  set titleBarColor(color) {
    if (this._window != null) {
      this._window.color = color;
    }
  }
  get titleBarColor() {
    return this._window?.color ?? 0;
  }
  set callback(callback) {
    this._callback = callback;
  }
  get callback() {
    return this._callback;
  }
};
