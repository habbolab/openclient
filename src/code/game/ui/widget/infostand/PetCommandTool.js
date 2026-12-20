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
  showCommandToolForPet(
    currentPetId,
    currentPetName,
    bitmapData,
    petType,
    levelProgress,
    experienceRatio,
    levelRange,
    skillTresholds,
  ) {
    if (
      this._commandToolWindow == null ||
      (this.updateStateElement(
        PetCommandTool.STATE_SKILL,
        ((levelProgress + experienceRatio) * 100) | 0,
        (levelRange * 100) | 0,
        PetCommandTool.STATUS_BAR_SKILL_CONTENT_COLOR,
        PetCommandTool.STATUS_BAR_SKILL_HIGHLIGHT_COLOR,
        petType,
      ),
      this._currentPetId === currentPetId)
    )
      return;
    this._currentPetId = currentPetId;
    this._currentPetName = currentPetName;
    let petName = this._commandToolWindow.findChildByName("pet_name");
    if (petName != null) {
      petName.text = currentPetName;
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
    let avatarImage = this._commandToolWindow?.findChildByName("avatar_image");
    if (avatarImage != null) {
      if (bitmapData != null) {
        let centeredImage = new BitmapData(avatarImage.width, avatarImage.height, true, 0);
        let flashPoint = new FlashPoint(
          Math.round((avatarImage.width - bitmapData.width) / 2),
          Math.round((avatarImage.height - bitmapData.height) / 2),
        );
        centeredImage.copyPixels(bitmapData, bitmapData.rect, flashPoint);
        avatarImage.bitmap = centeredImage;
      } else avatarImage.bitmap = null;
      avatarImage.invalidate();
    }
  }
  setEnabledCommands(petId, commandConfiguration) {
    this._enabledCommands.remove(petId);
    this._enabledCommands.add(petId, commandConfiguration);
    if (petId === this._currentPetId) {
      this.updateCommandButtonsViewState(commandConfiguration);
      this._buttonDisableTimer?.stop();
    }
  }
  showWindow(visible) {
    if (visible) {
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
  requestEnabledCommands(petId) {
    let roomWidgetPetCommandMessage = new RoomWidgetPetCommandMessage(
      RoomWidgetPetCommandMessage.REQUEST_COMMANDS,
      petId,
    );
    this._widget?.messageListener?.processWidgetMessage(roomWidgetPetCommandMessage);
  }
  createCommandWindow() {
    let petCommands = this._widget?.assets?.getAssetByName("pet_commands");
    this._commandToolWindow = this._widget?.windowManager?.buildFromXML(petCommands?.content);
    if (this._commandToolWindow == null) throw new Error("Failed to construct command window from XML!");
    let commandToolWindow = this._commandToolWindow;
    (commandToolWindow.context?.getDesktopWindow() ?? null)?.addEventListener(
      WindowEvent.WINDOW_EVENT_RESIZED,
      this.onWindowDesktopResized,
    );
    let commandsContainer = commandToolWindow.findChildByName("commands_container");
    this._commandButtonTemplate = commandsContainer?.removeChildAt(0) ?? null;
    commandToolWindow
      .findChildByName("header_button_close")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onCommandWindowClose);
    commandToolWindow
      .findChildByName("description_link")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onCommandWindowDescriptionLink);
    commandToolWindow
      .findChildByName("avatar_image")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onCommandWindowAvatarImageClick);
    let statusSkillIcon = commandToolWindow.findChildByName("status_skill_icon");
    let content = this._widget?.assets?.getAssetByName("icon_pet_skill")?.content;
    if (statusSkillIcon != null && content != null) {
      statusSkillIcon.bitmap = content.clone();
    }
    commandToolWindow.position = PetCommandTool.DEFAULT_LOCATION;
  }
  updateCommandButtonsViewState(commandConfiguration) {
    let commandsContainer = this._commandToolWindow?.findChildByName("commands_container");
    if (commandsContainer == null) return;
    PetCommandTool.hideChildren(commandsContainer);
    let allCommandIds = commandConfiguration.allCommandIds;
    let y = 0;
    for (let i = 0; i < allCommandIds.length; i++) {
      let button = commandsContainer.getChildAt(i);
      if (button == null) {
        button = this._commandButtonTemplate?.clone();
        button?.addEventListener(WindowMouseEvent.CLICK, this.onTrainButtonMouseClick);
        if (button) {
          commandsContainer.addChild(button);
        }
      }
      if (button == null) continue;
      button.visible = true;
      let commandId = allCommandIds[i];
      button.id = commandId;
      button.caption = this._widget?.localizations?.getLocalization(`pet.command.${commandId}`) ?? "";
      if (commandConfiguration.isEnabled(commandId)) {
        button.enable();
      } else {
        button.disable();
      }
      button.y = y;
      if (i % 2 === 1) {
        y += 25;
        button.x = 86;
      } else {
        button.x = 0;
      }
    }
    let heightOffset = (this._widget?.config?.getBoolean("pet.enhancements.enabled") ?? false) ? 180 : 160;
    commandsContainer.height = PetCommandTool.getLowestPoint(commandsContainer);
    if (this._commandToolWindow != null) {
      this._commandToolWindow.height = commandsContainer.height + heightOffset;
    }
    this._buttonDisableTimer?.stop();
  }
  disableAllButtons() {
    let commandsContainer = this._commandToolWindow?.findChildByName("commands_container");
    if (commandsContainer != null)
      for (let i = 0; i < commandsContainer.numChildren; i++) commandsContainer.getChildAt(i)?.disable();
  }
  static hideChildren(container) {
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child != null) {
        child.visible = false;
      }
    }
  }
  static getLowestPoint(container) {
    let lowest = 0;
    for (let i = 0; i < container.numChildren; i++) {
      let child = container.getChildAt(i);
      if (child?.visible) {
        lowest = Math.max(lowest, child.y + child.height);
      }
    }
    return lowest;
  }
  onButtonDisableTimeout = __name((event) => {
    let value = this._enabledCommands.getValue(this._currentPetId) ?? null;
    if (value != null) {
      this.updateCommandButtonsViewState(value);
    }
    this._buttonDisableTimer?.stop();
  }, "onButtonDisableTimeout");
  onCommandWindowClose = __name((event) => {
    if (this._commandToolWindow != null) {
      this._commandToolWindow.visible = false;
    }
  }, "onCommandWindowClose");
  onCommandWindowDescriptionLink = __name((event) => {
    this._widget?.windowManager?.openHelpPage("help/pets/training");
  }, "onCommandWindowDescriptionLink");
  onCommandWindowAvatarImageClick = __name((event) => {
    this._widget?.messageListener?.processWidgetMessage(
      new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.REQUEST_PET_UPDATE, this._currentPetId),
    );
  }, "onCommandWindowAvatarImageClick");
  onTrainButtonMouseClick = __name((event) => {
    let target = event.target;
    if (target == null) return;
    let localizationKey = `pet.command.${target.id}`;
    let localization = this._widget?.localizations?.getLocalization(localizationKey) ?? "";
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
  onWindowDesktopResized = __name((event) => {
    if (this._commandToolWindow == null || this._commandToolWindow.disposed) return;
    let window = event.window;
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
  updateStateElement(state, value, maxValue, contentColor, highlightColor, petType) {
    let skillContainer = this._commandToolWindow?.findChildByName(`status_${state}_container`);
    if (skillContainer == null) return;
    skillContainer.visible =
      (this._widget?.config?.getBoolean("pet.enhancements.enabled") ?? false) &&
      petType === PetCommandTool.PET_TYPE_HORSE;
    let valueText = skillContainer.findChildByName(`status_${state}_value_text`);
    if (valueText != null) {
      valueText.text = `${value}/${maxValue}`;
    }
    let skillText = skillContainer.findChildByName(`status_${state}_text`);
    if (skillText != null) {
      skillText.caption = `\${infostand.pet.text.skill.next.${petType}}`;
    }
    let barImage = skillContainer.findChildByName(`status_${state}_bitmap`);
    if (barImage != null) {
      let percentageBar = PetCommandTool.createPercentageBar(value, maxValue, contentColor, highlightColor);
      barImage.bitmap = percentageBar;
      barImage.width = percentageBar.width;
      barImage.height = percentageBar.height;
      barImage.invalidate();
    }
  }
  static createPercentageBar(value, maxValue, contentColor, highlightColor) {
    maxValue = Math.max(maxValue, 1);
    value = Math.max(value, 0);
    if (value > maxValue) {
      value = maxValue;
    }
    let fraction = value / maxValue;
    let border = 1;
    let bitmapData = new BitmapData(PetCommandTool.STATUS_BAR_WIDTH, PetCommandTool.STATUS_BAR_HEIGHT, false);
    bitmapData.fillRect(
      new FlashRectangle(0, 0, bitmapData.width, bitmapData.height),
      PetCommandTool.STATUS_BAR_BORDER_COLOR,
    );
    let flashRectangle = new FlashRectangle(
      border,
      border,
      bitmapData.width - border * 2,
      bitmapData.height - border * 2,
    );
    bitmapData.fillRect(flashRectangle, PetCommandTool.STATUS_BAR_BG_COLOR);
    let contentRectangle = new FlashRectangle(
      border,
      border + PetCommandTool.STATUS_BAR_HIGHLIGHT_HEIGHT,
      bitmapData.width - border * 2,
      bitmapData.height - border * 2 - PetCommandTool.STATUS_BAR_HIGHLIGHT_HEIGHT,
    );
    contentRectangle.width = fraction * contentRectangle.width;
    bitmapData.fillRect(contentRectangle, contentColor);
    let highlightRectangle = new FlashRectangle(
      border,
      border,
      bitmapData.width - border * 2,
      PetCommandTool.STATUS_BAR_HIGHLIGHT_HEIGHT,
    );
    highlightRectangle.width = fraction * highlightRectangle.width;
    bitmapData.fillRect(highlightRectangle, highlightColor);
    return bitmapData;
  }
};
