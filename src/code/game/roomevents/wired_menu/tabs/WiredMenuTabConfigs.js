var WiredMenuTabConfigs = class WiredMenuTabConfigs {
  static {
    __name(this, "WiredMenuTabConfigs");
  }
  static TAB_MONITOR_ID = "monitor";
  static TAB_OVERVIEW_ID = "variable_overview";
  static TAB_INSPECTION_ID = "inspection";
  static TAB_CHESTS_ID = "chests";
  static TAB_SETTINGS_ID = "settings";
  static TAB_INFO_ID = "info";
  _menuTabs;
  constructor(wiredMenuController) {
    this._menuTabs = [
      new WiredMenuTabConfig(WiredMenuTabConfigs.TAB_MONITOR_ID, WiredMenuMonitorTab),
      new WiredMenuTabConfig(WiredMenuTabConfigs.TAB_OVERVIEW_ID, WiredMenuOverviewTab),
      new WiredMenuTabConfig(WiredMenuTabConfigs.TAB_INSPECTION_ID, WiredMenuInspectionTab),
      new WiredMenuTabConfig(WiredMenuTabConfigs.TAB_CHESTS_ID, WiredMenuChestsTab),
      new WiredMenuTabConfig(WiredMenuTabConfigs.TAB_SETTINGS_ID, WiredMenuSettingsTab),
      new WiredMenuTabConfig(WiredMenuTabConfigs.TAB_INFO_ID, WiredMenuInfoTab, true, true, false),
    ];
  }
  get menuTabs() {
    return this._menuTabs;
  }
};
