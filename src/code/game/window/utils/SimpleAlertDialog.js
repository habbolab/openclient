var SimpleAlertDialog = class SimpleAlertDialog {
  constructor(windowManager, t, r, a, s, o, map, c, alertLinkCallback, closeCallback) {
    this._windowManager = windowManager;
    this._alertLinkCallback = alertLinkCallback;
    this._closeCallback = closeCallback;
    let content = this._windowManager?.assets.getAssetByName("simple_alert_xml")?.content;
    if (content == null || this._windowManager == null)
      throw new Error("Failed to initialize simple alert dialog; missing asset!");
    this._modalDialog = this._windowManager.buildModalDialogFromXML(content);
    this._window = this._modalDialog?.rootWindow;
    this._list = this._window?.findChildByName("list");
    this._listTop = this._window?.findChildByName("list_top");
    this._listBottom = this._window?.findChildByName("list_bottom");
    this._alertMessageText = this._window?.findChildByName("message_list");
    this._simpleAlertMessageText = this._window?.findChildByName("message") ?? null;
    this._subtitleText = this._window?.findChildByName("subtitle") ?? null;
    this._link = this._window?.findChildByName("link");
    this._illustration = this._window?.findChildByName("illustration");
    this._window?.findChildByName("header_button_close")?.dispose();
    if (this._window != null) {
      this._window.procedure = (...p) => {
        let [m, v] = p;
        this.windowProcedure(m, v);
      };
      this._window.caption = t;
    }
    if (this._simpleAlertMessageText != null) {
      this._simpleAlertMessageText.caption = a;
    }
    if (map != null && this._windowManager.localization != null) {
      for (let p of [t, r, a, s])
        if (p != null && p.startsWith("${") && p.includes("}")) {
          let m = p.substring(2, p.indexOf("}"));
          for (let v of map.getKeys()) this._windowManager.localization.registerParameter(m, v, map.getValue(v) ?? "");
        }
    }
    if (r != null && r !== "") {
      if (this._subtitleText != null) {
        this._subtitleText.caption = r;
      }
    } else {
      this._subtitleText?.dispose();
      this._subtitleText = null;
    }
    let u = this._windowManager.interpolate(o ?? "");
    if (s != null && s !== "" && ((u != null && u !== "") || this._alertLinkCallback != null)) {
      if (this._link != null) {
        this._link.caption = s;
        this._link.addEventListener(WindowMouseEvent.CLICK, (...p) => {
          this.onSimpleAlertClick(p[0]);
        });
        this._link.immediateClickMode = true;
      }
      this._url = u;
    } else {
      this._link?.dispose();
      this._link = null;
    }
    if (c != null && c !== "" && this._illustration != null) {
      this._illustration.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, (...p) => {
        this.onIllustrationResized(p[0]);
      });
      this._illustration.assetUri = c;
    } else {
      this._illustration?.dispose();
      this._illustration = null;
    }
    this.resizeWindow();
    this._window?.context?.getDesktopWindow().addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
  }
  static {
    __name(this, "SimpleAlertDialog");
  }
  static WINDOW_MARGIN = 10;
  _disposed = false;
  _modalDialog = null;
  _url = "";
  _window = null;
  _list = null;
  _listTop = null;
  _listBottom = null;
  _alertMessageText = null;
  _simpleAlertMessageText = null;
  _subtitleText = null;
  _link = null;
  _illustration = null;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this.close();
      this._windowManager = null;
      this._disposed = true;
    }
  }
  close() {
    this._closeCallback?.();
    if (this._modalDialog != null) {
      this._window?.context
        ?.getDesktopWindow()
        .removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
      if (this._link != null) {
        this._link.removeEventListener(WindowMouseEvent.CLICK, this.onSimpleAlertClick);
        this._link = null;
      }
      if (this._illustration != null) {
        this._illustration.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onIllustrationResized);
        this._illustration = null;
      }
      this._window = null;
      this._list = null;
      this._listTop = null;
      this._listBottom = null;
      this._alertMessageText = null;
      this._simpleAlertMessageText = null;
      this._subtitleText = null;
      this._alertLinkCallback = null;
      this._closeCallback = null;
      this._modalDialog.dispose();
      this._modalDialog = null;
    }
  }
  windowProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && windowModel.name === "close_button") {
      this.dispose();
    }
  }
  onSimpleAlertClick = __name((e) => {
    if (this._url.length > 0) {
      if (this._url.startsWith("event:")) {
        this._windowManager?.context.createLinkEvent(this._url.substring(6));
        this.dispose();
      } else {
        HabboWebTools.openWebPage(this._url, "habboMain");
      }
    } else {
      if (this._alertLinkCallback != null) {
        this._alertLinkCallback();
        this.dispose();
      }
    }
  }, "onSimpleAlertClick");
  onIllustrationResized = __name((e) => {
    if (!(this._illustration == null || this._listTop == null || this._listBottom == null || this._window == null)) {
      this._listTop.x = this._illustration.width + SimpleAlertDialog.WINDOW_MARGIN;
      this._listBottom.width = this._listTop.right;
      this._window.width = this._listTop.right + 2 * SimpleAlertDialog.WINDOW_MARGIN;
      this._listTop.limits.minHeight = this._illustration.height + SimpleAlertDialog.WINDOW_MARGIN;
      this.resizeWindow();
    }
  }, "onIllustrationResized");
  onDesktopResized = __name(() => {
    this.resizeWindow();
  }, "onDesktopResized");
  resizeWindow() {
    this._listBottom?.arrangeListItems();
    let desktopWindow = this._window?.context?.getDesktopWindow();
    if (desktopWindow && this._alertMessageText && this._simpleAlertMessageText && this._list && this._listBottom) {
      let t =
        desktopWindow.height -
        2 * SimpleAlertDialog.WINDOW_MARGIN -
        40 -
        this._listBottom.height -
        this._list.spacing -
        (this._subtitleText?.height ?? 0);
      this._alertMessageText.height = Math.min(this._simpleAlertMessageText.height, Math.max(1, t));
    }
    this._listTop?.arrangeListItems();
    this._list?.arrangeListItems();
    if (this._window != null && this._list != null) {
      this._window.height = this._list.height + 40;
      this._window.center();
    }
  }
};
