var InfoStandPetView = class InfoStandPetView {
  static {
    __name(this, "InfoStandPetView");
  }
  static STATUS_BAR_WIDTH = 162;
  static STATUS_BAR_HEIGHT = 16;
  static STATUS_BAR_HIGHLIGHT_HEIGHT = 4;
  static STATUS_BAR_BORDER_COLOR = 14342874;
  static STATUS_BAR_BG_COLOR = 3815994;
  static STATUS_BAR_HAPPINESS_HIGHLIGHT_COLOR = 2085362;
  static STATUS_BAR_HAPPINESS_CONTENT_COLOR = 39616;
  static STATUS_BAR_EXPERIENCE_HIGHLIGHT_COLOR = 10513106;
  static STATUS_BAR_EXPERIENCE_CONTENT_COLOR = 8734654;
  static STATUS_BAR_ENERGY_HIGHLIGHT_COLOR = 9094430;
  static STATUS_BAR_ENERGY_CONTENT_COLOR = 6200576;
  static STATUS_BAR_WELLBEING_HIGHLIGHT_COLOR = 9094430;
  static STATUS_BAR_WELLBEING_CONTENT_COLOR = 6200576;
  static STATE_HAPPINESS = "happiness";
  static STATE_EXPERIENCE = "experience";
  static STATE_ENERGY = "energy";
  static STATE_WELLBEING = "wellbeing";
  static STATE_GROWTH = "growth";
  static BUTTONS_MAX_WIDTH = 250;
  static BUTTON_HEIGHT = 25;
  static BUTTON_MARGIN = 5;
  _widget;
  _window = null;
  _border = null;
  _buttonsContainer = null;
  _infostandElementList = null;
  _petCommandTool = null;
  _petData = new HabboMap();
  _currentPetId = 0;
  constructor(widget, windowName) {
    this._widget = widget;
    this.createWindow(windowName);
  }
  dispose() {
    this._widget = null;
    this._border = null;
    this._buttonsContainer = null;
    this._infostandElementList = null;
    this._window?.dispose();
    this._window = null;
    this._petCommandTool?.dispose();
    this._petCommandTool = null;
    this._petData.dispose();
  }
  get window() {
    return this._window;
  }
  updateImage(petId, image) {
    if (this._currentPetId === petId) {
      this.image = image;
      this.updateWindow();
      this.updatePetCommandToolImage(image);
    }
  }
  update(infoStandPetData) {
    this.name = infoStandPetData.name;
    this.image = infoStandPetData.image;
    this.ownerName = infoStandPetData.ownerName;
    this.breedText =
      this._widget?.localizations?.getLocalization(
        this.getBreedLocalizationKey(infoStandPetData.type, infoStandPetData.breedId),
      ) ?? "";
    this.updatePetRespect(infoStandPetData.petRespect, infoStandPetData.type !== PetTypeEnum.MONSTERPLANT);
    this.ageText = infoStandPetData.age;
    this.setLevelText(
      infoStandPetData.level,
      infoStandPetData.levelMax,
      infoStandPetData.type !== PetTypeEnum.MONSTERPLANT,
    );
    this.setSpecialSkillLevel(infoStandPetData.level, infoStandPetData.skillTresholds, infoStandPetData.type);
    this.setRarityLevel(infoStandPetData.rarityLevel, infoStandPetData.type);
    if (infoStandPetData.type === PetTypeEnum.MONSTERPLANT) {
      this.showStatusContainer("default", false);
      this.showStatusContainer("monsterplant", true);
      let wellBeingText = InfoStandTimeFormatter.formatSeconds(infoStandPetData.remainingWellBeingSeconds);
      this.updateStateElement(
        InfoStandPetView.STATE_WELLBEING,
        infoStandPetData.remainingWellBeingSeconds,
        infoStandPetData.maxWellBeingSeconds,
        InfoStandPetView.STATUS_BAR_WELLBEING_CONTENT_COLOR,
        InfoStandPetView.STATUS_BAR_WELLBEING_HIGHLIGHT_COLOR,
        wellBeingText,
      );
      this.updateStateWidget(InfoStandPetView.STATE_GROWTH, infoStandPetData.remainingGrowingSeconds);
      this.showButton("petrespect", false);
      if (infoStandPetData.energy > 0) {
        let energy = infoStandPetData.energy;
        let energyMax = infoStandPetData.energyMax;
        this.showButton("pettreat", energy / energyMax < 0.98);
      } else this.showButton("pettreat", false);
      this.showButton("train", false);
      this.showButton("buy_food", false);
      this.showButton("kick", false);
      this.showButton("pick", infoStandPetData.canRemovePet);
      this.showRarityItem(infoStandPetData.rarityLevel >= 0, infoStandPetData);
    } else {
      this.showStatusContainer("default", true);
      this.showStatusContainer("monsterplant", false);
      this.showButton("petrespect", true);
      this.showButton("pettreat", false);
      this.showButton("train", infoStandPetData.isOwnPet);
      this.showButton("pick", infoStandPetData.isOwnPet);
      this.showButton("buy_food", true);
      this.showButton("kick", infoStandPetData.canRemovePet);
      this.updateStateElement(
        InfoStandPetView.STATE_HAPPINESS,
        infoStandPetData.nutrition,
        infoStandPetData.nutritionMax,
        InfoStandPetView.STATUS_BAR_HAPPINESS_CONTENT_COLOR,
        InfoStandPetView.STATUS_BAR_HAPPINESS_HIGHLIGHT_COLOR,
      );
      this.updateStateElement(
        InfoStandPetView.STATE_EXPERIENCE,
        infoStandPetData.experience,
        infoStandPetData.experienceMax,
        InfoStandPetView.STATUS_BAR_EXPERIENCE_CONTENT_COLOR,
        InfoStandPetView.STATUS_BAR_EXPERIENCE_HIGHLIGHT_COLOR,
      );
      this.updateStateElement(
        InfoStandPetView.STATE_ENERGY,
        infoStandPetData.energy,
        infoStandPetData.energyMax,
        InfoStandPetView.STATUS_BAR_ENERGY_CONTENT_COLOR,
        InfoStandPetView.STATUS_BAR_ENERGY_HIGHLIGHT_COLOR,
      );
      this.updateRespectButton();
    }
    let roomSession = this._widget?.handlerContainer?.roomSession ?? null;
    let playTestMode = roomSession?.playTestMode ?? false;
    let roomControllerLevel = roomSession?.roomControllerLevel ?? 0;
    let isAnyRoomController = this._widget?.handlerContainer?.sessionDataManager?.isAnyRoomController ?? false;
    let canMoveAndRotate =
      !playTestMode &&
      (roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
        infoStandPetData.isOwnPet ||
        isAnyRoomController);
    this.showButton(
      "rename",
      infoStandPetData.isOwnPet && (infoStandPetData.type !== PetTypeEnum.MONSTERPLANT || !infoStandPetData.canRevive),
    );
    this.showButton("move", canMoveAndRotate && infoStandPetData.type === PetTypeEnum.MONSTERPLANT);
    this.showButton("rotate", canMoveAndRotate && infoStandPetData.type === PetTypeEnum.MONSTERPLANT);
    this.updateWindow();
    this._currentPetId = infoStandPetData.id;
    this._petData.remove(infoStandPetData.id);
    this._petData.add(infoStandPetData.id, infoStandPetData);
    if (this._petCommandTool?.isVisible() && infoStandPetData.isOwnPet) {
      let lowerSkillTreshold = this.getLowerSkillTreshold(infoStandPetData.level, infoStandPetData.skillTresholds);
      let experienceRatio = infoStandPetData.experience / infoStandPetData.experienceMax;
      this._petCommandTool.showCommandToolForPet(
        infoStandPetData.id,
        infoStandPetData.name,
        infoStandPetData.image,
        infoStandPetData.type,
        infoStandPetData.level - lowerSkillTreshold,
        experienceRatio,
        this.getUpperSkillTreshold(infoStandPetData.level, infoStandPetData.skillTresholds) - lowerSkillTreshold,
        infoStandPetData.skillTresholds,
      );
    }
  }
  getCurrentPetId() {
    return this._currentPetId;
  }
  updateEnabledTrainingCommands(petId, commandConfiguration) {
    this._petCommandTool?.setEnabledCommands(petId, commandConfiguration);
  }
  openTrainView() {
    if (this._petCommandTool == null) {
      this._petCommandTool = new PetCommandTool(this._widget);
    }
    let value = this._petData.getValue(this._currentPetId) ?? null;
    if (value == null) return;
    this._petCommandTool.showWindow(true);
    let lowerSkillTreshold = this.getLowerSkillTreshold(value.level, value.skillTresholds);
    let experienceRatio = value.experience / value.experienceMax;
    this._petCommandTool.showCommandToolForPet(
      value.id,
      value.name,
      value.image,
      value.type,
      value.level - lowerSkillTreshold,
      experienceRatio,
      this.getUpperSkillTreshold(value.level, value.skillTresholds) - lowerSkillTreshold,
      value.skillTresholds,
    );
  }
  closeTrainView() {
    if (this._petCommandTool?.getPetId() === this._currentPetId) {
      this._petCommandTool.showWindow(false);
    }
  }
  get catalog() {
    return this._widget?.handlerContainer?.catalog ?? null;
  }
  updateWindow() {
    if (!(
      this._infostandElementList == null ||
      this._border == null ||
      this._buttonsContainer == null ||
      this._window == null
    )) {
      this._buttonsContainer.visible = this._buttonsContainer.width > 0;
      this._infostandElementList.height = this._infostandElementList.scrollableRegion.height;
      this._border.height = this._infostandElementList.height + 20;
      this._window.width = Math.max(this._border.width, this._buttonsContainer.width);
      this._window.height = this._window.scrollableRegion.height;
      if (this._border.width < this._buttonsContainer.width) {
        this._border.x = this._window.width - this._border.width;
        this._buttonsContainer.x = 0;
      } else {
        this._buttonsContainer.x = this._window.width - this._buttonsContainer.width;
        this._border.x = 0;
      }
      this._widget?.refreshContainer();
    }
  }
  updatePetCommandToolImage(bitmapData) {
    this._petCommandTool?.updatePetImage(bitmapData);
  }
  setRarityLevel(rarityLevel, petType) {
    let rarityTypes = [PetTypeEnum.MONSTERPLANT, PetTypeEnum.GNOME];
    let statusContainerKey = petType !== PetTypeEnum.MONSTERPLANT ? "default" : "monsterplant";
    let statusRarityLevel = this.getStatusContainer(statusContainerKey)?.getListItemByName("status_rarity_level");
    if (statusRarityLevel != null) {
      statusRarityLevel.visible = rarityTypes.indexOf(petType) > -1;
      this._widget?.localizations?.registerParameter(
        "infostand.pet.text.raritylevel",
        "level",
        this._widget?.localizations?.getLocalization(`infostand.pet.raritylevel.${rarityLevel}`) ?? "",
      );
      this.updateWindow();
    }
  }
  getBreedLocalizationKey(petType, breedId) {
    return `pet.breed.${petType}.${breedId}`;
  }
  createWindow(windowName) {
    let petView = this._widget?.assets?.getAssetByName("pet_view");
    this._window = this._widget?.windowManager?.buildFromXML(petView?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = windowName;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this._buttonsContainer = this._window.getListItemByName("button_list");
    if (this._buttonsContainer == null) return;
    let commandButtons = [];
    this._buttonsContainer.groupChildrenWithTag("CMD_BUTTON", commandButtons, -1);
    for (let commandButton of commandButtons)
      commandButton.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    let buttonRename = this._buttonsContainer.findChildByName("btn_rename");
    if (buttonRename != null) {
      buttonRename.caption =
        this._widget?.localizations?.getLocalization("infostand.pet.rename.title", "Rename pet") ?? "Rename pet";
    }
    this.setElementBitmapAsset("petrespect_icon", "icon_petrespect");
    this.setElementBitmapAsset("status_happiness_icon", "icon_pet_happiness");
    this.setElementBitmapAsset("status_experience_icon", "icon_pet_experience");
    this.setElementBitmapAsset("status_energy_icon", "icon_pet_energy");
    this.setElementBitmapAsset("skill_level_indicator", "pet_skill_level_0");
    this.setElementBitmapAsset("status_wellbeing_icon", "icon_pet_wellbeing");
    for (let commandButton of commandButtons) {
      if (commandButton.parent != null) {
        commandButton.parent.width = commandButton.width;
      }
      commandButton.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onButtonResized);
    }
  }
  setElementBitmapAsset(elementName, assetName) {
    let element = this._border?.findChildByName(elementName);
    let content = this._widget?.assets?.getAssetByName(assetName)?.content;
    if (element != null && content != null) {
      element.bitmap = content.clone();
    }
  }
  set name(name) {
    let nameText = this._infostandElementList?.getListItemByName("name_text");
    if (nameText != null) {
      nameText.text = name;
      nameText.visible = true;
    }
  }
  set image(bitmapData) {
    let avatarImage = this._infostandElementList?.getListItemByName("image_container")?.findChildByName("avatar_image");
    if (bitmapData == null || avatarImage == null) return;
    let centeredImage = new BitmapData(avatarImage.width, avatarImage.height, true, 0);
    let flashPoint = new FlashPoint(
      Math.round((avatarImage.width - bitmapData.width) / 2),
      Math.round((avatarImage.height - bitmapData.height) / 2),
    );
    centeredImage.copyPixels(bitmapData, bitmapData.rect, flashPoint);
    avatarImage.bitmap = centeredImage;
    avatarImage.invalidate();
    this.updateWindow();
  }
  setLevelText(level, maxLevel, visible = true) {
    let levelText = this._infostandElementList?.getListItemByName("image_container")?.findChildByName("level_text");
    if (levelText != null) {
      levelText.visible = visible;
      this._widget?.localizations?.registerParameter("pet.level", "level", String(level));
      this._widget?.localizations?.registerParameter("pet.level", "maxlevel", String(maxLevel));
      this.updateWindow();
    }
  }
  setSpecialSkillLevel(level, skillTresholds, petType) {
    let imageContainer = this._infostandElementList?.getListItemByName("image_container");
    let statusSkillText = imageContainer?.findChildByName("status_skill_text");
    if (imageContainer == null || statusSkillText == null) return;
    let isSkillVisible = (this._widget?.config?.getBoolean("pet.enhancements.enabled") ?? false) && petType === 15;
    statusSkillText.visible = isSkillVisible;
    let skillText = imageContainer.findChildByName("status_skill_text");
    if (skillText != null) {
      skillText.caption = `\${infostand.pet.text.skill.${petType}}`;
    }
    let skillLevelIndicator = imageContainer.findChildByName("skill_level_indicator");
    if (skillLevelIndicator != null) {
      skillLevelIndicator.visible = isSkillVisible;
      let skillLevelIndex = this.getSkillLevelIndex(level, skillTresholds);
      let content = this._widget?.assets?.getAssetByName(`pet_skill_level_${skillLevelIndex}`)?.content;
      if (content != null) {
        skillLevelIndicator.bitmap = content.clone();
      }
    }
    this.updateWindow();
  }
  set ownerName(ownerName) {
    this._widget?.localizations?.registerParameter("infostand.text.petowner", "name", ownerName);
    this.updateWindow();
  }
  set breedText(breedText) {
    let breedTextField = this._infostandElementList?.getListItemByName("breed_text");
    if (breedTextField != null) {
      breedTextField.text = breedText;
      this.updateWindow();
    }
  }
  set ageText(age) {
    if (this._infostandElementList?.getListItemByName("age_text") != null) {
      this._widget?.localizations?.registerParameter("pet.age", "age", String(age));
      this.updateWindow();
    }
  }
  updatePetRespect(petRespect, visible) {
    this._widget?.localizations?.registerParameter("infostand.text.petrespect", "count", String(petRespect));
    let petrespectContainer = this._infostandElementList?.getListItemByName("petrespect_container");
    let petrespectText = petrespectContainer?.findChildByName("petrespect_text");
    let petrespectIcon = petrespectContainer?.findChildByName("petrespect_icon");
    if (!(petrespectText == null || petrespectIcon == null)) {
      petrespectText.visible = visible;
      petrespectIcon.visible = visible;
      petrespectIcon.x = petrespectText.x + petrespectText.width + 2;
      this.updateWindow();
    }
  }
  showStatusContainer(key, visible) {
    let statusContainer = this.getStatusContainer(key);
    if (statusContainer != null) {
      statusContainer.visible = visible;
    }
  }
  getStatusContainer(key) {
    return this._infostandElementList
      ?.getListItemByName("status_container")
      ?.findChildByName(`status_item_list_${key}`);
  }
  updateStateWidget(state, seconds) {
    let statusContainer = this._infostandElementList?.getListItemByName("status_container");
    let statusWidgetWindow = statusContainer?.findChildByName(`${state}_status_widget`);
    let widget = statusWidgetWindow?.widget;
    if (!(statusContainer == null || widget == null))
      switch (state) {
        case InfoStandPetView.STATE_GROWTH: {
          let growthWidget = widget;
          growthWidget.seconds = seconds;
          let hasSeconds = seconds > 0;
          let visibilityChanged = statusWidgetWindow?.visible !== hasSeconds;
          if (statusWidgetWindow != null) {
            statusWidgetWindow.visible = hasSeconds;
          }
          let statusText = statusContainer.findChildByName(`${state}_status_text`);
          if (statusText != null) {
            statusText.visible = hasSeconds;
          }
          if (visibilityChanged) {
            statusContainer.findChildByName("status_item_list_monsterplant")?.arrangeListItems();
          }
          break;
        }
        default:
          break;
      }
  }
  updateStateElement(state, value, maxValue, contentColor, highlightColor, valueText = null) {
    let statusContainer = this._infostandElementList?.getListItemByName("status_container");
    if (statusContainer == null) return;
    let valueTextField = statusContainer.findChildByName(`status_${state}_value_text`);
    if (valueTextField != null) {
      valueTextField.text = valueText ?? `${value}/${maxValue}`;
    }
    let barImage = statusContainer.findChildByName(`status_${state}_bitmap`);
    if (barImage != null) {
      let percentageBar = this.createPercentageBar(value, maxValue, contentColor, highlightColor);
      barImage.bitmap = percentageBar;
      barImage.width = percentageBar.width;
      barImage.height = percentageBar.height;
      barImage.invalidate();
    }
    this.updateWindow();
  }
  onButtonClicked = __name((event) => {
    let target = event.target;
    if (target == null) return;
    let message = null;
    let actionType = null;
    switch (target.name) {
      case "btn_rename":
        this._widget?.openPetRename();
        break;
      case "btn_move":
        actionType = RoomWidgetFurniActionMessage.MOVE;
        break;
      case "btn_rotate":
        actionType = RoomWidgetFurniActionMessage.ROTATE;
        break;
      case "btn_pick":
      case "btn_kick":
        actionType = RoomWidgetUserActionMessage.PICK_UP_PET;
        if (this._petCommandTool?.getPetId() === this._currentPetId) {
          this._petCommandTool.showWindow(false);
        }
        break;
      case "btn_train":
        this.openTrainView();
        break;
      case "btn_buy_food":
        this.catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_PETS_ACCESSORIES);
        if (!(this._widget?.handlerContainer?.habboTracking?.disposed ?? true)) {
          this._widget?.handlerContainer?.habboTracking?.trackGoogle("infostandBuyPetFoodButton", "click");
        }
        break;
      case "btn_petrespect":
        if (this._widget?.userData != null) {
          this._widget.userData.petRespectLeft = this._widget.userData.petRespectLeft - 1;
        }
        this.updateRespectButton();
        actionType = RoomWidgetUserActionMessage.RESPECT_PET;
        break;
      case "btn_pettreat":
        actionType = RoomWidgetUserActionMessage.TREAT_PET;
        break;
      default:
        break;
    }
    if (actionType != null) {
      if (actionType === RoomWidgetFurniActionMessage.MOVE || actionType === RoomWidgetFurniActionMessage.ROTATE) {
        let value = this._petData.getValue(this._currentPetId) ?? null;
        if (value != null) {
          message = new RoomWidgetFurniActionMessage(
            actionType,
            value.roomIndex,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
            -1,
            null,
          );
        }
      } else {
        let petId = this._petData.getValue(this._currentPetId)?.id ?? this._currentPetId;
        message = new RoomWidgetUserActionMessage(actionType, petId);
      }
      if (message != null) {
        this._widget?.messageListener?.processWidgetMessage(message);
      }
    }
    this.updateWindow();
  }, "onButtonClicked");
  onClose = __name((event) => {
    this._widget?.close();
  }, "onClose");
  updateRespectButton() {
    let petRespectLeft = this._widget?.userData?.petRespectLeft ?? 0;
    this._widget?.localizations?.registerParameter("infostand.button.petrespect", "count", String(petRespectLeft));
    this.showButton("petrespect", petRespectLeft > 0);
  }
  showButton(name, visible) {
    let button = this._buttonsContainer?.getChildByName(name) ?? null;
    if (button != null) {
      button.visible = visible;
      this.arrangeButtons();
    }
  }
  onButtonResized = __name((event) => {
    let window = event.window;
    if (window == null) return;
    let parent = window.parent;
    if (parent != null && parent.tags.indexOf("CMD_BUTTON_REGION") > -1) {
      parent.width = window.width;
    }
  }, "onButtonResized");
  arrangeButtons() {
    if (this._buttonsContainer == null) return;
    let BUTTONS_MAX_WIDTH = InfoStandPetView.BUTTONS_MAX_WIDTH;
    this._buttonsContainer.width = BUTTONS_MAX_WIDTH;
    let regions = [];
    this._buttonsContainer.groupChildrenWithTag("CMD_BUTTON_REGION", regions, -1);
    let offsetX = BUTTONS_MAX_WIDTH;
    let offsetY = 0;
    for (let region of regions)
      if (region.visible) {
        if (offsetX - region.width < 0) {
          offsetX = BUTTONS_MAX_WIDTH;
          offsetY += InfoStandPetView.BUTTON_HEIGHT + InfoStandPetView.BUTTON_MARGIN;
        }
        region.x = offsetX - region.width;
        region.y = offsetY;
        offsetX = region.x - InfoStandPetView.BUTTON_MARGIN;
      }
    this._buttonsContainer.height = offsetY + InfoStandPetView.BUTTON_HEIGHT;
    this.updateWindow();
  }
  getSkillLevelIndex(level, skillTresholds) {
    let skillLevelIndex = 0;
    for (let treshold of skillTresholds)
      if (treshold > 0 && level >= treshold) {
        skillLevelIndex++;
      }
    return skillLevelIndex;
  }
  getLowerSkillTreshold(level, skillTresholds) {
    let lowerTreshold = 0;
    for (let treshold of skillTresholds)
      if (treshold <= level) lowerTreshold = treshold;
      else break;
    return lowerTreshold;
  }
  getUpperSkillTreshold(level, skillTresholds) {
    let lowerSkillTreshold = this.getLowerSkillTreshold(level, skillTresholds);
    let index = skillTresholds.indexOf(lowerSkillTreshold);
    let upperTreshold = lowerSkillTreshold;
    if (index < skillTresholds.length - 1) {
      upperTreshold = skillTresholds[index + 1];
    }
    return upperTreshold;
  }
  showRarityItem(isRare, infoStandPetData) {
    let rarityItemOverlayWidget = this._infostandElementList
      ?.getListItemByName("status_container")
      ?.findChildByName("rarity_item_overlay_widget");
    let widget = rarityItemOverlayWidget?.widget;
    if (!(rarityItemOverlayWidget == null || widget == null)) {
      rarityItemOverlayWidget.visible = isRare;
      widget.rarityLevel = infoStandPetData.rarityLevel;
    }
  }
  createPercentageBar(value, maxValue, contentColor, highlightColor) {
    maxValue = Math.max(maxValue, 1);
    value = Math.max(value, 0);
    if (value > maxValue) {
      value = maxValue;
    }
    let ratio = value / maxValue;
    let borderWidth = 1;
    let bitmapData = new BitmapData(InfoStandPetView.STATUS_BAR_WIDTH, InfoStandPetView.STATUS_BAR_HEIGHT, false);
    bitmapData.fillRect(
      new FlashRectangle(0, 0, bitmapData.width, bitmapData.height),
      InfoStandPetView.STATUS_BAR_BORDER_COLOR,
    );
    let flashRectangle = new FlashRectangle(
      borderWidth,
      borderWidth,
      bitmapData.width - borderWidth * 2,
      bitmapData.height - borderWidth * 2,
    );
    bitmapData.fillRect(flashRectangle, InfoStandPetView.STATUS_BAR_BG_COLOR);
    let contentRectangle = new FlashRectangle(
      borderWidth,
      borderWidth + InfoStandPetView.STATUS_BAR_HIGHLIGHT_HEIGHT,
      bitmapData.width - borderWidth * 2,
      bitmapData.height - borderWidth * 2 - InfoStandPetView.STATUS_BAR_HIGHLIGHT_HEIGHT,
    );
    contentRectangle.width = ratio * contentRectangle.width;
    bitmapData.fillRect(contentRectangle, contentColor);
    let highlightRectangle = new FlashRectangle(
      borderWidth,
      borderWidth,
      bitmapData.width - borderWidth * 2,
      InfoStandPetView.STATUS_BAR_HIGHLIGHT_HEIGHT,
    );
    highlightRectangle.width = ratio * highlightRectangle.width;
    bitmapData.fillRect(highlightRectangle, highlightColor);
    return bitmapData;
  }
};
