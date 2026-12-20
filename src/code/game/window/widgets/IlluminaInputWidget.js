var IlluminaInputWidget = class IlluminaInputWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("illumina_input_xml")?.content,
    );
    if (this._widgetRoot != null && this._widgetWindow != null) {
      this._widgetRoot.width = this._widgetWindow.width;
    }
    this._submitButton = this._widgetRoot?.findChildByName("submit");
    this._inputField = this._widgetRoot?.findChildByName("input");
    this._emptyMessageLabel = this._widgetRoot?.findChildByName("empty_message");
    this.buttonCaption = String(IlluminaInputWidget.BUTTON_CAPTION_DEFAULT.value);
    this.emptyMessage = String(IlluminaInputWidget.EMPTY_MESSAGE_DEFAULT.value);
    this.multiline = !!IlluminaInputWidget.MULTILINE_DEFAULT.value;
    this.maxChars = Number(IlluminaInputWidget.MAX_CHARS_DEFAULT.value);
    this.refresh();
    if (this._widgetRoot != null) {
      this._widgetRoot.procedure = this.widgetProcedure;
    }
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
  }
  static {
    __name(this, "IlluminaInputWidget");
  }
  static TYPE = "illumina_input";
  static BUTTON_CAPTION_KEY = `${IlluminaInputWidget.TYPE}:button_caption`;
  static EMPTY_MESSAGE_KEY = `${IlluminaInputWidget.TYPE}:empty_message`;
  static MULTILINE_KEY = `${IlluminaInputWidget.TYPE}:multiline`;
  static MAX_CHARS_KEY = `${IlluminaInputWidget.TYPE}:max_chars`;
  static BUTTON_CAPTION_DEFAULT = new PropertyStruct(
    IlluminaInputWidget.BUTTON_CAPTION_KEY,
    "${widgets.chatinput.say}",
    PropertyStruct.STRING,
  );
  static EMPTY_MESSAGE_DEFAULT = new PropertyStruct(IlluminaInputWidget.EMPTY_MESSAGE_KEY, "", PropertyStruct.STRING);
  static MULTILINE_DEFAULT = new PropertyStruct(IlluminaInputWidget.MULTILINE_KEY, false, PropertyStruct.BOOLEAN);
  static MAX_CHARS_DEFAULT = new PropertyStruct(IlluminaInputWidget.MAX_CHARS_KEY, 0, PropertyStruct.INT);
  static SINGLE_LINE_HEIGHT = 28;
  _disposed = false;
  _widgetRoot = null;
  _submitButton = null;
  _inputField = null;
  _emptyMessageLabel = null;
  _submitHandler = null;
  dispose() {
    if (!this._disposed) {
      this._inputField = null;
      this._submitButton = null;
      this._emptyMessageLabel = null;
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get properties() {
    return this._disposed
      ? []
      : [
          IlluminaInputWidget.BUTTON_CAPTION_DEFAULT.withValue(this.buttonCaption),
          IlluminaInputWidget.EMPTY_MESSAGE_DEFAULT.withValue(this.emptyMessage),
          IlluminaInputWidget.MULTILINE_DEFAULT.withValue(this.multiline),
          IlluminaInputWidget.MAX_CHARS_DEFAULT.withValue(this.maxChars),
        ];
  }
  set properties(e) {
    if (!this._disposed)
      for (let t of e)
        switch (t.key) {
          case IlluminaInputWidget.BUTTON_CAPTION_KEY:
            this.buttonCaption = String(t.value);
            break;
          case IlluminaInputWidget.EMPTY_MESSAGE_KEY:
            this.emptyMessage = String(t.value);
            break;
          case IlluminaInputWidget.MULTILINE_KEY:
            this.multiline = !!t.value;
            break;
          case IlluminaInputWidget.MAX_CHARS_KEY:
            this.maxChars = Number(t.value);
            break;
        }
  }
  get buttonCaption() {
    return this._submitButton?.caption ?? "";
  }
  set buttonCaption(e) {
    if (this._submitButton != null) {
      this._submitButton.caption = e;
      this._submitButton.visible = e != null && e.length > 0;
      this.refresh();
    }
  }
  get emptyMessage() {
    return this._emptyMessageLabel?.caption ?? "";
  }
  set emptyMessage(e) {
    if (this._emptyMessageLabel != null) {
      this._emptyMessageLabel.caption = e;
    }
  }
  get multiline() {
    return this._inputField?.multiline ?? false;
  }
  set multiline(e) {
    if (!(this._inputField == null || this._widgetRoot == null || this._widgetWindow == null)) {
      this._inputField.multiline = e;
      this._widgetRoot.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, e);
      this._widgetRoot.height = e ? this._widgetWindow.height : IlluminaInputWidget.SINGLE_LINE_HEIGHT;
    }
  }
  get maxChars() {
    return this._inputField?.maxChars ?? 0;
  }
  set maxChars(e) {
    if (this._inputField != null) {
      this._inputField.maxChars = Math.trunc(e);
    }
  }
  get message() {
    return this._inputField?.caption ?? "";
  }
  set message(e) {
    if (this._inputField != null) {
      this._inputField.caption = e;
      this.refresh();
    }
  }
  get submitHandler() {
    return this._submitHandler;
  }
  set submitHandler(submitHandler) {
    this._submitHandler = submitHandler;
  }
  widgetProcedure = __name((e, t) => {
    switch (e.type) {
      case WindowEvent.WINDOW_EVENT_CHANGE:
        if (t === this._inputField) {
          this.refresh();
        }
        break;
      case WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN:
        if (t === this._inputField && e.charCode === 13 && this._submitButton?.visible) {
          this.submitMessage();
        }
        break;
      case WindowMouseEvent.CLICK:
        if (t === this._submitButton) {
          this.submitMessage();
        }
        break;
    }
  }, "widgetProcedure");
  submitMessage() {
    if (this._submitHandler != null && this._widgetWindow != null) {
      this._submitHandler.onInput(this._widgetWindow, this.message);
    }
  }
  refresh() {
    if (!(this._inputField == null || this._emptyMessageLabel == null || this._widgetRoot == null)) {
      this._emptyMessageLabel.visible = this._inputField.length === 0;
      this._inputField.width =
        (this._submitButton?.visible ? this._submitButton.x : this._widgetRoot.width) - this._inputField.x * 2;
    }
  }
};
