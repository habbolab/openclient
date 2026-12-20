var ChestNotificationSettingsUI = class extends AbstractUbuntuWiredUI {
  constructor(chestController, presetManager) {
    super(chestController.roomEvents, presetManager);
    this._chestController = chestController;
    this._updateSuccessEvent = new ChestPreferencesUpdateSuccessMessageEvent((event) => this.onUpdateSuccess(event));
    this._chestController.addMessageEvent(this._updateSuccessEvent);
    let wiredStyle = presetManager.wiredStyle;
    let usageInfoSection = presetManager.createUsageInfoSection(
      "${wiredchests.notification_settings.notification_info.desc}",
      true,
      "${wiredchests.notification_settings.notification_info}",
    );
    let genericOptions = [
      new CheckboxOptionParam("${wiredchests.notification_settings.enable_notifications.generic.0}", 0),
      new CheckboxOptionParam("${wiredchests.notification_settings.enable_notifications.generic.1}", 1),
    ];
    let wiredOptions = [
      new CheckboxOptionParam("${wiredchests.notification_settings.enable_notifications.wired.0}", 0),
      new CheckboxOptionParam("${wiredchests.notification_settings.enable_notifications.wired.1}", 1),
      new CheckboxOptionParam("${wiredchests.notification_settings.enable_notifications.wired.2}", 2),
    ];
    this._genericNotifications = presetManager.createCheckboxGroup(genericOptions);
    this._wiredNotifications = presetManager.createCheckboxGroup(wiredOptions);
    let section = presetManager.createSection(
      "${wiredchests.notification_settings.enable_notifications.generic}",
      this._genericNotifications,
    );
    section.splitterVisible = false;
    this._wiredNotificationsSection = presetManager.createSection(
      "${wiredchests.notification_settings.enable_notifications.wired}",
      this._wiredNotifications,
    );
    let simpleListView = presetManager.createSimpleListView(true, [section, this._wiredNotificationsSection]);
    simpleListView.spacing = wiredStyle.sectionSpacing;
    let borderSection = presetManager.createBorderSection(
      "${wiredchests.notification_settings.enable_notifications}",
      simpleListView,
    );
    let modeOptions = [
      new ExpandableDropdownOption(0, "${wiredchests.notification_settings.notification_mode.when.0}"),
      new ExpandableDropdownOption(1, "${wiredchests.notification_settings.notification_mode.when.1}"),
    ];
    this._notificationMode = presetManager.createDropdown(
      new DropdownParam("${wiredchests.notification_settings.notification_mode.when}", modeOptions),
    );
    let notificationModeSection = presetManager.createSection(
      "${wiredchests.notification_settings.notification_mode.when}",
      this._notificationMode,
    );
    notificationModeSection.splitterVisible = false;
    let notificationModeBorderSection = presetManager.createBorderSection(
      "${wiredchests.notification_settings.notification_mode}",
      notificationModeSection,
    );
    let minHeight = 320;
    let maxHeight = Capabilities.screenResolutionY / 2.4;
    let listScrollParams = new ListScrollParams(false, minHeight, maxHeight, true);
    this.framePreset = presetManager.createFramePreset(
      [usageInfoSection, borderSection, notificationModeBorderSection, this.footerPreset],
      this.onCloseClicked,
      null,
      -1,
      false,
      false,
      listScrollParams,
    );
    this.framePreset.resizeToWidth(350);
  }
  static {
    __name(this, "ChestNotificationSettingsUI");
  }
  _genericNotifications;
  _wiredNotificationsSection;
  _wiredNotifications;
  _notificationMode;
  _updateSuccessEvent;
  _chestType = 0;
  _chestId = -1;
  onUpdateSuccess(chestPreferencesUpdateSuccessMessageEvent) {
    if (
      chestPreferencesUpdateSuccessMessageEvent.getParser().chestId === this._chestId &&
      chestPreferencesUpdateSuccessMessageEvent.getParser().isNotificationPreferences
    ) {
      this.hideFrame();
    }
  }
  set chestType(chestType) {
    this._chestType = chestType;
    let localization = this.localization.getLocalization(
      `wiredchests.${chestType === WiredChestType.TYPE_FURNI ? "furni" : "coin"}_chest`,
    );
    this.framePreset.title = this.localization.getLocalizationWithParams(
      "wiredchests.notification_settings.title",
      "",
      "chest_type",
      localization,
    );
  }
  onEdit(chestId, chestType, map) {
    this.chestType = chestType;
    this._chestId = chestId;
    this._genericNotifications.get(0).selected = map.getValue("notification_chest_full") === "1";
    this._genericNotifications.get(1).selected = map.getValue("notification_donation") === "1";
    this._wiredNotifications.get(0).selected = map.getValue("notification_someone_withdraws") === "1";
    this._wiredNotifications.get(1).selected = map.getValue("notification_chest_empty") === "1";
    this._wiredNotifications.get(2).selected = map.getValue("notification_wired_transaction") === "1";
    this._notificationMode.selectedId = Number(map.getValue(WiredChestWrapperView.NOTIFY_MODE) ?? 0);
    this._wiredNotificationsSection.disabled = map.getValue(WiredChestWrapperView.IS_WIRED_ENABLED) !== "1";
    this.showFrame();
  }
  onSaveClicked = __name(() => {
    this._chestController.send(
      new SetChestNotificationPreferencesMessageComposer(
        this._chestId,
        this._notificationMode.selectedId,
        this._genericNotifications.get(0).selected,
        this._genericNotifications.get(1).selected,
        this._wiredNotifications.get(0).selected,
        this._wiredNotifications.get(1).selected,
        this._wiredNotifications.get(2).selected,
      ),
    );
  }, "onSaveClicked");
  dispose() {
    if (!this.disposed) {
      this._chestController.removeMessageEvent(this._updateSuccessEvent);
      this._updateSuccessEvent = null;
      this._chestController = null;
      super.dispose();
    }
  }
};
