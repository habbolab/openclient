var SelfDonationTool = class extends Component {
  static {
    __name(this, "SelfDonationTool");
  }
  _roomEvents;
  _presetManager;
  _view = null;
  _previewerDisposed = false;
  constructor(e, t, r = 0, a = null) {
    super(t, r, a);
    this._roomEvents = e;
    this._presetManager = new UbuntuPresetManager(e);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communication = e;
        },
        true,
      ),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker(this);
    this._messageEvents = [];
    this._messageEvents.push(new SelfDonationResultMessageEvent((e) => this.onSelfDonationResult(e)));
    for (let e of this._messageEvents) this.addMessageEvent(e);
  }
  get linkPattern() {
    return "selfdonation/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2)) {
      if (t[1] === "open") {
        this.open();
      }
    }
  }
  open() {
    if (!(this._previewerDisposed || !this.isSandboxEnvironment)) {
      this.ensureView();
      this._view.showTool();
    }
  }
  onDonate(e, t) {
    let r = this.validate(e, t);
    if (r != null) {
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", r, 0, null);
      return;
    }
    if (this._communication == null || this._communication.connection == null) {
      this._roomEvents.windowManager.alert(
        "${wiredfurni.error.title}",
        this.localization.getLocalization("selfdonation.no_connection", "Connection is not ready yet."),
        0,
        null,
      );
      return;
    }
    this._communication.connection.send(new SelfDonateItemMessageComposer(e.isWallItem, e.typeId, e.legacyPosterId, t));
  }
  onSelfDonationResult = __name((e) => {
    let t = e.getParser();
    if (t == null) return;
    let r;
    let a;
    switch (t.resultCode) {
      case SelfDonationResultMessageParser.RESULT_SUCCESS:
        r = "selfdonation.result.success";
        a = "selfdonation.success";
        break;
      case SelfDonationResultMessageParser.RESULT_NOT_ALLOWED:
        r = "selfdonation.result.not_allowed";
        a = "selfdonation.fail";
        break;
      default:
        r = "selfdonation.result.failed";
        a = "selfdonation.fail";
        break;
    }
    let s = this.localization.getLocalization(a, a);
    let o = this.localization.getLocalization(r, r);
    this._roomEvents.windowManager.alert(s, o, 0, null);
  }, "onSelfDonationResult");
  validate(e, t) {
    return this.isSandboxEnvironment
      ? e == null
        ? this.localization.getLocalization("selfdonation.select_item", "Select a furniture item first.")
        : t < 1 || t > SelfDonationToolView.MAX_AMOUNT
          ? this.localization.getLocalizationWithParams(
              "selfdonation.invalid_amount",
              "Please enter an amount between 1 and %max%.",
              "max",
              `${SelfDonationToolView.MAX_AMOUNT}`,
            )
          : this.getFurnitureData(e) == null
            ? this.localization.getLocalization(
                "selfdonation.invalid_item",
                "This item cannot be donated from the sandbox tool.",
              )
            : null
      : this.sandboxWarningText;
  }
  getFurnitureData(e) {
    return this._roomEvents == null || this._roomEvents.sessionDataManager == null || e == null
      ? null
      : e.isWallItem
        ? this._roomEvents.sessionDataManager.getWallItemData(e.typeId)
        : this._roomEvents.sessionDataManager.getFloorItemData(e.typeId);
  }
  ensureView() {
    if (this._view == null) {
      this._view = new SelfDonationToolView(this, this._presetManager);
    }
  }
  get sandboxWarningText() {
    return this.localization.getLocalization(
      "selfdonation.sandbox_only",
      "Self donation only works in the sandbox environment.",
    );
  }
  get roomEvents() {
    return this._roomEvents;
  }
  get localization() {
    return this._roomEvents.localization;
  }
  get isSandboxEnvironment() {
    return SandboxEnvironments.isSandboxEnvironmentId(this.getProperty(HabboProperty.ENVIRONMENT_ID));
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._previewerDisposed = true;
      if (this._messageEvents != null) for (let e of this._messageEvents) this.removeMessageEvent(e);
      this._messageEvents = null;
      if (this._view != null) {
        this._view.dispose();
        this._view = null;
      }
      this._presetManager = null;
      this._roomEvents = null;
      this._communication = null;
      super.dispose();
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  addMessageEvent(e) {
    this._communication?.addHabboConnectionMessageEvent(e);
  }
  removeMessageEvent(e) {
    this._communication?.removeHabboConnectionMessageEvent(e);
  }
};
