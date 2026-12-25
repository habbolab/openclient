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
  _avatarSwitcher = null;
  constructor(toolbar) {
    this._toolbar = toolbar;
    let settingsXml = toolbar.assets.getAssetByName("settings_xml");
    this._window = toolbar.windowManager.buildFromXML(settingsXml?.content);
    if (this._window == null) throw new Error("Failed to construct settings extension from XML.");
    this._window.procedure = this.windowProcedure;
    let [localizationKey, defaultText] =
      RendererSettings.host == null
        ? ["widget.memenu.settings.audio", "Sound settings"]
        : ["memenu.settings.audio_and_graphics", "Audio & Graphics"];
    this.addButton("sound", toolbar.localization?.getLocalization(localizationKey, defaultText) ?? defaultText);
    this.addButton(
      "chat",
      toolbar.localization?.getLocalization("widget.memenu.settings.chat", "Chat settings") ?? "Chat settings",
    );
    this.addButton(
      "other",
      toolbar.localization?.getLocalization("widget.memenu.settings.other", "Other settings") ?? "Other settings",
    );
    this.addButton(
      "account_connections",
      toolbar.localization?.getLocalization("memenu.settings.accounts.title", "Connected accounts") ??
        "Connected accounts",
    );
    if (toolbar.getBoolean("user.custom.filter.enabled")) {
      this.addButton(
        "word_filter",
        toolbar.localization?.getLocalization("word_filter.settings.title", "Word filter") ?? "Word filter",
      );
    }
    toolbar.extensionView?.attachExtension(
      ToolbarDisplayExtensionIds.SETTINGS_EXTENSION_ID,
      this._window,
      ExtensionFixedSlotsEnum.SLOT_SETTINGS,
    );
    this._window.visible = false;
  }
  setAvatarSwitchingAvailable(isAvailable) {
    let selectAvatar = this._window?.findChildByName("select_avatar");
    if (isAvailable && selectAvatar == null) {
      let localization = this._toolbar?.localization?.getLocalization("login.select_avatar.title", "Select avatar");
      this.addButton("select_avatar", localization ?? "Select avatar");
    } else if (!isAvailable && selectAvatar != null && this._window != null) {
      this._avatarSwitcher?.close();
      this._buttons.pop();
      this._window.removeChild(selectAvatar);
      selectAvatar.dispose();
      this._window.height = this._buttons[this._buttons.length - 1].bottom + SettingsExtension.PADDING;
    }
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
      this._avatarSwitcher?.dispose();
      this._avatarSwitcher = null;
      this._buttons = [];
      this._window?.dispose();
      this._window = null;
      this._toolbar = null;
      this._disposed = true;
    }
  }
  addButton(name, caption) {
    if (this._toolbar == null || this._window == null) return;
    let settingCategoryXml = this._toolbar.assets.getAssetByName("setting_category_xml");
    let button = this._toolbar.windowManager.buildFromXML(settingCategoryXml?.content);
    if (button == null) throw new Error(`Failed to construct settings category "${name}".`);
    this._window.addChild(button);
    let buttonLabel = button.findChildByName("button_label");
    if (buttonLabel != null) {
      buttonLabel.caption = caption;
    }
    button.y =
      this._buttons.length > 0
        ? this._buttons[this._buttons.length - 1].bottom + SettingsExtension.SPACING
        : SettingsExtension.PADDING;
    button.x = SettingsExtension.PADDING;
    button.name = name;
    button.procedure = this.windowProcedure;
    this._buttons.push(button);
    this._window.height = this._buttons[this._buttons.length - 1].bottom + SettingsExtension.PADDING;
  }
  openSoundSettingsWindow() {
    if (this._toolbar == null) return;
    let soundSettingsView = new SoundSettingsView(this._toolbar);
    let desktop = this._toolbar.windowManager.getDesktop(1);
    desktop?.addChild(soundSettingsView.window);
    if (desktop != null) {
      soundSettingsView.window.x = desktop.width - soundSettingsView.window.width - 200;
    }
  }
  openChatSettingsWindow() {
    if (this._toolbar == null) return;
    let chatSettingsView = new ChatSettingsView(this._toolbar);
    let desktop = this._toolbar.windowManager.getDesktop(1);
    desktop?.addChild(chatSettingsView.window);
    if (desktop != null) {
      chatSettingsView.window.x = desktop.width - chatSettingsView.window.width - 200;
    }
  }
  openWordFilterWindow() {
    if (this._toolbar == null) return;
    let wordFilterSettingsView = new WordFilterSettingsView(this._toolbar);
    let desktop = this._toolbar.windowManager.getDesktop(1);
    desktop?.addChild(wordFilterSettingsView.window);
    if (desktop != null) {
      wordFilterSettingsView.window.x = desktop.width - wordFilterSettingsView.window.width - 200;
    }
  }
  openOtherSettingsWindow() {
    if (this._toolbar == null) return;
    let otherSettingsView = new OtherSettingsView(this._toolbar);
    let desktop = this._toolbar.windowManager.getDesktop(1);
    desktop?.addChild(otherSettingsView.window);
    if (desktop != null) {
      otherSettingsView.window.x = desktop.width - otherSettingsView.window.width - 200;
    }
  }
  openDiscordSettingsWindow() {
    this._toolbar?.context.createLinkEvent?.("discord/settings/open");
  }
  windowProcedure = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._toolbar == null))
      switch (targetWindow.name) {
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
        case "select_avatar":
          this._avatarSwitcher ??= new AvatarSwitcher(this._toolbar);
          this._avatarSwitcher.open();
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
