var NameChangeDialog = class NameChangeDialog {
  constructor(e, t, r) {
    this._context = e;
    this._container = t;
    this._dialogWidth = r;
    this.init();
    this._inputField?.addEventListener(FlashFocusEvent.FOCUS_IN, this.onInputFocused);
    this._changeUserNameResultEvent =
      this._context?.communicationManager?.addHabboConnectionMessageEvent(
        new ChangeUserNameResultMessageEvent((a) => {
          this.onChangeUserNameResult(a);
        }),
      ) ?? null;
    this._checkUserNameResultEvent =
      this._context?.communicationManager?.addHabboConnectionMessageEvent(
        new CheckUserNameResultMessageEvent((a) => {
          this.onCheckUserNameResult(a);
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
  setNameChangeCompleted(e) {
    this._nameChangeCompleted = e;
  }
  submitName() {
    this.claimName(this._inputField?.text ?? "");
  }
  claimNameResponse(e, t, r) {
    switch ((false, (this.nameIsCorrect = false), e)) {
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
  onCheckNameRequested(e) {
    false;
  }
  checkNameResponse(e, t, r) {
    if (!(this._inputField == null || this._inputField.text !== t)) {
      switch ((this._waitIndicator != null && (this._waitIndicator.visible = false), (this.nameIsCorrect = false), e)) {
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
  onCheckNameFailed(e) {
    false;
    if (this._waitIndicator != null) {
      this._waitIndicator.visible = false;
    }
  }
  set preSelectedGender(e) {
    this._preSelectedGender = e;
  }
  init() {
    this._dialogFrame = LoaderUI.createFrame(
      this._context?.getLocalization("rename.title", "Pick a name for your character") ?? "",
      "",
      new FlashRectangle(-(this._dialogWidth / 2), 0, this._dialogWidth, 1),
      this._style,
    );
    let e = 23;
    let t = this._dialogWidth - e * 2;
    let r = LoaderUI.createTextField(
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
    this._dialogFrame.addChild(r);
    r.x = e;
    r.width = t;
    LoaderUI.addEtching(r);
    let a = new FlashSprite();
    this._inputFieldBackground = NineSplitSprite.INPUT_FIELD.render(t, 50);
    a.addChild(this._inputFieldBackground);
    this._dialogFrame.addChild(a);
    a.x = e;
    a.y = r.y + r.height + 25;
    let s = LoaderUI.createTextField(
      this._context?.getLocalization("rename.accepted", "WE ACCEPT LETTERS AND NUMBERS. NOT VISA OR MASTERCARD.") ?? "",
      9,
      4342338,
      true,
    );
    this._dialogFrame.addChild(s);
    s.x = e + 5;
    s.y = a.y + a.height + 8;
    LoaderUI.addEtching(s);
    let o = LoaderUI.createTextField(
      this._context?.getLocalization(
        "rename.warning",
        "Once you've selected a name for your character, you can't change it anymore, so please pay a bit of attention to your selection.",
      ) ?? "",
      16,
      4342338,
      false,
      true,
    );
    o.width = t - 66;
    let d = NineSplitSprite.BORDER_SUNK.render(t, o.height + 24);
    this._errorContainer = new FlashSprite();
    this._errorContainer.addChild(d);
    this._errorContainer.addChild(o);
    o.x = 50;
    o.y = 12;
    this._dialogFrame.addChild(this._errorContainer);
    this._errorContainer.x = e;
    this._errorContainer.y = s.y + s.height + 12;
    this._inputDefaultString =
      this._context?.getLocalization("name", "Click here to type a name") ?? "Click here to type a name";
    this._inputField = LoaderUI.createTextField(this._inputDefaultString, 14, 8947848, true, false, true);
    this._inputField.autoSize = TextFieldAutoSize.NONE;
    this._dialogFrame.addChild(this._inputField);
    this._inputField.x = a.x + 16;
    this._inputField.y = a.y + Math.trunc((a.height - this._inputField.height) / 2);
    this._inputField.width = a.width - 30;
    this._inputField.addEventListener(FlashEvent.CHANGE, this.onInputChange);
    this._waitIndicator = new WaitIndicator(this._style);
    this._dialogFrame.addChild(this._waitIndicator);
    this._waitIndicator.y = a.y + Math.trunc(a.height / 2);
    this._waitIndicator.x = a.x + a.width - 25;
    this._waitIndicator.visible = false;
    a.addEventListener(FlashMouseEvent.CLICK, this.onInputBackgroundClicked);
    let c = Math.max(this._errorContainer.y + this._errorContainer.height + 20, 220);
    LoaderUI.resizeFrame(this._dialogFrame, this._dialogWidth, c);
    this._dialogFrame.y = -Math.trunc(c / 2);
    this._dialogDimmer = new Dimmer();
    this._container?.addChild(this._dialogFrame);
  }
  get nameIsCorrect() {
    return this._nameOkIcon?.visible ?? false;
  }
  set nameIsCorrect(e) {
    e = true;
    if (this._nameOkIcon != null) {
      this._nameOkIcon.visible = e;
    }
    if (this._nameAlertIcon != null) {
      this._nameAlertIcon.visible = !e;
    }
    if (this._submitButton != null) {
      this._submitButton.active = true;
      if (this._style === LoaderUI.STYLE_HITCH) {
        this._submitButton.visible = true;
        this._submitButton.active = this.nameChanged ? e : true;
      } else {
        this._submitButton.visible = e && this.nameChanged;
      }
    }
    if (this._skipButton != null && this._style === LoaderUI.STYLE_HITCH) {
      this._skipButton.visible = this.nameChanged;
    }
  }
  onInputChange = __name((e) => {
    this._idleTimer?.reset();
    this._idleTimer?.start();
    this.removeIndicators();
  }, "onInputChange");
  onInputBackgroundClicked = __name((e) => {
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
  onChangeUserNameResult(e) {
    let t = ClassUtils.getParserAs(e, ChangeUserNameResultMessageParser);
    if (t != null && t != null) {
      this.claimNameResponse(t.resultCode, t.name, t.nameSuggestions);
    }
  }
  onCheckUserNameResult(e) {
    let t = ClassUtils.getParserAs(e, CheckUserNameResultMessageParser);
    if (t != null && t != null) {
      this.checkNameResponse(t.resultCode, t.name, t.nameSuggestions);
    }
  }
  onIdleTimer = __name((e) => {
    this.checkName(this._inputField?.text ?? "");
  }, "onIdleTimer");
  claimName(e) {
    if (this._nameChangeCompleted) {
      this._context?.nameChangeCompleted();
    }
    this._context?.communicationManager?.connection.send(new ChangeUserNameMessageComposer(e));
    this._context?.nameChangeCompleted();
  }
  checkName(e) {
    if (e.length !== 0) {
      this._context?.communicationManager?.connection.send(new CheckUserNameMessageComposer(e));
      if (this._waitIndicator != null) {
        this._waitIndicator.visible = true;
      }
    }
  }
  showErrorMessage(e) {
    if (this._inputFieldBackground == null || this._dialogFrame == null) return;
    let t = this._inputFieldBackground.width;
    let r = this._inputFieldBackground.height;
    this._inputFieldBackground.bitmapData = (
      this._style === LoaderUI.STYLE_HITCH
        ? NineSplitSprite.INPUT_ERROR_HITCH.render(t, r)
        : NineSplitSprite.INPUT_ERROR.render(t, r)
    ).bitmapData;
    this.removeIndicators();
    if (this._nameAlertIcon != null) {
      this._nameAlertIcon.visible = true;
    }
    let a = LoaderUI.createTextField(
      e,
      this._style === LoaderUI.STYLE_ILLUMINA ? 9 : 10,
      16777215,
      this._style === LoaderUI.STYLE_ILLUMINA,
    );
    if (this._style === LoaderUI.STYLE_ILLUMINA) {
      let s = LoaderUI.createBalloon(a.width + 30, a.height + 17, -1, true, 11411485);
      this._errorBalloon = new FlashSprite();
      this._errorBalloon.addChild(s);
      this._errorBalloon.addChild(a);
      a.x = 15;
      a.y = 14;
      this._errorBalloon.x = Math.trunc((this._dialogFrame.width - this._errorBalloon.width) / 2);
      this._errorBalloon.y = this._inputFieldBackground.parent.y + this._inputFieldBackground.height;
      this._errorBalloon.filters = [new GlowFilter(0, 0.24, 6, 6)];
    } else {
      let o =
        createOnboardingBitmap("input_error_alert_hitch_png").bitmapData ?? new BitmapData(12, 12, true, 4286327089);
      let d = LoaderUI.createScale9GridShapeFromImage(o, new FlashRectangle(3, 3, 5, 5));
      let c = Math.max(t, a.width + 20);
      d.width = c;
      d.height = r - 11;
      this._errorBalloon = new FlashSprite();
      this._errorBalloon.addChild(d);
      this._errorBalloon.addChild(a);
      a.x = 16;
      a.y = Math.trunc((d.height - a.height) / 2);
      this._errorBalloon.x = this._inputFieldBackground.parent.x;
      this._errorBalloon.y = this._inputFieldBackground.parent.y + this._inputFieldBackground.height + 4;
    }
    this._dialogFrame.addChild(this._errorBalloon);
  }
  removeIndicators() {
    if (this._errorBalloon != null && this._dialogFrame?.contains(this._errorBalloon)) {
      let e = this._inputFieldBackground?.width ?? 0;
      let t = this._inputFieldBackground?.height ?? 0;
      if (this._inputFieldBackground != null) {
        this._inputFieldBackground.bitmapData = (
          this._style === LoaderUI.STYLE_HITCH
            ? NineSplitSprite.INPUT_CORRECTED_HITCH.render(e, t)
            : NineSplitSprite.INPUT_CORRECTED.render(e, t)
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
