var SendMsgsCtrl = class SendMsgsCtrl {
  constructor(main, targetUserId, targetUserName, relatedIssue) {
    this._main = main;
    this._targetUserId = targetUserId;
    this._targetUserName = targetUserName;
    this._relatedIssue = relatedIssue;
  }
  static {
    __name(this, "SendMsgsCtrl");
  }
  static TOPIC_ID_NOT_SELECTED = -999;
  _frame = null;
  _msgSelect = null;
  _messageInput = null;
  _disposed = false;
  _placeHolderMessage = true;
  get disposed() {
    return this._disposed;
  }
  show() {
    this._frame = this._main.getXmlWindow("send_msgs");
    if (this._frame != null) {
      this._frame.caption = `Msg To: ${this._targetUserName}`;
      this._frame
        .findChildByName("send_message_but")
        ?.addEventListener(WindowMouseEvent.CLICK, this.onSendMessageButton);
      this._messageInput = this._frame.findChildByName("message_input");
      if (this._messageInput) {
        this._messageInput.procedure = this.onInputClick;
      }
      this._msgSelect = this._frame.findChildByName("msgTemplatesSelect");
      this.populateMessageTemplates(this._msgSelect);
      if (this._msgSelect) {
        this._msgSelect.procedure = this.onSelectTemplate;
      }
      this._frame.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
      this._frame.visible = true;
    }
  }
  getType() {
    return WindowTracker.TYPE_SENDMSGS;
  }
  getId() {
    return this._targetUserName;
  }
  getFrame() {
    return this._frame;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._frame?.destroy();
      this._frame = null;
      this._msgSelect = null;
      this._messageInput = null;
    }
  }
  populateMessageTemplates(templateSelect) {
    templateSelect?.populate(this._main.initMsg?.messageTemplates ?? []);
  }
  onSelectTemplate = __name((event) => {
    if (event.type !== WindowEvent.WINDOW_EVENT_SELECTED) return;
    let template = this._main.initMsg?.messageTemplates?.[this._msgSelect?.selection ?? -1];
    if (template != null && this._messageInput != null) {
      this._placeHolderMessage = false;
      this._messageInput.text = template;
    }
  }, "onSelectTemplate");
  onSendMessageButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      if (this._placeHolderMessage || (this._messageInput?.text ?? "") === "") {
        this._main.windowManager.alert("Alert", "You must input a message to the user", 0, this.onAlertClose);
        return;
      }
      this._main.connection?.send(
        new ModMessageMessageComposer(
          this._targetUserId,
          this._messageInput?.text ?? "",
          SendMsgsCtrl.TOPIC_ID_NOT_SELECTED,
          this._relatedIssue?.issueId ?? ModBanMessageComposer.NO_ISSUE_ID,
        ),
      );
      this.dispose();
    }
  }, "onSendMessageButton");
  onClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }, "onClose");
  onInputClick = __name((event) => {
    if (!(event.type !== WindowEvent.WINDOW_EVENT_FOCUSED || !this._placeHolderMessage || this._messageInput == null)) {
      this._messageInput.text = "";
      this._placeHolderMessage = false;
    }
  }, "onInputClick");
  onAlertClose = __name((alertWindow) => {
    alertWindow.dispose();
  }, "onAlertClose");
};
