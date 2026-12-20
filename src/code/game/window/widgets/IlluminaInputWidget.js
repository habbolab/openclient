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
  set properties(properties) {
    if (!this._disposed)
      for (let property of properties)
        switch (property.key) {
          case IlluminaInputWidget.BUTTON_CAPTION_KEY:
            this.buttonCaption = String(property.value);
            break;
          case IlluminaInputWidget.EMPTY_MESSAGE_KEY:
            this.emptyMessage = String(property.value);
            break;
          case IlluminaInputWidget.MULTILINE_KEY:
            this.multiline = !!property.value;
            break;
          case IlluminaInputWidget.MAX_CHARS_KEY:
            this.maxChars = Number(property.value);
            break;
        }
  }
  get buttonCaption() {
    return this._submitButton?.caption ?? "";
  }
  set buttonCaption(buttonCaption) {
    if (this._submitButton != null) {
      this._submitButton.caption = buttonCaption;
      this._submitButton.visible = buttonCaption != null && buttonCaption.length > 0;
      this.refresh();
    }
  }
  get emptyMessage() {
    return this._emptyMessageLabel?.caption ?? "";
  }
  set emptyMessage(emptyMessage) {
    if (this._emptyMessageLabel != null) {
      this._emptyMessageLabel.caption = emptyMessage;
    }
  }
  get multiline() {
    return this._inputField?.multiline ?? false;
  }
  set multiline(multiline) {
    if (!(this._inputField == null || this._widgetRoot == null || this._widgetWindow == null)) {
      this._inputField.multiline = multiline;
      this._widgetRoot.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, multiline);
      this._widgetRoot.height = multiline ? this._widgetWindow.height : IlluminaInputWidget.SINGLE_LINE_HEIGHT;
    }
  }
  get maxChars() {
    return this._inputField?.maxChars ?? 0;
  }
  set maxChars(maxChars) {
    if (this._inputField != null) {
      this._inputField.maxChars = Math.trunc(maxChars);
    }
  }
  get message() {
    return this._inputField?.caption ?? "";
  }
  set message(message) {
    if (this._inputField != null) {
      this._inputField.caption = message;
      this.refresh();
    }
  }
  get submitHandler() {
    return this._submitHandler;
  }
  set submitHandler(submitHandler) {
    this._submitHandler = submitHandler;
  }
  widgetProcedure = __name((event, window) => {
    switch (event.type) {
      case WindowEvent.WINDOW_EVENT_CHANGE:
        if (window === this._inputField) {
          this.refresh();
        }
        break;
      case WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN:
        if (window === this._inputField && event.charCode === 13 && this._submitButton?.visible) {
          this.submitMessage();
        }
        break;
      case WindowMouseEvent.CLICK:
        if (window === this._submitButton) {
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
