var BotChatterMarkovConfiguration = class BotChatterMarkovConfiguration extends BotSkillConfigurationViewBase {
  static {
    __name(this, "BotChatterMarkovConfiguration");
  }
  constructor(avatarInfoWidget) {
    super(avatarInfoWidget);
  }
  get windowAssetName() {
    return "chatter_configuration_xml";
  }
  get skillType() {
    return BotSkillsEnum.CHATTER_MARKOV;
  }
  dispose() {
    this.close();
    super.dispose();
  }
  open(botId, position = null) {
    super.open(botId, position);
    if (this._window != null) {
      this._window.procedure = this.procedure;
    }
  }
  parseConfiguration(configuration) {
    let parts = configuration.indexOf(";#;") === -1 ? configuration.split(";") : configuration.split(";#;");
    if (parts.length === 3 && this._window != null) {
      this.text = parts[0] ?? "";
      this.autoChat = String(parts[1]).toLowerCase() === "true" || parts[1] === "1";
      this.chatDelay = Number.parseInt(parts[2] ?? "0", 10) || 0;
      this.markovEnabled = false;
    } else {
      if (parts.length === 4 && this._window != null) {
        this.text = parts[0] ?? "";
        this.autoChat = String(parts[1]).toLowerCase() === "true" || parts[1] === "1";
        this.chatDelay = Number.parseInt(parts[2] ?? "0", 10) || 0;
        this.markovEnabled = String(parts[3]).toLowerCase() === "true" || parts[3] === "1";
      }
    }
  }
  deactivateInputs() {
    this._window?.findChildByName("chat_text")?.deactivate();
    this._window?.findChildByName("auto_chat_checkbox")?.deactivate();
    this._window?.findChildByName("markov_checkbox")?.deactivate();
    this._window?.findChildByName("chat_delay_text")?.deactivate();
  }
  set text(text) {
    let chatText = this._window?.findChildByName("chat_text");
    if (chatText != null) {
      chatText.text = text;
      chatText.activate();
    }
  }
  get text() {
    return this._window?.findChildByName("chat_text")?.text ?? "";
  }
  set autoChat(autoChat) {
    let autoChatCheckbox = this._window?.findChildByName("auto_chat_checkbox");
    if (autoChatCheckbox != null) {
      autoChatCheckbox.isSelected = autoChat;
      autoChatCheckbox.activate();
    }
  }
  get autoChat() {
    return this._window?.findChildByName("auto_chat_checkbox")?.isSelected ?? false;
  }
  set markovEnabled(markovEnabled) {
    let markovCheckbox = this._window?.findChildByName("markov_checkbox");
    if (markovCheckbox != null) {
      markovCheckbox.isSelected = markovEnabled;
      markovCheckbox.activate();
    }
  }
  get markovEnabled() {
    return this._window?.findChildByName("markov_checkbox")?.isSelected ?? false;
  }
  set chatDelay(chatDelay) {
    let chatDelayText = this._window?.findChildByName("chat_delay_text");
    if (chatDelayText != null) {
      chatDelayText.text = chatDelay.toString();
      chatDelayText.activate();
    }
  }
  get chatDelay() {
    return Number.parseInt(this._window?.findChildByName("chat_delay_text")?.text ?? "0", 10) || 0;
  }
  static sanitizeBotChatString(text) {
    return text.replace(/;#;/g, " ");
  }
  get botCommandString() {
    return `${BotChatterMarkovConfiguration.sanitizeBotChatString(this.text)};#;${this.autoChat};#;${this.chatDelay};#;${this.markovEnabled}`;
  }
  procedure = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowModel.name) {
        case "save_button":
          this._widget?.handler?.container?.connection?.send(
            new CommandBotComposer(this._botId, BotSkillsEnum.CHATTER_MARKOV, this.botCommandString),
          );
          this.close();
          break;
        case "cancel_button":
          this.close();
          break;
        case "help_link":
          HabboWebTools.navigateToURL(
            this._widget?.configuration?.getProperty("link.format.bots.help") ?? "",
            "habboMain",
          );
          break;
      }
  }, "procedure");
};
