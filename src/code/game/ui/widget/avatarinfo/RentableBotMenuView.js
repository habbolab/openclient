var RentableBotMenuView = class extends AvatarContextInfoButtonView {
  static {
    __name(this, "RentableBotMenuView");
  }
  _data = null;
  constructor(e) {
    super(e);
    this._fadeAfterDelay = false;
  }
  dispose() {
    if (this._window != null) {
      this._window.removeEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
      this._window.removeEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
    }
    this._data = null;
    super.dispose();
  }
  static setup(e, t, r, a, s, o = false) {
    e._data = o instanceof RentableBotInfoData ? o : null;
    AvatarContextInfoButtonView.setup(e, t, r, a, s, false);
  }
  updateButtons() {
    if (this._window == null || this._data == null) return;
    let e = this._window.findChildByName("buttons");
    if (e == null) return;
    let t = this._buttons?.getListItemByName("link_template");
    let r = this._buttons?.getListItemByName("nux_proceed_1");
    e.procedure = this.buttonEventProcBound;
    e.autoArrangeItems = false;
    for (let s = 0; s < e.numListItems; s++) {
      let o = e.getListItemAt(s);
      if (o != null) {
        o.visible = false;
      }
    }
    let a = this._data.amIOwner || this._data.amIAnyRoomController;
    this.showButton(
      "pick",
      (this._data.botSkills.length === 0 || this._data.botSkills.indexOf(BotSkillsEnum.NO_PICK_UP) === -1) && a,
    );
    if (this._data.botSkills.length > 0) {
      this.showButton("donate_to_all", this._data.botSkills.indexOf(BotSkillsEnum.DONATE_FURNITURE_TO_ALL) !== -1);
      this.showButton("donate_to_user", this._data.botSkills.indexOf(BotSkillsEnum.DONATE_FURNITURE_TO_USER) !== -1);
      if (this._data.amIOwner) {
        this.showButton("change_bot_name", this._data.botSkills.indexOf(BotSkillsEnum.CHANGE_NAME) !== -1);
        this.showButton("dress_up", this._data.botSkills.indexOf(BotSkillsEnum.FIGURE_STRING) !== -1);
        this.showButton("random_walk", this._data.botSkills.indexOf(BotSkillsEnum.RANDOM_WALK) !== -1);
        this.showButton("setup_chat", this._data.botSkills.indexOf(BotSkillsEnum.CHATTER_MARKOV) !== -1);
        this.showButton("dance", this._data.botSkills.indexOf(BotSkillsEnum.DANCE) !== -1);
      }
      this.showButton("nux_take_tour", this._data.botSkills.indexOf(BotSkillsEnum.NUX_TAKE_TOUR) !== -1);
    }
    this.showButton(
      "wired_inspect",
      this.widget?.handler?.container?.userDefinedRoomEvents?.showInspectButton() ?? false,
    );
    for (let s of this._data.botSkillsWithCommands) this.addSkillWithCommandsButtons(e, t, r, s);
    e.autoArrangeItems = true;
    e.visible = true;
  }
  updateWindow() {
    let e = this.widget;
    if (!(e == null || e.assets == null || e.windowManager == null)) {
      if (this.isMinimized) {
        this.activeView = this.getMinimizedView();
        return;
      }
      this._ree875ca32449ff();
      this.activeView = this._window;
    }
  }
  _rc7622869ff6dc1() {
    if (this.isMinimized) {
      this._ree875ca32449ff();
    }
    for (let e = 0; e < (this._buttons?.numListItems ?? 0); e++)
      if (this._buttons?.getListItemAt(e)?.visible) return true;
    return false;
  }
  _ree875ca32449ff() {
    let e = this.widget;
    if (!(!e?.assets || !e.windowManager)) {
      if (this._window == null) {
        let t = e.assets.getAssetByName("avatar_menu_widget")?.content ?? null;
        this._window = t != null ? e.windowManager.buildFromXML(t, 0) : null;
        if (this._window == null) return;
        this._window.addEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
        this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
        this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.CLICK, this.onMinimize);
        this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OVER, this.onMinimizeHover);
        this._window.findChildByName("minimize")?.addEventListener(WindowMouseEvent.OUT, this.onMinimizeHover);
      }
      this._buttons = this._window.findChildByName("buttons");
      if (this._buttons != null) {
        this._buttons.procedure = this.buttonEventProcBound;
      }
      this._window.findChildByName("name").caption = this._userName;
      this._window.visible = false;
      this.updateButtons();
    }
  }
  buttonEventProc(e, t) {
    if (this.disposed || this._window?.disposed !== false || this._data == null) return;
    let r = false;
    if (e.type === WindowMouseEvent.CLICK) {
      if (t.name === "button") {
        let a = t.parent?.name ?? "";
        switch (((r = true), a)) {
          case "pick":
            this.widget?.handler?.container?.connection?.send(new RemoveBotFromFlatMessageComposer(this._data.id));
            break;
          case "setup_chat":
            this.openBotSkillConfigurationView(this._data.id, BotSkillsEnum.CHATTER_MARKOV);
            break;
          case "random_walk":
            this.sendBotCommand(BotSkillsEnum.RANDOM_WALK);
            break;
          case "dress_up":
            this.sendBotCommand(BotSkillsEnum.FIGURE_STRING);
            break;
          case "dance":
            this.sendBotCommand(BotSkillsEnum.DANCE);
            break;
          case "donate_to_all":
            this.sendBotCommand(BotSkillsEnum.DONATE_FURNITURE_TO_ALL);
            break;
          case "donate_to_user":
            this.sendBotCommand(BotSkillsEnum.DONATE_FURNITURE_TO_USER);
            break;
          case "nux_take_tour":
            this.widget?.component?.context?.createLinkEvent("help/tour");
            this.sendBotCommand(BotSkillsEnum.NUX_TAKE_TOUR);
            break;
          case "wired_inspect":
            this._widget?.messageListener?.processWidgetMessage(
              new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.WIRED_INSPECT_BOT, this._data.id),
            );
            break;
          case "change_bot_name":
            this.openBotSkillConfigurationView(this._data.id, BotSkillsEnum.CHANGE_NAME);
            break;
          default:
            if (a.indexOf(":link ") === 0) {
              this.widget?.component?.context?.createLinkEvent(a.slice(6));
            } else {
              if (a.indexOf("nux_proceed_") === 0) {
                this.sendBotCommand(BotSkillsEnum.NUX_PROCEED, a.slice(12));
              } else {
                r = false;
              }
            }
            break;
        }
      }
      this.updateButtons();
    } else super.buttonEventProc(e, t);
    if (r) {
      this._widget?.removeView(this, false);
    }
  }
  addSkillWithCommandsButtons(e, t, r, a) {
    let s;
    let o = null;
    if (a.id === BotSkillsEnum.INCLIENT_LINK && t != null) {
      o = t.clone();
      s = a.data.split(",");
      if (o != null && s.length === 2) {
        o.findChildByName("label").caption = s[0] ?? "";
        o.name = `:link ${s[1] ?? ""}`;
        o.visible = true;
        e.addListItem(o);
      }
    }
    if (a.id === BotSkillsEnum.NUX_PROCEED) {
      if (a.data === "") this.showButton("nux_proceed_1", true);
      else if (r != null && ((s = a.data.split(",")), s.length === 2)) {
        let d = Number.parseInt(s[1] ?? "0", 10);
        if (d === 1) {
          this.showButton("nux_proceed_1", true);
          let c = e.getListItemByName("nux_proceed_1");
          if (c?.findChildByName("label")) {
            c.findChildByName("label").caption = s[0] ?? "";
          }
        } else {
          o = r.clone();
          let c = e.getListItemByName("nux_proceed_1");
          if (o != null && c != null) {
            o.visible = true;
            o.name = `nux_proceed_${d}`;
            o.findChildByName("label").caption = s[0] ?? "";
            e.addListItemAt(o, e.getListItemIndex(c) + d - 1);
          }
        }
      }
    }
    if (a.id === BotSkillsEnum.NAVIGATOR_SEARCH && t != null) {
      o = t.clone();
      s = a.data.split(",");
      if (o != null && s.length === 2) {
        o.findChildByName("label").caption = s[0] ?? "";
        o.name = `:link navigator/search/${s[1] ?? ""}`;
        o.visible = true;
        e.addListItem(o);
      }
    }
  }
  openBotSkillConfigurationView(e, t, r) {
    if (r != null) {
      this.widget?.openBotSkillConfigurationView(e, t, r);
      return;
    }
    let a = new FlashRectangle();
    this._window?.getGlobalRectangle(a);
    let s = new FlashPoint(a.x + a.width / 2, a.y + a.height);
    this.widget?.openBotSkillConfigurationView(e, t, s);
  }
  sendBotCommand(e, t = "") {
    if (this._data != null) {
      this.widget?.handler?.container?.connection?.send(new CommandBotComposer(this._data.id, e, t));
    }
  }
  get widget() {
    return this._widget;
  }
};
