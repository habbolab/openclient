var SettingsExtension = class SettingsExtension {
  static {
    __name(this, "SettingsExtension");
  }
  static SPACING = 3;
  static PADDING = 7;
  _toolbar;
  _window;
  _buttons = [];
  _disposed = false;
  _connectedAccountsView = null;
  constructor(e) {
    this._toolbar = e;
    let t = e.assets.getAssetByName("settings_xml");
    this._window = e.windowManager.buildFromXML(t?.content);
    if (this._window == null) throw new Error("Failed to construct settings extension from XML.");
    this._window.procedure = this.windowProcedure;
    let [r, a] =
      RendererSettings.host == null
        ? ["widget.memenu.settings.audio", "Sound settings"]
        : ["memenu.settings.audio_and_graphics", "Audio & Graphics"];
    this.addButton("sound", e.localization?.getLocalization(r, a) ?? a);
    this.addButton(
      "chat",
      e.localization?.getLocalization("widget.memenu.settings.chat", "Chat settings") ?? "Chat settings",
    );
    this.addButton(
      "other",
      e.localization?.getLocalization("widget.memenu.settings.other", "Other settings") ?? "Other settings",
    );
    this.addButton(
      "account_connections",
      e.localization?.getLocalization("memenu.settings.accounts.title", "Connected accounts") ?? "Connected accounts",
    );
    if (e.getBoolean("user.custom.filter.enabled")) {
      this.addButton(
        "word_filter",
        e.localization?.getLocalization("word_filter.settings.title", "Word filter") ?? "Word filter",
      );
    }
    e.extensionView?.attachExtension(
      ToolbarDisplayExtensionIds.SETTINGS_EXTENSION_ID,
      this._window,
      ExtensionFixedSlotsEnum.SLOT_SETTINGS,
    );
    this._window.visible = false;
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    if (this._window == null) throw new Error("Settings extension window is not available.");
    return this._window;
  }
  dispose() {
    if (!this._disposed) {
      this._connectedAccountsView?.dispose();
      this._connectedAccountsView = null;
      this._buttons = [];
      this._window?.dispose();
      this._window = null;
      this._toolbar = null;
      this._disposed = true;
    }
  }
  addButton(e, t) {
    if (this._toolbar == null || this._window == null) return;
    let r = this._toolbar.assets.getAssetByName("setting_category_xml");
    let a = this._toolbar.windowManager.buildFromXML(r?.content);
    if (a == null) throw new Error(`Failed to construct settings category "${e}".`);
    this._window.addChild(a);
    let s = a.findChildByName("button_label");
    if (s != null) {
      s.caption = t;
    }
    a.y =
      this._buttons.length > 0
        ? this._buttons[this._buttons.length - 1].bottom + SettingsExtension.SPACING
        : SettingsExtension.PADDING;
    a.x = SettingsExtension.PADDING;
    a.name = e;
    a.procedure = this.windowProcedure;
    this._buttons.push(a);
    this._window.height = this._buttons[this._buttons.length - 1].bottom + SettingsExtension.PADDING;
  }
  openSoundSettingsWindow() {
    if (this._toolbar == null) return;
    let e = new SoundSettingsView(this._toolbar);
    let t = this._toolbar.windowManager.getDesktop(1);
    t?.addChild(e.window);
    if (t != null) {
      e.window.x = t.width - e.window.width - 200;
    }
  }
  openChatSettingsWindow() {
    if (this._toolbar == null) return;
    let e = new ChatSettingsView(this._toolbar);
    let t = this._toolbar.windowManager.getDesktop(1);
    t?.addChild(e.window);
    if (t != null) {
      e.window.x = t.width - e.window.width - 200;
    }
  }
  openWordFilterWindow() {
    if (this._toolbar == null) return;
    let e = new WordFilterSettingsView(this._toolbar);
    let t = this._toolbar.windowManager.getDesktop(1);
    t?.addChild(e.window);
    if (t != null) {
      e.window.x = t.width - e.window.width - 200;
    }
  }
  openOtherSettingsWindow() {
    if (this._toolbar == null) return;
    let e = new OtherSettingsView(this._toolbar);
    let t = this._toolbar.windowManager.getDesktop(1);
    t?.addChild(e.window);
    if (t != null) {
      e.window.x = t.width - e.window.width - 200;
    }
  }
  openDiscordSettingsWindow() {
    this._toolbar?.context.createLinkEvent?.("discord/settings/open");
  }
  windowProcedure = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._toolbar == null))
      switch (t.name) {
        case "sound":
          this.openSoundSettingsWindow();
          this._toolbar.toggleSettingVisibility();
          break;
        case "chat":
          this.openChatSettingsWindow();
          this._toolbar.toggleSettingVisibility();
          break;
        case "other":
          this.openOtherSettingsWindow();
          this._toolbar.toggleSettingVisibility();
          break;
        case "account_connections":
          this._connectedAccountsView ??= new ConnectedAccountsSettingsView(this._toolbar);
          this._connectedAccountsView.open();
          this._toolbar.toggleSettingVisibility();
          break;
        case "word_filter":
          this.openWordFilterWindow();
          this._toolbar.toggleSettingVisibility();
          break;
        case "discord":
          this.openDiscordSettingsWindow();
          this._toolbar.toggleSettingVisibility();
          break;
      }
  }, "windowProcedure");
};
