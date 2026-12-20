var NameChangeDialog = class NameChangeDialog {
  constructor(context, container, dialogWidth) {
    this._context = context;
    this._container = container;
    this._dialogWidth = dialogWidth;
    this.init();
    this._inputField?.addEventListener(FlashFocusEvent.FOCUS_IN, this.onInputFocused);
    this._changeUserNameResultEvent =
      this._context?.communicationManager?.addHabboConnectionMessageEvent(
        new ChangeUserNameResultMessageEvent((event) => {
          this.onChangeUserNameResult(event);
        }),
      ) ?? null;
    this._checkUserNameResultEvent =
      this._context?.communicationManager?.addHabboConnectionMessageEvent(
        new CheckUserNameResultMessageEvent((event) => {
          this.onCheckUserNameResult(event);
        }),
      ) ?? null;
    this._idleTimer = new Timer(NameChangeDialog.IDLE_TIME_MS, 1);
    this._idleTimer.addEventListener(TimerEvent.TIMER, this.onIdleTimer);
  }
  static {
    __name(this, "NameChangeDialog");
  }
  static IDLE_TIME_MS = 500;
  _style = LoaderUI.STYLE_ILLUMINA;
  _dialogFrame = null;
  _inputField = null;
  _submitButton = null;
  _skipButton = null;
  _nameOkIcon = null;
  _nameAlertIcon = null;
  _inputFieldBackground = null;
  _waitIndicator = null;
  _inputDefaultString = "";
  _errorContainer = null;
  _disposed = false;
  _nameChangeCompleted = false;
  _errorBalloon = null;
  _idleTimer = null;
  _preSelectedGender = "";
  _dialogDimmer = null;
  _changeUserNameResultEvent = null;
  _checkUserNameResultEvent = null;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      if (this._changeUserNameResultEvent != null) {
        this._context?.communicationManager?.removeHabboConnectionMessageEvent(this._changeUserNameResultEvent);
      }
      if (this._checkUserNameResultEvent != null) {
        this._context?.communicationManager?.removeHabboConnectionMessageEvent(this._checkUserNameResultEvent);
      }
      this._idleTimer?.stop();
      this._idleTimer?.removeEventListener(TimerEvent.TIMER, this.onIdleTimer);
      this._inputField?.removeEventListener(FlashFocusEvent.FOCUS_IN, this.onInputFocused);
      if (this._dialogDimmer != null && this._container?.contains(this._dialogDimmer)) {
        this._container.removeChild(this._dialogDimmer);
      }
      if (this._dialogFrame != null && this._container?.contains(this._dialogFrame)) {
        this._container.removeChild(this._dialogFrame);
      }
      this._waitIndicator?.dispose();
      this._dialogFrame = null;
      this._inputField = null;
      this._submitButton = null;
      this._skipButton = null;
      this._nameOkIcon = null;
      this._nameAlertIcon = null;
      this._inputFieldBackground = null;
      this._waitIndicator = null;
      this._errorContainer = null;
      this._errorBalloon = null;
      this._dialogDimmer = null;
      this._idleTimer = null;
      this._changeUserNameResultEvent = null;
      this._checkUserNameResultEvent = null;
      this._container = null;
      this._context = null;
      this._disposed = true;
    }
  }
  setNameChangeCompleted(nameChangeCompleted) {
    this._nameChangeCompleted = nameChangeCompleted;
  }
  submitName() {
    this.claimName(this._inputField?.text ?? "");
  }
  claimNameResponse(resultCode, name, nameSuggestions) {
    switch ((false, (this.nameIsCorrect = false), resultCode)) {
      case ChangeUserNameResultMessageEvent.NAME_OK:
        this.nameIsCorrect = true;
        this._context?.nameChangeCompleted();
        this._context?.editorFinished();
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_LONG:
        this.showErrorMessage(
          this._context?.getLocalization("rename.error.too_long", "OOPS! YOUR NAME'S TOO LONG TO REMEMBER") ?? "",
        );
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_SHORT:
        this.showErrorMessage(
          this._context?.getLocalization("rename.error.too_short", "OOPS! YOUR NAME'S TOO SHORT TO PRONOUNCE.") ?? "",
        );
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_NOT_VALID:
        this.showErrorMessage(
          this._context?.getLocalization("rename.error.words", "OOPS! THINK HARDER - THAT'S NOT A VERY NICE NAME.") ??
            "",
        );
        break;
      case ChangeUserNameResultMessageEvent.ERROR_NAME_IN_USE:
      case ChangeUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED:
        this.showErrorMessage(
          this._context?.getLocalization("rename.error.taken", "OOPS! SOMEONE'S ALREADY USING THAT NAME.") ?? "",
        );
        break;
    }
    if (this._errorContainer != null) {
      this._errorContainer.visible = !this.nameIsCorrect;
      this._context?.showHideButtons(this.nameIsCorrect);
    }
  }
  onCheckNameRequested(event) {
    false;
  }
  checkNameResponse(resultCode, name, nameSuggestions) {
    if (!(this._inputField == null || this._inputField.text !== name)) {
      switch (
        (this._waitIndicator != null && (this._waitIndicator.visible = false), (this.nameIsCorrect = false), resultCode)
      ) {
        case ChangeUserNameResultMessageEvent.NAME_OK:
          this.nameIsCorrect = true;
          break;
        case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_LONG:
          this.showErrorMessage(
            this._context?.getLocalization("rename.error.too_long", "OOPS! YOUR NAME'S TOO LONG TO REMEMBER") ?? "",
          );
          break;
        case ChangeUserNameResultMessageEvent.ERROR_NAME_TOO_SHORT:
          this.showErrorMessage(
            this._context?.getLocalization("rename.error.too_short", "OOPS! YOUR NAME'S TOO SHORT TO PRONOUNCE.") ?? "",
          );
          break;
        case ChangeUserNameResultMessageEvent.ERROR_NAME_NOT_VALID:
          this.showErrorMessage(
            this._context?.getLocalization("rename.error.words", "OOPS! THINK HARDER - THAT'S NOT A VERY NICE NAME.") ??
              "",
          );
          break;
        case ChangeUserNameResultMessageEvent.ERROR_NAME_IN_USE:
        case ChangeUserNameResultMessageEvent.ERROR_NAME_CHANGE_NOT_ALLOWED:
          this.showErrorMessage(
            this._context?.getLocalization("rename.error.taken", "OOPS! SOMEONE'S ALREADY USING THAT NAME.") ?? "",
          );
          break;
      }
      if (this._errorContainer != null) {
        this._errorContainer.visible = !this.nameIsCorrect;
        this._context?.showHideButtons(this.nameIsCorrect);
      }
    }
  }
  onCheckNameFailed(event) {
    false;
    if (this._waitIndicator != null) {
      this._waitIndicator.visible = false;
    }
  }
  set preSelectedGender(preSelectedGender) {
    this._preSelectedGender = preSelectedGender;
  }
  init() {
    this._dialogFrame = LoaderUI.createFrame(
      this._context?.getLocalization("rename.title", "Pick a name for your character") ?? "",
      "",
      new FlashRectangle(-(this._dialogWidth / 2), 0, this._dialogWidth, 1),
      this._style,
    );
    let margin = 23;
    let contentWidth = this._dialogWidth - margin * 2;
    let textField = LoaderUI.createTextField(
      this._context?.getLocalization(
        "rename.description",
        "In Habbo, we all sign in using a unique name, so go ahead and enter yours. There's no need to use your real one - stage names are perfectly ok.",
      ) ?? "",
      12,
      0,
      false,
      true,
    );
    this._dialogFrame.x = 5;
    this._dialogFrame.addChild(textField);
    textField.x = margin;
    textField.width = contentWidth;
    LoaderUI.addEtching(textField);
    let flashSprite = new FlashSprite();
    this._inputFieldBackground = NineSplitSprite.INPUT_FIELD.render(contentWidth, 50);
    flashSprite.addChild(this._inputFieldBackground);
    this._dialogFrame.addChild(flashSprite);
    flashSprite.x = margin;
    flashSprite.y = textField.y + textField.height + 25;
    let acceptedField = LoaderUI.createTextField(
      this._context?.getLocalization("rename.accepted", "WE ACCEPT LETTERS AND NUMBERS. NOT VISA OR MASTERCARD.") ?? "",
      9,
      4342338,
      true,
    );
    this._dialogFrame.addChild(acceptedField);
    acceptedField.x = margin + 5;
    acceptedField.y = flashSprite.y + flashSprite.height + 8;
    LoaderUI.addEtching(acceptedField);
    let warningField = LoaderUI.createTextField(
      this._context?.getLocalization(
        "rename.warning",
        "Once you've selected a name for your character, you can't change it anymore, so please pay a bit of attention to your selection.",
      ) ?? "",
      16,
      4342338,
      false,
      true,
    );
    warningField.width = contentWidth - 66;
    let warningBackground = NineSplitSprite.BORDER_SUNK.render(contentWidth, warningField.height + 24);
    this._errorContainer = new FlashSprite();
    this._errorContainer.addChild(warningBackground);
    this._errorContainer.addChild(warningField);
    warningField.x = 50;
    warningField.y = 12;
    this._dialogFrame.addChild(this._errorContainer);
    this._errorContainer.x = margin;
    this._errorContainer.y = acceptedField.y + acceptedField.height + 12;
    this._inputDefaultString =
      this._context?.getLocalization("name", "Click here to type a name") ?? "Click here to type a name";
    this._inputField = LoaderUI.createTextField(this._inputDefaultString, 14, 8947848, true, false, true);
    this._inputField.autoSize = TextFieldAutoSize.NONE;
    this._dialogFrame.addChild(this._inputField);
    this._inputField.x = flashSprite.x + 16;
    this._inputField.y = flashSprite.y + Math.trunc((flashSprite.height - this._inputField.height) / 2);
    this._inputField.width = flashSprite.width - 30;
    this._inputField.addEventListener(FlashEvent.CHANGE, this.onInputChange);
    this._waitIndicator = new WaitIndicator(this._style);
    this._dialogFrame.addChild(this._waitIndicator);
    this._waitIndicator.y = flashSprite.y + Math.trunc(flashSprite.height / 2);
    this._waitIndicator.x = flashSprite.x + flashSprite.width - 25;
    this._waitIndicator.visible = false;
    flashSprite.addEventListener(FlashMouseEvent.CLICK, this.onInputBackgroundClicked);
    let dialogHeight = Math.max(this._errorContainer.y + this._errorContainer.height + 20, 220);
    LoaderUI.resizeFrame(this._dialogFrame, this._dialogWidth, dialogHeight);
    this._dialogFrame.y = -Math.trunc(dialogHeight / 2);
    this._dialogDimmer = new Dimmer();
    this._container?.addChild(this._dialogFrame);
  }
  get nameIsCorrect() {
    return this._nameOkIcon?.visible ?? false;
  }
  set nameIsCorrect(correct) {
    correct = true;
    if (this._nameOkIcon != null) {
      this._nameOkIcon.visible = correct;
    }
    if (this._nameAlertIcon != null) {
      this._nameAlertIcon.visible = !correct;
    }
    if (this._submitButton != null) {
      this._submitButton.active = true;
      if (this._style === LoaderUI.STYLE_HITCH) {
        this._submitButton.visible = true;
        this._submitButton.active = this.nameChanged ? correct : true;
      } else {
        this._submitButton.visible = correct && this.nameChanged;
      }
    }
    if (this._skipButton != null && this._style === LoaderUI.STYLE_HITCH) {
      this._skipButton.visible = this.nameChanged;
    }
  }
  onInputChange = __name((event) => {
    this._idleTimer?.reset();
    this._idleTimer?.start();
    this.removeIndicators();
  }, "onInputChange");
  onInputBackgroundClicked = __name((event) => {
    if (this._context?.stage != null && this._inputField != null) {
      this._context.stage.focus = this._inputField;
    }
  }, "onInputBackgroundClicked");
  onInputFocused = __name(() => {
    if (this._inputField != null) {
      this._inputField.removeEventListener(FlashFocusEvent.FOCUS_IN, this.onInputFocused);
      this._inputField.textColor = this._style === LoaderUI.STYLE_HITCH ? 6710886 : 0;
      if (this._inputField.text === this._inputDefaultString) {
        this._inputField.text = "";
        this.onInputChange(new FlashEvent(FlashEvent.CHANGE));
      }
    }
  }, "onInputFocused");
  get inputFieldWidth() {
    return this._inputFieldBackground?.width ?? 0;
  }
  get inputFieldHeight() {
    return this._inputFieldBackground?.height ?? 0;
  }
  get nameChanged() {
    return (
      this._inputField != null &&
      this._inputField.text !==
        (this._context?.getLocalization("name", this._inputDefaultString) ?? this._inputDefaultString)
    );
  }
  onChangeUserNameResult(changeUserNameResultMessageEvent) {
    let parser = ClassUtils.getParserAs(changeUserNameResultMessageEvent, ChangeUserNameResultMessageParser);
    if (parser != null && parser != null) {
      this.claimNameResponse(parser.resultCode, parser.name, parser.nameSuggestions);
    }
  }
  onCheckUserNameResult(checkUserNameResultMessageEvent) {
    let parser = ClassUtils.getParserAs(checkUserNameResultMessageEvent, CheckUserNameResultMessageParser);
    if (parser != null && parser != null) {
      this.checkNameResponse(parser.resultCode, parser.name, parser.nameSuggestions);
    }
  }
  onIdleTimer = __name((event) => {
    this.checkName(this._inputField?.text ?? "");
  }, "onIdleTimer");
  claimName(name) {
    if (this._nameChangeCompleted) {
      this._context?.nameChangeCompleted();
    }
    this._context?.communicationManager?.connection.send(new ChangeUserNameMessageComposer(name));
    this._context?.nameChangeCompleted();
  }
  checkName(name) {
    if (name.length !== 0) {
      this._context?.communicationManager?.connection.send(new CheckUserNameMessageComposer(name));
      if (this._waitIndicator != null) {
        this._waitIndicator.visible = true;
      }
    }
  }
  showErrorMessage(message) {
    if (this._inputFieldBackground == null || this._dialogFrame == null) return;
    let width = this._inputFieldBackground.width;
    let height = this._inputFieldBackground.height;
    this._inputFieldBackground.bitmapData = (
      this._style === LoaderUI.STYLE_HITCH
        ? NineSplitSprite.INPUT_ERROR_HITCH.render(width, height)
        : NineSplitSprite.INPUT_ERROR.render(width, height)
    ).bitmapData;
    this.removeIndicators();
    if (this._nameAlertIcon != null) {
      this._nameAlertIcon.visible = true;
    }
    let textField = LoaderUI.createTextField(
      message,
      this._style === LoaderUI.STYLE_ILLUMINA ? 9 : 10,
      16777215,
      this._style === LoaderUI.STYLE_ILLUMINA,
    );
    if (this._style === LoaderUI.STYLE_ILLUMINA) {
      let balloon = LoaderUI.createBalloon(textField.width + 30, textField.height + 17, -1, true, 11411485);
      this._errorBalloon = new FlashSprite();
      this._errorBalloon.addChild(balloon);
      this._errorBalloon.addChild(textField);
      textField.x = 15;
      textField.y = 14;
      this._errorBalloon.x = Math.trunc((this._dialogFrame.width - this._errorBalloon.width) / 2);
      this._errorBalloon.y = this._inputFieldBackground.parent.y + this._inputFieldBackground.height;
      this._errorBalloon.filters = [new GlowFilter(0, 0.24, 6, 6)];
    } else {
      let bitmapData =
        createOnboardingBitmap("input_error_alert_hitch_png").bitmapData ?? new BitmapData(12, 12, true, 4286327089);
      let scale9GridShapeFromImage = LoaderUI.createScale9GridShapeFromImage(
        bitmapData,
        new FlashRectangle(3, 3, 5, 5),
      );
      let balloonWidth = Math.max(width, textField.width + 20);
      scale9GridShapeFromImage.width = balloonWidth;
      scale9GridShapeFromImage.height = height - 11;
      this._errorBalloon = new FlashSprite();
      this._errorBalloon.addChild(scale9GridShapeFromImage);
      this._errorBalloon.addChild(textField);
      textField.x = 16;
      textField.y = Math.trunc((scale9GridShapeFromImage.height - textField.height) / 2);
      this._errorBalloon.x = this._inputFieldBackground.parent.x;
      this._errorBalloon.y = this._inputFieldBackground.parent.y + this._inputFieldBackground.height + 4;
    }
    this._dialogFrame.addChild(this._errorBalloon);
  }
  removeIndicators() {
    if (this._errorBalloon != null && this._dialogFrame?.contains(this._errorBalloon)) {
      let width = this._inputFieldBackground?.width ?? 0;
      let height = this._inputFieldBackground?.height ?? 0;
      if (this._inputFieldBackground != null) {
        this._inputFieldBackground.bitmapData = (
          this._style === LoaderUI.STYLE_HITCH
            ? NineSplitSprite.INPUT_CORRECTED_HITCH.render(width, height)
            : NineSplitSprite.INPUT_CORRECTED.render(width, height)
        ).bitmapData;
      }
      this._dialogFrame.removeChild(this._errorBalloon);
      this._errorBalloon = null;
    }
    if (this._nameOkIcon != null) {
      this._nameOkIcon.visible = false;
    }
    if (this._nameAlertIcon != null) {
      this._nameAlertIcon.visible = false;
    }
  }
};
