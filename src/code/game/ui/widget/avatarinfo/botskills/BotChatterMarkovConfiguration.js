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
  open(e, t = null) {
    super.open(e, t);
    if (this._window != null) {
      this._window.procedure = this.procedure;
    }
  }
  parseConfiguration(e) {
    let t = e.indexOf(";#;") === -1 ? e.split(";") : e.split(";#;");
    if (t.length === 3 && this._window != null) {
      this.text = t[0] ?? "";
      this.autoChat = String(t[1]).toLowerCase() === "true" || t[1] === "1";
      this.chatDelay = Number.parseInt(t[2] ?? "0", 10) || 0;
      this.markovEnabled = false;
    } else {
      if (t.length === 4 && this._window != null) {
        this.text = t[0] ?? "";
        this.autoChat = String(t[1]).toLowerCase() === "true" || t[1] === "1";
        this.chatDelay = Number.parseInt(t[2] ?? "0", 10) || 0;
        this.markovEnabled = String(t[3]).toLowerCase() === "true" || t[3] === "1";
      }
    }
  }
  deactivateInputs() {
    this._window?.findChildByName("chat_text")?.deactivate();
    this._window?.findChildByName("auto_chat_checkbox")?.deactivate();
    this._window?.findChildByName("markov_checkbox")?.deactivate();
    this._window?.findChildByName("chat_delay_text")?.deactivate();
  }
  set text(e) {
    let childByName = this._window?.findChildByName("chat_text");
    if (childByName != null) {
      childByName.text = e;
      childByName.activate();
    }
  }
  get text() {
    return this._window?.findChildByName("chat_text")?.text ?? "";
  }
  set autoChat(e) {
    let childByName = this._window?.findChildByName("auto_chat_checkbox");
    if (childByName != null) {
      childByName.isSelected = e;
      childByName.activate();
    }
  }
  get autoChat() {
    return this._window?.findChildByName("auto_chat_checkbox")?.isSelected ?? false;
  }
  set markovEnabled(e) {
    let childByName = this._window?.findChildByName("markov_checkbox");
    if (childByName != null) {
      childByName.isSelected = e;
      childByName.activate();
    }
  }
  get markovEnabled() {
    return this._window?.findChildByName("markov_checkbox")?.isSelected ?? false;
  }
  set chatDelay(e) {
    let childByName = this._window?.findChildByName("chat_delay_text");
    if (childByName != null) {
      childByName.text = e.toString();
      childByName.activate();
    }
  }
  get chatDelay() {
    return Number.parseInt(this._window?.findChildByName("chat_delay_text")?.text ?? "0", 10) || 0;
  }
  static sanitizeBotChatString(e) {
    return e.replace(/;#;/g, " ");
  }
  get botCommandString() {
    return `${BotChatterMarkovConfiguration.sanitizeBotChatString(this.text)};#;${this.autoChat};#;${this.chatDelay};#;${this.markovEnabled}`;
  }
  procedure = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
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
