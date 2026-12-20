var LoginView = class extends FlashSprite {
  constructor(context) {
    super();
    this._context = context;
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.init();
  }
  static {
    __name(this, "LoginView");
  }
  _titleField = null;
  _saveButton = null;
  _cancelButton = null;
  _loginNameField = null;
  _loginAreaWidth = 640;
  _passwordField = null;
  _initialized = false;
  dispose() {
    this._saveButton?.dispose();
    this._cancelButton?.dispose();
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
    this._loginNameField = new InputField(
      this._context,
      this._loginAreaWidth,
      "${connection.login.email}",
      CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_LOGIN_NAME) ?? "",
      "${connection.login.missing_credentials}",
      "",
    );
    this.addChild(this._loginNameField);
    this._loginNameField.x = 0;
    this._loginNameField.y = 100;
    this._passwordField = new InputField(
      this._context,
      this._loginAreaWidth,
      "${connection.login.password}",
      CommunicationUtils.restorePassword() ?? "",
      "",
      "",
      true,
    );
    this.addChild(this._passwordField);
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
      this.saveOutfit,
      14211288,
    );
    this._saveButton.active = false;
    this.addChild(this._saveButton);
  }
  saveOutfit = __name((event) => {
    this._context.initLogin(this._loginNameField?.text ?? "", this._passwordField?.text ?? "");
  }, "saveOutfit");
  onCancel = __name((event) => {
    this._context.showScreen(LoginFlow.SCREEN_ENVIRONMENT);
  }, "onCancel");
  onAddedToStage = __name((event) => {
    let timer = new Timer(20, 1);
    timer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAlignElements);
    timer.start();
  }, "onAddedToStage");
  onAlignElements = __name((event) => {
    if (!(
      this._loginNameField == null ||
      this._passwordField == null ||
      this._saveButton == null ||
      this._cancelButton == null
    )) {
      LoaderUI.lineUpVertically(this._loginNameField, -20, this._passwordField);
      LoaderUI.alignAnchors(this._loginNameField, 0, LoaderUI.ANCHOR_LEFT, this._passwordField);
      LoaderUI.alignAnchors(this._loginNameField, 0, LoaderUI.ANCHOR_RIGHT, this._saveButton);
      LoaderUI.lineUpHorizontallyRevers(this._saveButton, 20, this._cancelButton);
    }
  }, "onAlignElements");
};
