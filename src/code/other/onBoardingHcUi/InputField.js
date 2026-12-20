var InputField = class extends FlashSprite {
  constructor(context, dialogWidth, prompt, inputDefaultString, caption, subCaption, isPassword = false) {
    super();
    this._context = context;
    this._dialogWidth = dialogWidth;
    this._prompt = prompt;
    this._caption = caption;
    this._subCaption = subCaption;
    this._isPassword = isPassword;
    this._inputDefaultString = inputDefaultString ?? "";
    this.init();
  }
  static {
    __name(this, "InputField");
  }
  _style = LoaderUI.STYLE_HITCH;
  _disposed = false;
  _frame = null;
  _promptField = null;
  _field = null;
  _submitButton = null;
  _skipButton = null;
  _background = null;
  _inputClickedAlready = false;
  _maxWidth = 0;
  _inputDefaultString;
  dispose() {
    if (!this._disposed) {
      if (this._frame != null && this.contains(this._frame)) {
        this.removeChild(this._frame);
      }
      this._field = null;
      this._promptField = null;
      this._submitButton = null;
      this._skipButton = null;
      this._background = null;
      this._frame = null;
      this._context = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  init() {
    this._frame = LoaderUI.createFrame(
      this._caption,
      this._subCaption,
      new FlashRectangle(0, 0, this._dialogWidth, 1),
      this._style,
    );
    this.addChild(this._frame);
    let flashSprite = new FlashSprite();
    this._background = NineSplitSprite.INPUT_FIELD_HITCH.render(this._dialogWidth, 31);
    flashSprite.addChild(this._background);
    this._frame.addChild(flashSprite);
    this._maxWidth = flashSprite.width - 30;
    this._promptField = LoaderUI.createTextField(this._prompt, 18, 6710886, true, false, false, false);
    this._promptField.alpha = 0.8;
    this._promptField.x = flashSprite.x + 16;
    this._promptField.y = flashSprite.y + Math.trunc((flashSprite.height - this._promptField.height) / 2);
    this._promptField.width = this._maxWidth;
    this._promptField.visible = this._inputDefaultString.length === 0;
    this._frame.addChild(this._promptField);
    this._field = LoaderUI.createTextField(this._inputDefaultString, 18, 6710886, true, false, true, false);
    this._field.displayAsPassword = this._isPassword;
    this._frame.addChild(this._field);
    this._field.x = flashSprite.x + 16;
    this._field.y = flashSprite.y + Math.trunc((flashSprite.height - this._field.height) / 2);
    this._field.width = this._maxWidth;
    this._field.addEventListener(FlashMouseEvent.CLICK, this.onInputClicked);
    this._field.addEventListener(FlashEvent.CHANGE, this.onInputChange);
    if (this._inputDefaultString.length === 0) {
      this._field.autoSize = TextFieldAutoSize.NONE;
      this._field.width = this._maxWidth;
    }
    flashSprite.addEventListener(FlashMouseEvent.CLICK, this.onInputBackgroundClicked);
    this._frame.y = -Math.trunc(-50 / 2);
  }
  onInputChange = __name((event) => {
    if (!(this._promptField == null || this._field == null)) {
      this._promptField.visible = this._field.text.length === 0;
      if (this._field.width > this._maxWidth) {
        this._field.autoSize = TextFieldAutoSize.NONE;
        this._field.width = this._maxWidth;
      }
      if (event != null) {
        this.dispatchEvent(event.clone());
      }
    }
  }, "onInputChange");
  onInputBackgroundClicked = __name((event) => {
    if (this._context != null && this._field != null) {
      this._context.stage.focus = this._field;
    }
    this.onInputClicked(null);
  }, "onInputBackgroundClicked");
  onInputClicked = __name((event) => {
    if (!(this._inputClickedAlready || this._promptField == null || this._field == null)) {
      this._promptField.visible = false;
      this._inputClickedAlready = true;
      this._field.textColor = this._style === LoaderUI.STYLE_HITCH ? 6710886 : 0;
      this._field.removeEventListener(FlashMouseEvent.CLICK, this.onInputClicked);
      this.onInputChange(null);
    }
  }, "onInputClicked");
  get text() {
    return this._field?.text ?? "";
  }
};
