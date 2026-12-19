var PetCommandTool = class PetCommandTool {
  static {
    __name(this, "PetCommandTool");
  }
  static BUTTON_DISABLE_TIMEOUT_MS = 1100;
  static DEFAULT_LOCATION = new FlashPoint(100, 70);
  static STATUS_BAR_WIDTH = 162;
  static STATUS_BAR_HEIGHT = 16;
  static STATUS_BAR_HIGHLIGHT_HEIGHT = 4;
  static STATUS_BAR_BORDER_COLOR = 14342874;
  static STATUS_BAR_BG_COLOR = 3815994;
  static STATUS_BAR_SKILL_HIGHLIGHT_COLOR = 10513106;
  static STATUS_BAR_SKILL_CONTENT_COLOR = 8734654;
  static STATE_SKILL = "skill";
  static PET_TYPE_HORSE = 15;
  _widget;
  _commandToolWindow = null;
  _commandButtonTemplate = null;
  _enabledCommands = new HabboMap();
  _currentPetId = 0;
  _currentPetName = "";
  _buttonDisableTimer;
  constructor(e) {
    this._widget = e;
    this._buttonDisableTimer = new Timer(PetCommandTool.BUTTON_DISABLE_TIMEOUT_MS);
    this._buttonDisableTimer.addEventListener(TimerEvent.TIMER, this.onButtonDisableTimeout);
  }
  dispose() {
    this._buttonDisableTimer?.stop();
    this._buttonDisableTimer = null;
    this._enabledCommands.dispose();
    this._widget = null;
    this._commandToolWindow?.dispose();
    this._commandToolWindow = null;
    this._commandButtonTemplate = null;
  }
  getPetId() {
    return this._currentPetId;
  }
  isVisible() {
    return this._commandToolWindow?.visible ?? false;
  }
  showCommandToolForPet(e, t, r, a, s, o, d, c) {
    if (
      this._commandToolWindow == null ||
      (this.updateStateElement(
        PetCommandTool.STATE_SKILL,
        ((s + o) * 100) | 0,
        (d * 100) | 0,
        PetCommandTool.STATUS_BAR_SKILL_CONTENT_COLOR,
        PetCommandTool.STATUS_BAR_SKILL_HIGHLIGHT_COLOR,
        a,
      ),
      this._currentPetId === e)
    )
      return;
    this._currentPetId = e;
    this._currentPetName = t;
    let f = this._commandToolWindow.findChildByName("pet_name");
    if (f != null) {
      f.text = t;
    }
    this.updatePetImage(r);
    let l = this._enabledCommands.getValue(e) ?? null;
    if (l == null) {
      this.disableAllButtons();
      this.requestEnabledCommands(this._currentPetId);
    } else {
      this.updateCommandButtonsViewState(l);
    }
  }
  updatePetImage(e) {
    let t = this._commandToolWindow?.findChildByName("avatar_image");
    if (t != null) {
      if (e != null) {
        let r = new BitmapData(t.width, t.height, true, 0);
        let a = new FlashPoint(Math.round((t.width - e.width) / 2), Math.round((t.height - e.height) / 2));
        r.copyPixels(e, e.rect, a);
        t.bitmap = r;
      } else t.bitmap = null;
      t.invalidate();
    }
  }
  setEnabledCommands(e, t) {
    this._enabledCommands.remove(e);
    this._enabledCommands.add(e, t);
    if (e === this._currentPetId) {
      this.updateCommandButtonsViewState(t);
      this._buttonDisableTimer?.stop();
    }
  }
  showWindow(e) {
    if (e) {
      if (this._commandToolWindow == null) {
        this.createCommandWindow();
      }
      if (this._commandToolWindow != null) {
        this._commandToolWindow.visible = true;
      }
    } else {
      if (this._commandToolWindow != null) {
        this._commandToolWindow.visible = false;
      }
    }
    this._buttonDisableTimer?.stop();
  }
  requestEnabledCommands(e) {
    let t = new RoomWidgetPetCommandMessage(RoomWidgetPetCommandMessage.REQUEST_COMMANDS, e);
    this._widget?.messageListener?.processWidgetMessage(t);
  }
  createCommandWindow() {
    let e = this._widget?.assets?.getAssetByName("pet_commands");
    this._commandToolWindow = this._widget?.windowManager?.buildFromXML(e?.content);
    if (this._commandToolWindow == null) throw new Error("Failed to construct command window from XML!");
    let t = this._commandToolWindow;
    (t.context?.getDesktopWindow() ?? null)?.addEventListener(
      WindowEvent.WINDOW_EVENT_RESIZED,
      this.onWindowDesktopResized,
    );
    let a = t.findChildByName("commands_container");
    this._commandButtonTemplate = a?.removeChildAt(0) ?? null;
    t.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onCommandWindowClose);
    t.findChildByName("description_link")?.addEventListener(
      WindowMouseEvent.CLICK,
      this.onCommandWindowDescriptionLink,
    );
    t.findChildByName("avatar_image")?.addEventListener(WindowMouseEvent.CLICK, this.onCommandWindowAvatarImageClick);
    let c = t.findChildByName("status_skill_icon");
    let l = this._widget?.assets?.getAssetByName("icon_pet_skill")?.content;
    if (c != null && l != null) {
      c.bitmap = l.clone();
    }
    t.position = PetCommandTool.DEFAULT_LOCATION;
  }
  updateCommandButtonsViewState(e) {
    let t = this._commandToolWindow?.findChildByName("commands_container");
    if (t == null) return;
    PetCommandTool.hideChildren(t);
    let r = e.allCommandIds;
    let a = 0;
    for (let d = 0; d < r.length; d++) {
      let c = t.getChildAt(d);
      if (c == null) {
        c = this._commandButtonTemplate?.clone();
        c?.addEventListener(WindowMouseEvent.CLICK, this.onTrainButtonMouseClick);
        if (c) {
          t.addChild(c);
        }
      }
      if (c == null) continue;
      c.visible = true;
      let f = r[d];
      c.id = f;
      c.caption = this._widget?.localizations?.getLocalization(`pet.command.${f}`) ?? "";
      if (e.isEnabled(f)) {
        c.enable();
      } else {
        c.disable();
      }
      c.y = a;
      if (d % 2 === 1) {
        a += 25;
        c.x = 86;
      } else {
        c.x = 0;
      }
    }
    let o = (this._widget?.config?.getBoolean("pet.enhancements.enabled") ?? false) ? 180 : 160;
    t.height = PetCommandTool.getLowestPoint(t);
    if (this._commandToolWindow != null) {
      this._commandToolWindow.height = t.height + o;
    }
    this._buttonDisableTimer?.stop();
  }
  disableAllButtons() {
    let e = this._commandToolWindow?.findChildByName("commands_container");
    if (e != null) for (let t = 0; t < e.numChildren; t++) e.getChildAt(t)?.disable();
  }
  static hideChildren(e) {
    for (let t = 0; t < e.numChildren; t++) {
      let r = e.getChildAt(t);
      if (r != null) {
        r.visible = false;
      }
    }
  }
  static getLowestPoint(e) {
    let t = 0;
    for (let r = 0; r < e.numChildren; r++) {
      let a = e.getChildAt(r);
      if (a?.visible) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  onButtonDisableTimeout = __name((e) => {
    let t = this._enabledCommands.getValue(this._currentPetId) ?? null;
    if (t != null) {
      this.updateCommandButtonsViewState(t);
    }
    this._buttonDisableTimer?.stop();
  }, "onButtonDisableTimeout");
  onCommandWindowClose = __name((e) => {
    if (this._commandToolWindow != null) {
      this._commandToolWindow.visible = false;
    }
  }, "onCommandWindowClose");
  onCommandWindowDescriptionLink = __name((e) => {
    this._widget?.windowManager?.openHelpPage("help/pets/training");
  }, "onCommandWindowDescriptionLink");
  onCommandWindowAvatarImageClick = __name((e) => {
    this._widget?.messageListener?.processWidgetMessage(
      new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.REQUEST_PET_UPDATE, this._currentPetId),
    );
  }, "onCommandWindowAvatarImageClick");
  onTrainButtonMouseClick = __name((e) => {
    let t = e.target;
    if (t == null) return;
    let a = `pet.command.${t.id}`;
    let s = this._widget?.localizations?.getLocalization(a) ?? "";
    let o = new RoomWidgetPetCommandMessage(
      RoomWidgetPetCommandMessage.PET_COMMAND,
      this._currentPetId,
      `${this._currentPetName} ${s}`.trim(),
    );
    this._widget?.messageListener?.processWidgetMessage(o);
    this.disableAllButtons();
    this._buttonDisableTimer?.reset();
    this._buttonDisableTimer?.start();
  }, "onTrainButtonMouseClick");
  onWindowDesktopResized = __name((e) => {
    if (this._commandToolWindow == null || this._commandToolWindow.disposed) return;
    let t = e.window;
    if (t == null) return;
    let r = new FlashRectangle();
    this._commandToolWindow.getGlobalRectangle(r);
    if (r.x > t.width) {
      this._commandToolWindow.x = t.width - this._commandToolWindow.width;
      this._commandToolWindow.getGlobalRectangle(r);
    }
    if (r.x + r.width <= 0) {
      this._commandToolWindow.x = 0;
      this._commandToolWindow.getGlobalRectangle(r);
    }
    if (r.y > t.height) {
      this._commandToolWindow.y = 0;
      this._commandToolWindow.getGlobalRectangle(r);
    }
    if (r.y + r.height <= 0) {
      this._commandToolWindow.y = 0;
      this._commandToolWindow.getGlobalRectangle(r);
    }
  }, "onWindowDesktopResized");
  updateStateElement(e, t, r, a, s, o) {
    let d = this._commandToolWindow?.findChildByName(`status_${e}_container`);
    if (d == null) return;
    d.visible =
      (this._widget?.config?.getBoolean("pet.enhancements.enabled") ?? false) && o === PetCommandTool.PET_TYPE_HORSE;
    let c = d.findChildByName(`status_${e}_value_text`);
    if (c != null) {
      c.text = `${t}/${r}`;
    }
    let f = d.findChildByName(`status_${e}_text`);
    if (f != null) {
      f.caption = `\${infostand.pet.text.skill.next.${o}}`;
    }
    let l = d.findChildByName(`status_${e}_bitmap`);
    if (l != null) {
      let b = PetCommandTool.createPercentageBar(t, r, a, s);
      l.bitmap = b;
      l.width = b.width;
      l.height = b.height;
      l.invalidate();
    }
  }
  static createPercentageBar(e, t, r, a) {
    t = Math.max(t, 1);
    e = Math.max(e, 0);
    if (e > t) {
      e = t;
    }
    let s = e / t;
    let o = 1;
    let d = new BitmapData(PetCommandTool.STATUS_BAR_WIDTH, PetCommandTool.STATUS_BAR_HEIGHT, false);
    d.fillRect(new FlashRectangle(0, 0, d.width, d.height), PetCommandTool.STATUS_BAR_BORDER_COLOR);
    let c = new FlashRectangle(o, o, d.width - o * 2, d.height - o * 2);
    d.fillRect(c, PetCommandTool.STATUS_BAR_BG_COLOR);
    let f = new FlashRectangle(
      o,
      o + PetCommandTool.STATUS_BAR_HIGHLIGHT_HEIGHT,
      d.width - o * 2,
      d.height - o * 2 - PetCommandTool.STATUS_BAR_HIGHLIGHT_HEIGHT,
    );
    f.width = s * f.width;
    d.fillRect(f, r);
    let l = new FlashRectangle(o, o, d.width - o * 2, PetCommandTool.STATUS_BAR_HIGHLIGHT_HEIGHT);
    l.width = s * l.width;
    d.fillRect(l, a);
    return d;
  }
};
