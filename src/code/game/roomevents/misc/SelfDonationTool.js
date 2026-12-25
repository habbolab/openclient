var SelfDonationTool = class extends Component {
  static {
    __name(this, "SelfDonationTool");
  }
  _roomEvents;
  _presetManager;
  _view = null;
  _donationPreviewer = null;
  _donationPreviewerItem = null;
  _previewerDisposed = false;
  constructor(roomEvents, context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._roomEvents = roomEvents;
    this._presetManager = new UbuntuPresetManager(roomEvents);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communication) => {
          this._communication = communication;
        },
        true,
      ),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker(this);
    this._messageEvents = [];
    this._messageEvents.push(new SelfDonationResultMessageEvent((event) => this.onSelfDonationResult(event)));
    for (let messageEvent of this._messageEvents) this.addMessageEvent(messageEvent);
  }
  get linkPattern() {
    return "selfdonation/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2)) {
      false;
      if (parts[1] === "open") {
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
  donateFurniture(furniture, currency, amount) {
    if (!false) return;
    let floorItemDataByName = this.roomEvents.sessionDataManager?.getFloorItemDataByName(furniture.className);
    if (floorItemDataByName == null) {
      this.roomEvents.windowManager.alert("${selfdonation.fail}", "${wireddonation.missing_furni}", 0, null);
      return;
    }
    this.onDonate(new ChestItemType(false, floorItemDataByName.id, ""), amount, String(currency.code));
  }
  onDonate(chestItemType, amount, bodyKey = "") {
    let validationError = this.validate(chestItemType, amount, bodyKey);
    if (validationError != null) {
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", validationError, 0, null);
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
    this._communication.connection.send(
      new SelfDonateItemMessageComposer(
        chestItemType.isWallItem,
        chestItemType.typeId,
        chestItemType.legacyPosterId,
        amount,
        bodyKey,
      ),
    );
  }
  onSelfDonationResult = __name((event) => {
    let parser = event.getParser();
    if (parser == null) return;
    let bodyKey;
    let titleKey;
    switch (parser.resultCode) {
      case SelfDonationResultMessageParser.RESULT_SUCCESS:
        bodyKey = "selfdonation.result.success";
        titleKey = "selfdonation.success";
        break;
      case SelfDonationResultMessageParser.RESULT_NOT_ALLOWED:
        bodyKey = "selfdonation.result.not_allowed";
        titleKey = "selfdonation.fail";
        break;
      default:
        bodyKey = "selfdonation.result.failed";
        titleKey = "selfdonation.fail";
        break;
    }
    let localization = this.localization.getLocalization(titleKey, titleKey);
    let bodyText = this.localization.getLocalization(bodyKey, bodyKey);
    this._roomEvents.windowManager.alert(localization, bodyText, 0, null);
  }, "onSelfDonationResult");
  validate(chestItemType, amount, bodyKey) {
    return (!false || bodyKey === "") && !this.isSandboxEnvironment
      ? this.sandboxWarningText
      : chestItemType == null
        ? this.localization.getLocalization("selfdonation.select_item", "Select a furniture item first.")
        : amount < 1 || amount > SelfDonationToolView.MAX_AMOUNT
          ? this.localization.getLocalizationWithParams(
              "selfdonation.invalid_amount",
              "Please enter an amount between 1 and %max%.",
              "max",
              `${SelfDonationToolView.MAX_AMOUNT}`,
            )
          : this.getFurnitureData(chestItemType) == null
            ? this.localization.getLocalization(
                "selfdonation.invalid_item",
                "This item cannot be donated from the sandbox tool.",
              )
            : null;
  }
  getFurnitureData(chestItemType) {
    return this._roomEvents == null || this._roomEvents.sessionDataManager == null || chestItemType == null
      ? null
      : chestItemType.isWallItem
        ? this._roomEvents.sessionDataManager.getWallItemData(chestItemType.typeId)
        : this._roomEvents.sessionDataManager.getFloorItemData(chestItemType.typeId);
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
      this.context.removeLinkEventTracker(this);
      this._donationPreviewer?.dispose();
      this._donationPreviewer = null;
      this._donationPreviewerItem = null;
      if (this._messageEvents != null)
        for (let messageEvent of this._messageEvents) this.removeMessageEvent(messageEvent);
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
  addMessageEvent(messageEvent) {
    this._communication?.addHabboConnectionMessageEvent(messageEvent);
  }
  removeMessageEvent(messageEvent) {
    this._communication?.removeHabboConnectionMessageEvent(messageEvent);
  }
};
