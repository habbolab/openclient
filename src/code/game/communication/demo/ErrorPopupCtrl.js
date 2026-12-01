var ErrorPopupCtrl = class extends Component {
  static {
    __name(this, "ErrorPopupCtrl");
  }
  _modalDialog = null;
  _window = null;
  _doNotShowAgain = false;
  _previewerDisposed = false;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localizationManager = e;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionData = e;
      }),
    ]);
  }
  get disposed() {
    return this._previewerDisposed;
  }
  initComponent() {}
  dispose() {
    if (!this._previewerDisposed) {
      this._previewerDisposed = true;
      if (this._window != null) {
        this.destroyWindow();
      }
      this._windowManager = null;
      this._localizationManager = null;
      this._sessionData = null;
      this._doNotShowAgain = false;
      super.dispose();
    }
  }
  onError(e, t) {
    false;
    if (this._doNotShowAgain || (this.createWindow(), this._window == null)) return;
    let r = t && e.error != null;
    if (this.errorInfoBorder) {
      this.errorInfoBorder.visible = r;
    }
    if (this.closeButton) {
      this.closeButton.visible = r;
    }
    if (this.messageText) {
      this.messageText.text = e.error == null ? e.message : e.error.message;
    }
    this._window.caption = `Error #${e.category}`;
    if (r && this.errorInfoContents) {
      this.errorInfoContents.text = encodeUtf8Base64(this.createErrorText(e));
    }
    this._window.height = this.contentList.height + 56;
  }
  createErrorText(e) {
    return (
      `Error ID: ${e.error?.name ?? ""}
Critical: ${e.critical}
Message: ${e.message}
User name: ${this._sessionData?.userName ?? ""}
User id:${this._sessionData?.userId ?? 0}
Hotel: ${this.getProperty(HabboProperty.ENVIRONMENT_ID)}
---------------------

` + (e.error?.stack ?? "")
    );
  }
  get contentList() {
    return this._window?.findChildByName("content_list");
  }
  get messageText() {
    return this._window?.findChildByName("error_msg_text");
  }
  get errorInfoBorder() {
    return this._window?.findChildByName("error_info_border");
  }
  get errorInfoContents() {
    return this._window?.findChildByName("error_info_contents");
  }
  get doNotShowCheckbox() {
    return this._window?.findChildByName("do_not_show_cbx");
  }
  get okButton() {
    return this._window?.findChildByName("ok_button");
  }
  get copyButton() {
    return this._window?.findChildByName("copy_button");
  }
  get closeButton() {
    return this._window?.findChildByName("header_button_close");
  }
  createWindow() {
    if (this._modalDialog == null) {
      let t = findPopupXmlAsset(this.assets, "error_popup")?.content;
      if (t == null) return;
      this._modalDialog = this._windowManager?.buildModalDialogFromXML(t) ?? null;
      this._window = this._modalDialog?.rootWindow;
      this.closeButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowCloseClicked);
      this.okButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowCloseClicked);
      this.copyButton?.addEventListener(WindowMouseEvent.CLICK, this.onCopyClicked);
    }
    this._window?.activate();
    this._window?.center();
  }
  onCopyClicked = __name(async (e) => {
    let t = this.errorInfoContents?.text ?? "";
    if (typeof navigator < "u" && navigator.clipboard?.writeText != null) {
      await navigator.clipboard.writeText(t);
    }
  }, "onCopyClicked");
  onWindowCloseClicked = __name((e) => {
    this._doNotShowAgain = this.doNotShowCheckbox?.isSelected ?? false;
    this.destroyWindow();
  }, "onWindowCloseClicked");
  destroyWindow() {
    if (this._modalDialog != null) {
      this._modalDialog.dispose();
      this._modalDialog = null;
      this._window = null;
    }
  }
};
