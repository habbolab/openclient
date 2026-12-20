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
  constructor(widget) {
    this._widget = widget;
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
  showCommandToolForPet(currentPetId, currentPetName, bitmapData, a, s, o, d, c) {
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
      this._currentPetId === currentPetId)
    )
      return;
    this._currentPetId = currentPetId;
    this._currentPetName = currentPetName;
    let childByName = this._commandToolWindow.findChildByName("pet_name");
    if (childByName != null) {
      childByName.text = currentPetName;
    }
    this.updatePetImage(bitmapData);
    let value = this._enabledCommands.getValue(currentPetId) ?? null;
    if (value == null) {
      this.disableAllButtons();
      this.requestEnabledCommands(this._currentPetId);
    } else {
      this.updateCommandButtonsViewState(value);
    }
  }
  updatePetImage(bitmapData) {
    let childByName = this._commandToolWindow?.findChildByName("avatar_image");
    if (childByName != null) {
      if (bitmapData != null) {
        let bitmapData2 = new BitmapData(childByName.width, childByName.height, true, 0);
        let flashPoint = new FlashPoint(
          Math.round((childByName.width - bitmapData.width) / 2),
          Math.round((childByName.height - bitmapData.height) / 2),
        );
        bitmapData2.copyPixels(bitmapData, bitmapData.rect, flashPoint);
        childByName.bitmap = bitmapData2;
      } else childByName.bitmap = null;
      childByName.invalidate();
    }
  }
  setEnabledCommands(e, commandConfiguration) {
    this._enabledCommands.remove(e);
    this._enabledCommands.add(e, commandConfiguration);
    if (e === this._currentPetId) {
      this.updateCommandButtonsViewState(commandConfiguration);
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
    let roomWidgetPetCommandMessage = new RoomWidgetPetCommandMessage(RoomWidgetPetCommandMessage.REQUEST_COMMANDS, e);
    this._widget?.messageListener?.processWidgetMessage(roomWidgetPetCommandMessage);
  }
  createCommandWindow() {
    let assetByName = this._widget?.assets?.getAssetByName("pet_commands");
    this._commandToolWindow = this._widget?.windowManager?.buildFromXML(assetByName?.content);
    if (this._commandToolWindow == null) throw new Error("Failed to construct command window from XML!");
    let commandToolWindow = this._commandToolWindow;
    (commandToolWindow.context?.getDesktopWindow() ?? null)?.addEventListener(
      WindowEvent.WINDOW_EVENT_RESIZED,
      this.onWindowDesktopResized,
    );
    let childByName = commandToolWindow.findChildByName("commands_container");
    this._commandButtonTemplate = childByName?.removeChildAt(0) ?? null;
    commandToolWindow
      .findChildByName("header_button_close")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onCommandWindowClose);
    commandToolWindow
      .findChildByName("description_link")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onCommandWindowDescriptionLink);
    commandToolWindow
      .findChildByName("avatar_image")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onCommandWindowAvatarImageClick);
    let childByName2 = commandToolWindow.findChildByName("status_skill_icon");
    let content = this._widget?.assets?.getAssetByName("icon_pet_skill")?.content;
    if (childByName2 != null && content != null) {
      childByName2.bitmap = content.clone();
    }
    commandToolWindow.position = PetCommandTool.DEFAULT_LOCATION;
  }
  updateCommandButtonsViewState(commandConfiguration) {
    let childByName = this._commandToolWindow?.findChildByName("commands_container");
    if (childByName == null) return;
    PetCommandTool.hideChildren(childByName);
    let allCommandIds = commandConfiguration.allCommandIds;
    let a = 0;
    for (let i = 0; i < allCommandIds.length; i++) {
      let c = childByName.getChildAt(i);
      if (c == null) {
        c = this._commandButtonTemplate?.clone();
        c?.addEventListener(WindowMouseEvent.CLICK, this.onTrainButtonMouseClick);
        if (c) {
          childByName.addChild(c);
        }
      }
      if (c == null) continue;
      c.visible = true;
      let f = allCommandIds[i];
      c.id = f;
      c.caption = this._widget?.localizations?.getLocalization(`pet.command.${f}`) ?? "";
      if (commandConfiguration.isEnabled(f)) {
        c.enable();
      } else {
        c.disable();
      }
      c.y = a;
      if (i % 2 === 1) {
        a += 25;
        c.x = 86;
      } else {
        c.x = 0;
      }
    }
    let o = (this._widget?.config?.getBoolean("pet.enhancements.enabled") ?? false) ? 180 : 160;
    childByName.height = PetCommandTool.getLowestPoint(childByName);
    if (this._commandToolWindow != null) {
      this._commandToolWindow.height = childByName.height + o;
    }
    this._buttonDisableTimer?.stop();
  }
  disableAllButtons() {
    let childByName = this._commandToolWindow?.findChildByName("commands_container");
    if (childByName != null) for (let i = 0; i < childByName.numChildren; i++) childByName.getChildAt(i)?.disable();
  }
  static hideChildren(e) {
    for (let i = 0; i < e.numChildren; i++) {
      let r = e.getChildAt(i);
      if (r != null) {
        r.visible = false;
      }
    }
  }
  static getLowestPoint(e) {
    let t = 0;
    for (let i = 0; i < e.numChildren; i++) {
      let a = e.getChildAt(i);
      if (a?.visible) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  onButtonDisableTimeout = __name((e) => {
    let value = this._enabledCommands.getValue(this._currentPetId) ?? null;
    if (value != null) {
      this.updateCommandButtonsViewState(value);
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
    let target = e.target;
    if (target == null) return;
    let a = `pet.command.${target.id}`;
    let localization = this._widget?.localizations?.getLocalization(a) ?? "";
    let roomWidgetPetCommandMessage = new RoomWidgetPetCommandMessage(
      RoomWidgetPetCommandMessage.PET_COMMAND,
      this._currentPetId,
      `${this._currentPetName} ${localization}`.trim(),
    );
    this._widget?.messageListener?.processWidgetMessage(roomWidgetPetCommandMessage);
    this.disableAllButtons();
    this._buttonDisableTimer?.reset();
    this._buttonDisableTimer?.start();
  }, "onTrainButtonMouseClick");
  onWindowDesktopResized = __name((e) => {
    if (this._commandToolWindow == null || this._commandToolWindow.disposed) return;
    let window = e.window;
    if (window == null) return;
    let flashRectangle = new FlashRectangle();
    this._commandToolWindow.getGlobalRectangle(flashRectangle);
    if (flashRectangle.x > window.width) {
      this._commandToolWindow.x = window.width - this._commandToolWindow.width;
      this._commandToolWindow.getGlobalRectangle(flashRectangle);
    }
    if (flashRectangle.x + flashRectangle.width <= 0) {
      this._commandToolWindow.x = 0;
      this._commandToolWindow.getGlobalRectangle(flashRectangle);
    }
    if (flashRectangle.y > window.height) {
      this._commandToolWindow.y = 0;
      this._commandToolWindow.getGlobalRectangle(flashRectangle);
    }
    if (flashRectangle.y + flashRectangle.height <= 0) {
      this._commandToolWindow.y = 0;
      this._commandToolWindow.getGlobalRectangle(flashRectangle);
    }
  }, "onWindowDesktopResized");
  updateStateElement(e, t, r, a, s, o) {
    let childByName = this._commandToolWindow?.findChildByName(`status_${e}_container`);
    if (childByName == null) return;
    childByName.visible =
      (this._widget?.config?.getBoolean("pet.enhancements.enabled") ?? false) && o === PetCommandTool.PET_TYPE_HORSE;
    let childByName2 = childByName.findChildByName(`status_${e}_value_text`);
    if (childByName2 != null) {
      childByName2.text = `${t}/${r}`;
    }
    let childByName3 = childByName.findChildByName(`status_${e}_text`);
    if (childByName3 != null) {
      childByName3.caption = `\${infostand.pet.text.skill.next.${o}}`;
    }
    let l = childByName.findChildByName(`status_${e}_bitmap`);
    if (l != null) {
      let percentageBar = PetCommandTool.createPercentageBar(t, r, a, s);
      l.bitmap = percentageBar;
      l.width = percentageBar.width;
      l.height = percentageBar.height;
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
    let bitmapData = new BitmapData(PetCommandTool.STATUS_BAR_WIDTH, PetCommandTool.STATUS_BAR_HEIGHT, false);
    bitmapData.fillRect(
      new FlashRectangle(0, 0, bitmapData.width, bitmapData.height),
      PetCommandTool.STATUS_BAR_BORDER_COLOR,
    );
    let flashRectangle = new FlashRectangle(o, o, bitmapData.width - o * 2, bitmapData.height - o * 2);
    bitmapData.fillRect(flashRectangle, PetCommandTool.STATUS_BAR_BG_COLOR);
    let flashRectangle2 = new FlashRectangle(
      o,
      o + PetCommandTool.STATUS_BAR_HIGHLIGHT_HEIGHT,
      bitmapData.width - o * 2,
      bitmapData.height - o * 2 - PetCommandTool.STATUS_BAR_HIGHLIGHT_HEIGHT,
    );
    flashRectangle2.width = s * flashRectangle2.width;
    bitmapData.fillRect(flashRectangle2, r);
    let flashRectangle3 = new FlashRectangle(
      o,
      o,
      bitmapData.width - o * 2,
      PetCommandTool.STATUS_BAR_HIGHLIGHT_HEIGHT,
    );
    flashRectangle3.width = s * flashRectangle3.width;
    bitmapData.fillRect(flashRectangle3, a);
    return bitmapData;
  }
};
