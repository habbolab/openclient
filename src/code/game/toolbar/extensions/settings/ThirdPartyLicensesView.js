var ThirdPartyLicensesView = class {
  constructor(toolbar) {
    this._toolbar = toolbar;
    let toolbar2 = this._toolbar;
    let thirdPartyLicensesXml = toolbar2.assets.getAssetByName("third_party_licenses_xml");
    this._window = toolbar2.windowManager.buildFromXML(thirdPartyLicensesXml?.content, 2);
    if (this._window == null) throw new Error("Failed to construct third-party licenses window.");
    this._window.caption = this.localize("memenu.settings.other.licenses", "Third-party licenses");
    this._window.findChildByName("licenses_label").caption = this.localize(
      "memenu.settings.licenses.select",
      "Select a library",
    );
    this._window.findChildByName("license_text").caption = this.localize(
      "memenu.settings.licenses.loading",
      "Loading licenses...",
    );
    this._window.center();
    this._window.procedure = this.onWindowEvent;
    this._window
      .findChildByName("licenses_menu")
      ?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectionChanged);
    this.load();
  }
  static {
    __name(this, "ThirdPartyLicensesView");
  }
  _window;
  _licenses = [];
  dispose() {
    this._window
      ?.findChildByName("licenses_menu")
      ?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectionChanged);
    this._window?.dispose();
    this._window = null;
  }
  async load() {
    try {
      let response = await fetch(new URL("./third-party-licenses.json", import.meta.url));
      if (!response.ok) throw new Error("License request failed.");
      let licenses = parseThirdPartyLicenses(await response.json());
      if (this._window == null) return;
      this._licenses = licenses;
      let licensesMenu = this._window.findChildByName("licenses_menu");
      licensesMenu?.populate(licenses.map(([name, version, license]) => `${name} ${version} - ${license}`));
      if (licensesMenu != null && licenses.length > 0) {
        licensesMenu.selection = 0;
      }
      this.showSelectedLicense();
    } catch {
      this.setLicenseText(
        this.localize(
          "memenu.settings.licenses.load.failed",
          "Could not load licenses. Close this window and try again.",
        ),
      );
    }
  }
  showSelectedLicense() {
    let licensesMenu = this._window?.findChildByName("licenses_menu");
    this.setLicenseText(
      this._licenses[licensesMenu?.selection ?? -1]?.[3] ??
        this.localize("memenu.settings.licenses.empty", "No licenses available."),
    );
  }
  setLicenseText(text) {
    let licenseText = this._window?.findChildByName("license_text");
    let licenseScroll = this._window?.findChildByName("license_scroll");
    if (!(licenseText == null || licenseScroll == null)) {
      licenseText.text = text;
      licenseText.height = licenseText.textHeight + 10;
      licenseScroll.arrangeListItems();
      licenseScroll.scrollV = 0;
    }
  }
  onSelectionChanged = __name(() => {
    this.showSelectedLicense();
  }, "onSelectionChanged");
  localize(key, fallback) {
    return this._toolbar.localization?.getLocalization(key, fallback) ?? fallback;
  }
  onWindowEvent = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK && target.name === "header_button_close") {
      this.dispose();
    }
  }, "onWindowEvent");
};
