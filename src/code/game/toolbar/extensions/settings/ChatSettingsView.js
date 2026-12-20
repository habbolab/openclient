var ChatSettingsView = class {
  static {
    __name(this, "ChatSettingsView");
  }
  _window = null;
  _toolbar;
  _chatModeDropMenu = null;
  _chatBubbleWidthDropMenu = null;
  _chatScrollSpeedDropMenu = null;
  _populatingControls = false;
  constructor(toolbar) {
    this._toolbar = toolbar;
    this.createWindow();
  }
  get window() {
    if (this._window == null) throw new Error("Chat settings window is not available.");
    return this._window;
  }
  dispose() {
    if (this._window != null) {
      this.saveSettings();
      this._chatModeDropMenu?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onDropMenuSelectionChanged);
      this._chatBubbleWidthDropMenu?.removeEventListener(
        WindowEvent.WINDOW_EVENT_SELECTED,
        this.onDropMenuSelectionChanged,
      );
      this._chatScrollSpeedDropMenu?.removeEventListener(
        WindowEvent.WINDOW_EVENT_SELECTED,
        this.onDropMenuSelectionChanged,
      );
      this._window.dispose();
      this._window = null;
      this._chatModeDropMenu = null;
      this._chatBubbleWidthDropMenu = null;
      this._chatScrollSpeedDropMenu = null;
      this._toolbar = null;
    }
  }
  createWindow() {
    if (this._toolbar == null) return;
    let toolbarChatSettingsXml = this._toolbar.assets.getAssetByName("toolbar_chat_settings_xml");
    this._window = this._toolbar.windowManager.buildFromXML(toolbarChatSettingsXml?.content);
    if (this._window == null) throw new Error("Failed to construct chat settings window from XML.");
    this._window.procedure = this.onWindowEvent;
    this._chatModeDropMenu = this._window.findChildByName("chat_mode");
    this._chatBubbleWidthDropMenu = this._window.findChildByName("chat_bubble_width");
    this._chatScrollSpeedDropMenu = this._window.findChildByName("chat_scroll_speed");
    this._chatModeDropMenu?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onDropMenuSelectionChanged);
    this._chatBubbleWidthDropMenu?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onDropMenuSelectionChanged);
    this._chatScrollSpeedDropMenu?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onDropMenuSelectionChanged);
    this._populatingControls = true;
    this.populateTexts();
    this.populateDropMenus();
    this.updateSelections();
    this._populatingControls = false;
  }
  populateTexts() {
    this.getTextWindow("settings_title").caption = this.localize("toolbar.chat.settings.title", "Chat settings");
    this.getTextWindow("chat_settings_info").caption = this.localize(
      "toolbar.chat.settings.info",
      "Choose how chat appears for you.",
    );
    this.getTextWindow("chat_mode_label").caption = this.localize("toolbar.chat.settings.mode", "Chat mode");
    this.getTextWindow("chat_bubble_width_label").caption = this.localize(
      "toolbar.chat.settings.bubble_width",
      "Bubble width",
    );
    this.getTextWindow("chat_scroll_speed_label").caption = this.localize(
      "toolbar.chat.settings.scroll_speed",
      "Scroll speed",
    );
  }
  populateDropMenus() {
    this._chatModeDropMenu?.populate([
      this.localize("navigator.roomsettings.chat.mode.free.flow", "Free flow"),
      this.localize("navigator.roomsettings.chat.mode.line.by.line", "Line by line"),
    ]);
    this._chatBubbleWidthDropMenu?.populate([
      this.localize("navigator.roomsettings.chat.bubbles.width.wide", "Wide"),
      this.localize("navigator.roomsettings.chat.bubbles.width.normal", "Normal"),
      this.localize("navigator.roomsettings.chat.bubbles.width.thin", "Thin"),
    ]);
    this._chatScrollSpeedDropMenu?.populate([
      this.localize("navigator.roomsettings.chat.speed.fast", "Fast"),
      this.localize("navigator.roomsettings.chat.speed.normal", "Normal"),
      this.localize("navigator.roomsettings.chat.speed.slow", "Slow"),
    ]);
  }
  updateSelections() {
    let freeFlowChat = this._toolbar?.freeFlowChat ?? null;
    if (freeFlowChat != null) {
      if (this._chatModeDropMenu != null) {
        this._chatModeDropMenu.selection = freeFlowChat.chatMode;
      }
      if (this._chatBubbleWidthDropMenu != null) {
        this._chatBubbleWidthDropMenu.selection = freeFlowChat.chatBubbleWidth;
      }
      if (this._chatScrollSpeedDropMenu != null) {
        this._chatScrollSpeedDropMenu.selection = freeFlowChat.chatScrollSpeed;
      }
    }
  }
  saveSettings() {
    let freeFlowChat = this._toolbar?.freeFlowChat ?? null;
    if (!(
      freeFlowChat == null ||
      this._chatModeDropMenu == null ||
      this._chatBubbleWidthDropMenu == null ||
      this._chatScrollSpeedDropMenu == null
    )) {
      freeFlowChat.updateChatPreferences(
        this.clampSelection(this._chatModeDropMenu.selection, RoomChatSettings.CHAT_MODE_FREE_FLOW),
        this.clampSelection(this._chatBubbleWidthDropMenu.selection, RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL),
        this.clampSelection(this._chatScrollSpeedDropMenu.selection, RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL),
      );
    }
  }
  clampSelection(selection, defaultSelection) {
    return selection >= 0 ? selection : defaultSelection;
  }
  onDropMenuSelectionChanged = __name((event) => {
    if (!this._populatingControls) {
      this.saveSettings();
    }
  }, "onDropMenuSelectionChanged");
  onWindowEvent = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK && target.name === "back_btn") {
      this.dispose();
    }
  }, "onWindowEvent");
  getTextWindow(name) {
    let childByName = this._window?.findChildByName(name);
    if (childByName == null) throw new Error(`Missing chat settings text window: ${name}`);
    return childByName;
  }
  localize(key, defaultValue) {
    return this._toolbar?.localization?.getLocalization(key, defaultValue) ?? defaultValue;
  }
};
