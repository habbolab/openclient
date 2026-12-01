var ChestNotificationSettingsUI = class extends AbstractUbuntuWiredUI {
  constructor(t, r) {
    super(t.roomEvents, r);
    this._chestController = t;
    this._updateSuccessEvent = new ChestPreferencesUpdateSuccessMessageEvent((w) => this.onUpdateSuccess(w));
    this._chestController.addMessageEvent(this._updateSuccessEvent);
    let a = r.wiredStyle;
    let s = r.createUsageInfoSection(
      "${wiredchests.notification_settings.notification_info.desc}",
      true,
      "${wiredchests.notification_settings.notification_info}",
    );
    let o = [
      new CheckboxOptionParam("${wiredchests.notification_settings.enable_notifications.generic.0}", 0),
      new CheckboxOptionParam("${wiredchests.notification_settings.enable_notifications.generic.1}", 1),
    ];
    let d = [
      new CheckboxOptionParam("${wiredchests.notification_settings.enable_notifications.wired.0}", 0),
      new CheckboxOptionParam("${wiredchests.notification_settings.enable_notifications.wired.1}", 1),
      new CheckboxOptionParam("${wiredchests.notification_settings.enable_notifications.wired.2}", 2),
    ];
    this._genericNotifications = r.createCheckboxGroup(o);
    this._wiredNotifications = r.createCheckboxGroup(d);
    let c = r.createSection(
      "${wiredchests.notification_settings.enable_notifications.generic}",
      this._genericNotifications,
    );
    c.splitterVisible = false;
    this._wiredNotificationsSection = r.createSection(
      "${wiredchests.notification_settings.enable_notifications.wired}",
      this._wiredNotifications,
    );
    let f = r.createSimpleListView(true, [c, this._wiredNotificationsSection]);
    f.spacing = a.sectionSpacing;
    let l = r.createBorderSection("${wiredchests.notification_settings.enable_notifications}", f);
    let b = [
      new ExpandableDropdownOption(0, "${wiredchests.notification_settings.notification_mode.when.0}"),
      new ExpandableDropdownOption(1, "${wiredchests.notification_settings.notification_mode.when.1}"),
    ];
    this._notificationMode = r.createDropdown(
      new DropdownParam("${wiredchests.notification_settings.notification_mode.when}", b),
    );
    let _ = r.createSection("${wiredchests.notification_settings.notification_mode.when}", this._notificationMode);
    _.splitterVisible = false;
    let u = r.createBorderSection("${wiredchests.notification_settings.notification_mode}", _);
    let p = 320;
    let m = Capabilities.screenResolutionY / 2.4;
    let v = new ListScrollParams(false, p, m, true);
    this.framePreset = r.createFramePreset(
      [s, l, u, this.footerPreset],
      this.onCloseClicked,
      null,
      -1,
      false,
      false,
      v,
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
  onUpdateSuccess(t) {
    if (t.getParser().chestId === this._chestId && t.getParser().isNotificationPreferences) {
      this.hideFrame();
    }
  }
  set chestType(t) {
    this._chestType = t;
    let r = this.localization.getLocalization(
      `wiredchests.${t === WiredChestType.TYPE_FURNI ? "furni" : "coin"}_chest`,
    );
    this.framePreset.title = this.localization.getLocalizationWithParams(
      "wiredchests.notification_settings.title",
      "",
      "chest_type",
      r,
    );
  }
  onEdit(t, r, a) {
    this.chestType = r;
    this._chestId = t;
    this._genericNotifications.get(0).selected = a.getValue("notification_chest_full") === "1";
    this._genericNotifications.get(1).selected = a.getValue("notification_donation") === "1";
    this._wiredNotifications.get(0).selected = a.getValue("notification_someone_withdraws") === "1";
    this._wiredNotifications.get(1).selected = a.getValue("notification_chest_empty") === "1";
    this._wiredNotifications.get(2).selected = a.getValue("notification_wired_transaction") === "1";
    this._notificationMode.selectedId = Number(a.getValue(WiredChestWrapperView.NOTIFY_MODE) ?? 0);
    this._wiredNotificationsSection.disabled = a.getValue(WiredChestWrapperView.IS_WIRED_ENABLED) !== "1";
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
