var RaidProtectionSettingsView = class RaidProtectionSettingsView {
  constructor(controller, navigator) {
    this._controller = controller;
    this._navigator = navigator;
  }
  static {
    __name(this, "RaidProtectionSettingsView");
  }
  static SENSITIVITY_VALUES = [0, 1, 2];
  static ACTION_VALUES = [0, 1];
  static BAN_DURATION_VALUES = [300, 900, 1800, 3600, 10800, 21600, 43200, 86400, 259200, 604800];
  static GUARD_DURATION_VALUES = [300, 900, 1800, 3600, 10800];
  _window = null;
  _data = null;
  _updatingControls = false;
  _saveOutstanding = false;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get visible() {
    return this._window !== null && this._window.visible;
  }
  isShowingRoom(roomId) {
    return this.visible && this._data !== null && this._data.roomId === roomId;
  }
  update(data) {
    this.ensureWindow();
    this._data = data;
    this._updatingControls = true;
    this.setChecked(this.enabledCheckbox, data.enabled);
    this.setChecked(this.guardEnabledCheckbox, data.guardEnabled);
    this.detectionDropdown.selection = RaidProtectionSettingsView.SENSITIVITY_VALUES.indexOf(data.detectionSensitivity);
    this.actionDropdown.selection = RaidProtectionSettingsView.ACTION_VALUES.indexOf(data.actionType);
    this.banDurationDropdown.selection = RaidProtectionSettingsView.BAN_DURATION_VALUES.indexOf(
      data.banDurationSeconds,
    );
    this.guardDurationDropdown.selection = RaidProtectionSettingsView.GUARD_DURATION_VALUES.indexOf(
      data.guardDurationSeconds,
    );
    this.guardSensitivityDropdown.selection = RaidProtectionSettingsView.SENSITIVITY_VALUES.indexOf(
      data.guardSensitivity,
    );
    this.incidentInactiveText.text =
      data.lastRaidAtEpochSeconds > 0
        ? this._navigator.localization.getLocalizationWithParams(
            "raid.protection.settings.status.inactive.last",
            "",
            "timestamp",
            new Date(Number(data.lastRaidAtEpochSeconds) * 1e3).toLocaleString(),
          )
        : "${raid.protection.settings.status.inactive}";
    this.incidentActiveText.visible = data.incidentActive;
    this.incidentInactiveText.visible = !data.incidentActive;
    this._updatingControls = false;
    this.refreshState();
  }
  show() {
    this._window.visible = true;
    this._window.activate();
  }
  hide() {
    if (this._window) {
      this._window.visible = false;
    }
  }
  setSaveOutstanding(saveOutstanding) {
    this._saveOutstanding = saveOutstanding;
    if (this.visible) {
      this.refreshState();
    }
  }
  ensureWindow() {
    if (!this._window) {
      this._window = this._navigator.getXmlWindow("raid_protection_settings");
      this._window.center();
      this.detectionDropdown.populate([
        "${raid.protection.settings.sensitivity.low}",
        "${raid.protection.settings.sensitivity.medium}",
        "${raid.protection.settings.sensitivity.high}",
      ]);
      this.actionDropdown.populate([
        "${raid.protection.settings.action.kick}",
        "${raid.protection.settings.action.temporary_ban}",
      ]);
      this.banDurationDropdown.populate(this.durationLabels(RaidProtectionSettingsView.BAN_DURATION_VALUES));
      this.guardDurationDropdown.populate(this.durationLabels(RaidProtectionSettingsView.GUARD_DURATION_VALUES));
      this.guardSensitivityDropdown.populate([
        "${raid.protection.settings.sensitivity.low}",
        "${raid.protection.settings.sensitivity.medium}",
        "${raid.protection.settings.sensitivity.high}",
      ]);
      for (let control of this.controls) {
        control.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onControlChanged);
        control.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onControlChanged);
      }
      this.saveButton.addEventListener(WindowMouseEvent.CLICK, this.onSave);
      this.cancelButton.addEventListener(WindowMouseEvent.CLICK, this.onCancelClicked);
      this._window.findChildByTag("close").addEventListener(WindowMouseEvent.CLICK, this.onCancelClicked);
    }
  }
  durationLabels(durations) {
    let labels = [];
    for (let duration of durations) labels.push("${raid.protection.settings.duration." + duration + "}");
    return labels;
  }
  onControlChanged = __name(() => {
    if (!this._updatingControls) {
      this.refreshState();
    }
  }, "onControlChanged");
  onSave = __name(() => {
    if (this._data === null) return;
    let draft = this.collectDraft();
    if (draft !== null) {
      this._controller.requestSave(draft);
    }
  }, "onSave");
  onCancelClicked = __name(() => {
    this._controller.close();
  }, "onCancelClicked");
  collectDraft() {
    return this.detectionDropdown.selection < 0 ||
      this.detectionDropdown.selection >= RaidProtectionSettingsView.SENSITIVITY_VALUES.length ||
      this.actionDropdown.selection < 0 ||
      this.actionDropdown.selection >= RaidProtectionSettingsView.ACTION_VALUES.length ||
      this.banDurationDropdown.selection < 0 ||
      this.banDurationDropdown.selection >= RaidProtectionSettingsView.BAN_DURATION_VALUES.length ||
      this.guardDurationDropdown.selection < 0 ||
      this.guardDurationDropdown.selection >= RaidProtectionSettingsView.GUARD_DURATION_VALUES.length ||
      this.guardSensitivityDropdown.selection < 0 ||
      this.guardSensitivityDropdown.selection >= RaidProtectionSettingsView.SENSITIVITY_VALUES.length
      ? null
      : new RaidProtectionSettingsData(
          this._data.roomId,
          this.enabledCheckbox.isSelected,
          RaidProtectionSettingsView.SENSITIVITY_VALUES[this.detectionDropdown.selection],
          RaidProtectionSettingsView.ACTION_VALUES[this.actionDropdown.selection],
          RaidProtectionSettingsView.BAN_DURATION_VALUES[this.banDurationDropdown.selection],
          this.guardEnabledCheckbox.isSelected,
          RaidProtectionSettingsView.GUARD_DURATION_VALUES[this.guardDurationDropdown.selection],
          RaidProtectionSettingsView.SENSITIVITY_VALUES[this.guardSensitivityDropdown.selection],
          this._data.incidentActive,
          this._data.lastRaidAtEpochSeconds,
        );
  }
  refreshState() {
    if (this._window === null) return;
    let isSelected = this.enabledCheckbox.isSelected;
    let isKick =
      this.actionDropdown.selection ===
      RaidProtectionSettingsView.ACTION_VALUES.indexOf(RaidProtectionSettingsData.ACTION_KICK);
    WindowUtils.disableSection(this.protectionControls, !isSelected);
    WindowUtils.disableSection(this.banDurationSection, !isSelected || isKick);
    WindowUtils.disableSection(this.guardControls, !isSelected || !this.guardEnabledCheckbox.isSelected);
    WindowUtils.disableSection(this.saveButton, this._saveOutstanding);
  }
  setChecked(unknownICoreWindowComponents2, checked) {
    if (checked) {
      unknownICoreWindowComponents2.select();
    } else {
      unknownICoreWindowComponents2.unselect();
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._window) {
        for (let control of this.controls) {
          control.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onControlChanged);
          control.removeEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onControlChanged);
        }
        this.saveButton.removeEventListener(WindowMouseEvent.CLICK, this.onSave);
        this.cancelButton.removeEventListener(WindowMouseEvent.CLICK, this.onCancelClicked);
        this._window.findChildByTag("close").removeEventListener(WindowMouseEvent.CLICK, this.onCancelClicked);
        this._window.dispose();
        this._window = null;
      }
      this._controller = null;
      this._navigator = null;
      this._data = null;
    }
  }
  get controls() {
    return [
      this.enabledCheckbox,
      this.guardEnabledCheckbox,
      this.detectionDropdown,
      this.actionDropdown,
      this.banDurationDropdown,
      this.guardDurationDropdown,
      this.guardSensitivityDropdown,
    ];
  }
  get enabledCheckbox() {
    return this._window.findChildByName("enabled_checkbox");
  }
  get protectionControls() {
    return this._window.findChildByName("protection_controls");
  }
  get detectionDropdown() {
    return this._window.findChildByName("detection_sensitivity_dropdown");
  }
  get actionDropdown() {
    return this._window.findChildByName("action_type_dropdown");
  }
  get banDurationSection() {
    return this._window.findChildByName("ban_duration_section");
  }
  get banDurationDropdown() {
    return this._window.findChildByName("ban_duration_dropdown");
  }
  get guardEnabledCheckbox() {
    return this._window.findChildByName("guard_enabled_checkbox");
  }
  get guardControls() {
    return this._window.findChildByName("guard_controls");
  }
  get guardDurationDropdown() {
    return this._window.findChildByName("guard_duration_dropdown");
  }
  get guardSensitivityDropdown() {
    return this._window.findChildByName("guard_sensitivity_dropdown");
  }
  get incidentActiveText() {
    return this._window.findChildByName("incident_active_text");
  }
  get incidentInactiveText() {
    return this._window.findChildByName("incident_inactive_text");
  }
  get saveButton() {
    return this._window.findChildByName("save_button");
  }
  get cancelButton() {
    return this._window.findChildByName("cancel_button");
  }
};
