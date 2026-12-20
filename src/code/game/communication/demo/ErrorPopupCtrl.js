var ErrorPopupCtrl = class extends Component {
  static {
    __name(this, "ErrorPopupCtrl");
  }
  _modalDialog = null;
  _window = null;
  _doNotShowAgain = false;
  _previewerDisposed = false;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (sessionData) => {
        this._sessionData = sessionData;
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
  onError(errorEvent, showStackTrace) {
    false;
    if (this._doNotShowAgain || (this.createWindow(), this._window == null)) return;
    let showErrorInfo = showStackTrace && errorEvent.error != null;
    if (this.errorInfoBorder) {
      this.errorInfoBorder.visible = showErrorInfo;
    }
    if (this.closeButton) {
      this.closeButton.visible = showErrorInfo;
    }
    if (this.messageText) {
      this.messageText.text = errorEvent.error == null ? errorEvent.message : errorEvent.error.message;
    }
    this._window.caption = `Error #${errorEvent.category}`;
    if (showErrorInfo && this.errorInfoContents) {
      this.errorInfoContents.text = encodeUtf8Base64(this.createErrorText(errorEvent));
    }
    this._window.height = this.contentList.height + 56;
  }
  createErrorText(errorEvent) {
    return (
      `Error ID: ${errorEvent.error?.name ?? ""}
Critical: ${errorEvent.critical}
Message: ${errorEvent.message}
User name: ${this._sessionData?.userName ?? ""}
User id:${this._sessionData?.userId ?? 0}
Hotel: ${this.getProperty(HabboProperty.ENVIRONMENT_ID)}
---------------------

` + (errorEvent.error?.stack ?? "")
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
      let content = findPopupXmlAsset(this.assets, "error_popup")?.content;
      if (content == null) return;
      this._modalDialog = this._windowManager?.buildModalDialogFromXML(content) ?? null;
      this._window = this._modalDialog?.rootWindow;
      this.closeButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowCloseClicked);
      this.okButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowCloseClicked);
      this.copyButton?.addEventListener(WindowMouseEvent.CLICK, this.onCopyClicked);
    }
    this._window?.activate();
    this._window?.center();
  }
  onCopyClicked = __name(async (event) => {
    let text = this.errorInfoContents?.text ?? "";
    if (typeof navigator < "u" && navigator.clipboard?.writeText != null) {
      await navigator.clipboard.writeText(text);
    }
  }, "onCopyClicked");
  onWindowCloseClicked = __name((event) => {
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
