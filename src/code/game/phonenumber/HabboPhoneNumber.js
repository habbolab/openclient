var HabboPhoneNumber = class extends Component {
  static {
    __name(this, "HabboPhoneNumber");
  }
  _phoneNumberCollectView = null;
  _phoneNumberCollectMinimizedView = null;
  _verificationCodeInputView = null;
  _verificationCodeInputMinimizedView = null;
  _retryEnableTime = 0;
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (toolbar) => {
        this._toolbar = toolbar;
      }),
    ]);
  }
  initComponent() {
    if (!this.getBoolean("sms.identity.verification.enabled")) return;
    this._connection = this._communicationManager?.connection ?? null;
    let e = __name((a) => {
      this.onStateMessage(a);
    }, "onStateMessageCallback");
    let t = __name((a) => {
      this.onPhoneNumberResultMessage(a);
    }, "onPhoneNumberResultMessageCallback");
    let r = __name((a) => {
      this.onVerificationCodeResultMessage(a);
    }, "onVerificationCodeResultMessageCallback");
    this._connection?.addMessageEvent(new PhoneCollectionStateMessageEvent(e));
    this._connection?.addMessageEvent(new TryPhoneNumberResultMessageEvent(t));
    this._connection?.addMessageEvent(new TryVerificationCodeResultMessageEvent(r));
  }
  dispose() {
    this.destroyCollectView();
    this.destroyCollectMinimizedView();
    this.destroyVerifyView();
    this.destroyVerifyMinimizedView();
    this._connection = null;
    this._communicationManager = null;
    this._localizationManager = null;
    this._sessionDataManager = null;
    this._toolbar = null;
    this._windowManager = null;
    super.dispose();
  }
  sendTryPhoneNumber(e, t) {
    this._connection?.send(new TryPhoneNumberMessageComposer(e, t));
  }
  sendTryVerificationCode(e) {
    if (e !== "") {
      this._connection?.send(new VerifyCodeMessageComposer(e.toUpperCase()));
    }
  }
  setNeverAgain() {
    this._connection?.send(
      new SetPhoneNumberVerificationStatusMessageComposer(PhoneNumberCollectStateEnum.NEVER_AGAIN),
    );
    this.destroyCollectView();
  }
  setCollectViewMinimized(e) {
    if (e) {
      this.destroyCollectView();
      this.createCollectMinimizedView();
    } else {
      this.destroyCollectMinimizedView();
      this.createCollectView();
    }
  }
  setVerifyViewMinimized(e) {
    if (e) {
      this.destroyVerifyView();
      this.createVerifyMinimizedView();
    } else {
      this.destroyVerifyMinimizedView();
      this.createVerifyView();
    }
  }
  requestPhoneNumberCollectionReset() {
    this.destroyVerifyView();
    this._connection?.send(new ResetPhoneNumberStateMessageComposer());
  }
  get windowManager() {
    if (this._windowManager == null) throw new Error("Window manager is not available.");
    return this._windowManager;
  }
  get localizationManager() {
    if (this._localizationManager == null) throw new Error("Localization manager is not available.");
    return this._localizationManager;
  }
  get retryEnableTime() {
    return this._retryEnableTime;
  }
  onPhoneNumberResultMessage = __name((e) => {
    let parser = e.getParser();
    switch (parser.resultCode) {
      case PhoneNumberVerificationStatusEnum.VERIFIED:
        this.destroyCollectView();
        break;
      case PhoneNumberVerificationStatusEnum.OK:
      case PhoneNumberVerificationStatusEnum.NON_VERIFIED:
      case PhoneNumberVerificationStatusEnum.TOKEN_SENT:
        this.destroyCollectView();
        this._retryEnableTime = parser.millisToAllowProcessReset + getTimer();
        this.createVerifyView();
        break;
      case PhoneNumberVerificationStatusEnum.ERROR:
      case PhoneNumberVerificationStatusEnum.RATE_LIMIT:
      case PhoneNumberVerificationStatusEnum.NUMBER_MISTYPED:
      case PhoneNumberVerificationStatusEnum.NUMBER_ALREADY_VERIFIED:
        if (this._phoneNumberCollectMinimizedView == null && this._phoneNumberCollectView == null) {
          this.createCollectView();
        } else {
          if (this._phoneNumberCollectMinimizedView != null) {
            this.setCollectViewMinimized(false);
          }
        }
        this._windowManager?.alert(
          "${generic.alert.title}",
          "${phone.number.collect.error." + parser.resultCode + "}",
          0,
          null,
        );
        this._phoneNumberCollectView?.handleSubmitFailure(parser.resultCode);
        break;
    }
  }, "onPhoneNumberResultMessage");
  onVerificationCodeResultMessage = __name((e) => {
    let parser = e.getParser();
    switch (parser.resultCode) {
      case PhoneNumberVerificationStatusEnum.VERIFIED:
      case PhoneNumberVerificationStatusEnum.OK:
        this.destroyVerifyView();
        break;
      case PhoneNumberVerificationStatusEnum.ERROR:
        if (this._verificationCodeInputMinimizedView == null && this._verificationCodeInputView == null) {
          this._retryEnableTime = getTimer() + parser.millisecondsToAllowProcessReset;
          this.createVerifyView();
        } else {
          if (this._verificationCodeInputMinimizedView != null) {
            this.setVerifyViewMinimized(false);
          }
        }
        this._verificationCodeInputView?.handleSubmitFailure(parser.resultCode);
        break;
    }
  }, "onVerificationCodeResultMessage");
  onStateMessage = __name((e) => {
    let parser = e.getParser();
    let collectionStatusCode = parser.collectionStatusCode;
    let phoneStatusCode = parser.phoneStatusCode;
    this.context.configuration?.setProperty("phone.collection.status", collectionStatusCode.toString());
    this.context.configuration?.setProperty("phone.verification.status", phoneStatusCode.toString());
    if (collectionStatusCode !== PhoneNumberCollectStateEnum.NEVER_AGAIN) {
      if (
        collectionStatusCode === PhoneNumberCollectStateEnum.TOKEN_INPUT &&
        (phoneStatusCode === PhoneNumberVerificationStatusEnum.NON_VERIFIED ||
          phoneStatusCode === PhoneNumberVerificationStatusEnum.TOKEN_SENT)
      ) {
        this.destroyCollectView();
        this._retryEnableTime = parser.millisecondsToAllowProcessReset + getTimer();
        this.createVerifyView();
        return;
      }
      switch (phoneStatusCode) {
        case PhoneNumberVerificationStatusEnum.NON_EXISTING:
        case PhoneNumberVerificationStatusEnum.NON_VERIFIED:
          this.createCollectView();
          break;
        case PhoneNumberVerificationStatusEnum.VERIFIED:
        case PhoneNumberVerificationStatusEnum.OK:
          this.destroyCollectView();
          this.destroyVerifyView();
          break;
      }
    }
  }, "onStateMessage");
  createCollectView() {
    this.destroyCollectView();
    let t = (this.context.configuration?.getProperty("phone.number.preferred.countries") ?? "").split(",");
    this._phoneNumberCollectView = new PhoneNumberCollectView(this, t);
  }
  createVerifyView() {
    this.destroyVerifyView();
    this._verificationCodeInputView = new VerificationCodeInputView(this);
  }
  createCollectMinimizedView() {
    this.destroyCollectMinimizedView();
    this._phoneNumberCollectMinimizedView = new PhoneNumberCollectMinimizedView(this);
    this._toolbar?.extensionView?.attachExtension(
      ToolbarDisplayExtensionIds.PHONE_NUMBER,
      this._phoneNumberCollectMinimizedView.window,
      ExtensionFixedSlotsEnum.SLOT_PHONE_NUMBER,
    );
  }
  createVerifyMinimizedView() {
    this.destroyVerifyMinimizedView();
    this._verificationCodeInputMinimizedView = new VerificationCodeInputMinimizedView(this);
    this._toolbar?.extensionView?.attachExtension(
      ToolbarDisplayExtensionIds.VERIFICATION_CODE,
      this._verificationCodeInputMinimizedView.window,
      ExtensionFixedSlotsEnum.SLOT_PHONE_NUMBER,
    );
  }
  destroyCollectView() {
    this._phoneNumberCollectView?.dispose();
    this._phoneNumberCollectView = null;
  }
  destroyVerifyView() {
    this._verificationCodeInputView?.dispose();
    this._verificationCodeInputView = null;
  }
  destroyCollectMinimizedView() {
    this._toolbar?.extensionView?.detachExtension(ToolbarDisplayExtensionIds.PHONE_NUMBER);
    this._phoneNumberCollectMinimizedView?.dispose();
    this._phoneNumberCollectMinimizedView = null;
  }
  destroyVerifyMinimizedView() {
    this._toolbar?.extensionView?.detachExtension(ToolbarDisplayExtensionIds.VERIFICATION_CODE);
    this._verificationCodeInputMinimizedView?.dispose();
    this._verificationCodeInputMinimizedView = null;
  }
};
