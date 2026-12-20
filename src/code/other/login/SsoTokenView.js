var SsoTokenView = class extends FlashSprite {
  constructor(context) {
    super();
    this._context = context;
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.init();
  }
  static {
    __name(this, "SsoTokenView");
  }
  _titleField = null;
  _saveButton = null;
  _cancelButton = null;
  _loginAreaWidth = 640;
  _tokenField = null;
  _initialized = false;
  dispose() {
    this._tokenField?.removeEventListener(FlashEvent.CHANGE, this.onInputChange);
    this._tokenField?.removeEventListener(FlashKeyboardEvent.KEY_DOWN, this.onInputKeyboardEvent);
  }
  init() {
    if (!this._initialized) {
      this._initialized = true;
      this.addTitleField();
      this.addInputFields();
      this.addButtons();
    }
  }
  ready() {
    if (this._saveButton != null) {
      this._saveButton.active = true;
    }
  }
  addTitleField() {
    if (this._titleField == null) {
      this._titleField = LoaderUI.createTextField(
        "${connection.login.title}",
        40,
        LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
        false,
        true,
        false,
        false,
        TextFormatAlign.LEFT,
      );
      this._titleField.x = 0;
      this._titleField.y = 0;
      this._titleField.width = 500;
      this._titleField.multiline = false;
      this._titleField.thickness = 50;
      this.addChild(this._titleField);
    }
  }
  addInputFields() {
    this._tokenField = new InputField(
      this._context,
      this._loginAreaWidth,
      "${connection.login.code.prompt}",
      "",
      "${connection.login.useTicket}",
      "",
      true,
    );
    this.addChild(this._tokenField);
    this._tokenField.addEventListener(FlashEvent.CHANGE, this.onInputChange);
    this._tokenField.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onInputKeyboardEvent);
    this._tokenField.x = 0;
    this._tokenField.y = 100;
  }
  addButtons() {
    this._cancelButton = new ColouredButton(
      ColouredButton.BUTTON_RED,
      "${generic.cancel}",
      new FlashRectangle(0, 300, 0, 40),
      true,
      this.onCancel,
      14211288,
    );
    this.addChild(this._cancelButton);
    this._saveButton = new ColouredButton(
      ColouredButton.BUTTON_GREEN,
      "${connection.login.play}",
      new FlashRectangle(0, 300, 0, 40),
      true,
      this.onLogin,
      14211288,
    );
    this._saveButton.active = false;
    this.addChild(this._saveButton);
  }
  validateToken(t) {
    let text = this._tokenField?.text ?? "";
    if (text.length === 0) return false;
    let a = text.split(".");
    if (a.length !== 3 && a.length !== 4) return false;
    let s = String(a[0] ?? "").replace("hh", "");
    s = s.replace("br", "pt");
    s = s.replace("us", "en");
    t.push(s);
    t.push(String(a[1] ?? ""));
    t.push(String(a[2] ?? ""));
    return true;
  }
  onInputKeyboardEvent = __name((t) => {
    if (t.charCode === Keyboard.ENTER && this._saveButton?.active) {
      this.onLogin(null);
    }
  }, "onInputKeyboardEvent");
  onInputChange = __name((t) => {
    let r = [];
    if (this.validateToken(r)) {
      this._context.updateEnvironment(r[0] ?? "", true);
      if (this._saveButton != null) {
        this._saveButton.active = true;
      }
    } else {
      if (this._saveButton != null) {
        this._saveButton.active = false;
      }
    }
  }, "onInputChange");
  onLogin = __name((t) => {
    let r = [];
    if (this.validateToken(r)) {
      this._context.initLoginWithSsoToken(r[0] ?? "", `${r[1] ?? ""}.${r[2] ?? ""}`);
    } else {
      if (this._saveButton != null) {
        this._saveButton.active = false;
      }
    }
  }, "onLogin");
  onCancel = __name((t) => {
    this._context.showScreen(LoginFlow.SCREEN_ENVIRONMENT);
  }, "onCancel");
  onAddedToStage = __name((t) => {
    let timer = new Timer(20, 1);
    timer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAlignElements);
    timer.start();
  }, "onAddedToStage");
  onAlignElements = __name((t) => {
    if (!(this._tokenField == null || this._saveButton == null || this._cancelButton == null)) {
      LoaderUI.alignAnchors(this._tokenField, 0, LoaderUI.ANCHOR_RIGHT, this._saveButton);
      LoaderUI.alignAnchors(this._saveButton, -20 - this._cancelButton.width, LoaderUI.ANCHOR_LEFT, this._cancelButton);
    }
  }, "onAlignElements");
};
