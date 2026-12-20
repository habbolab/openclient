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
  constructor(widget, t) {
    this._widget = widget;
    this.createWindow(t);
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
  updateImage(e, image) {
    if (this._currentPetId === e) {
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
      let d = InfoStandTimeFormatter.formatSeconds(infoStandPetData.remainingWellBeingSeconds);
      this.updateStateElement(
        InfoStandPetView.STATE_WELLBEING,
        infoStandPetData.remainingWellBeingSeconds,
        infoStandPetData.maxWellBeingSeconds,
        InfoStandPetView.STATUS_BAR_WELLBEING_CONTENT_COLOR,
        InfoStandPetView.STATUS_BAR_WELLBEING_HIGHLIGHT_COLOR,
        d,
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
    let o =
      !playTestMode &&
      (roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
        infoStandPetData.isOwnPet ||
        isAnyRoomController);
    this.showButton(
      "rename",
      infoStandPetData.isOwnPet && (infoStandPetData.type !== PetTypeEnum.MONSTERPLANT || !infoStandPetData.canRevive),
    );
    this.showButton("move", o && infoStandPetData.type === PetTypeEnum.MONSTERPLANT);
    this.showButton("rotate", o && infoStandPetData.type === PetTypeEnum.MONSTERPLANT);
    this.updateWindow();
    this._currentPetId = infoStandPetData.id;
    this._petData.remove(infoStandPetData.id);
    this._petData.add(infoStandPetData.id, infoStandPetData);
    if (this._petCommandTool?.isVisible() && infoStandPetData.isOwnPet) {
      let lowerSkillTreshold = this.getLowerSkillTreshold(infoStandPetData.level, infoStandPetData.skillTresholds);
      let c = infoStandPetData.experience / infoStandPetData.experienceMax;
      this._petCommandTool.showCommandToolForPet(
        infoStandPetData.id,
        infoStandPetData.name,
        infoStandPetData.image,
        infoStandPetData.type,
        infoStandPetData.level - lowerSkillTreshold,
        c,
        this.getUpperSkillTreshold(infoStandPetData.level, infoStandPetData.skillTresholds) - lowerSkillTreshold,
        infoStandPetData.skillTresholds,
      );
    }
  }
  getCurrentPetId() {
    return this._currentPetId;
  }
  updateEnabledTrainingCommands(e, commandConfiguration) {
    this._petCommandTool?.setEnabledCommands(e, commandConfiguration);
  }
  openTrainView() {
    if (this._petCommandTool == null) {
      this._petCommandTool = new PetCommandTool(this._widget);
    }
    let value = this._petData.getValue(this._currentPetId) ?? null;
    if (value == null) return;
    this._petCommandTool.showWindow(true);
    let lowerSkillTreshold = this.getLowerSkillTreshold(value.level, value.skillTresholds);
    let r = value.experience / value.experienceMax;
    this._petCommandTool.showCommandToolForPet(
      value.id,
      value.name,
      value.image,
      value.type,
      value.level - lowerSkillTreshold,
      r,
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
  setRarityLevel(e, t) {
    let r = [PetTypeEnum.MONSTERPLANT, PetTypeEnum.GNOME];
    let a = t !== PetTypeEnum.MONSTERPLANT ? "default" : "monsterplant";
    let listItemByName = this.getStatusContainer(a)?.getListItemByName("status_rarity_level");
    if (listItemByName != null) {
      listItemByName.visible = r.indexOf(t) > -1;
      this._widget?.localizations?.registerParameter(
        "infostand.pet.text.raritylevel",
        "level",
        this._widget?.localizations?.getLocalization(`infostand.pet.raritylevel.${e}`) ?? "",
      );
      this.updateWindow();
    }
  }
  getBreedLocalizationKey(e, t) {
    return `pet.breed.${e}.${t}`;
  }
  createWindow(e) {
    let assetByName = this._widget?.assets?.getAssetByName("pet_view");
    this._window = this._widget?.windowManager?.buildFromXML(assetByName?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = e;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this._buttonsContainer = this._window.getListItemByName("button_list");
    if (this._buttonsContainer == null) return;
    let a = [];
    this._buttonsContainer.groupChildrenWithTag("CMD_BUTTON", a, -1);
    for (let o of a) o.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    let childByName = this._buttonsContainer.findChildByName("btn_rename");
    if (childByName != null) {
      childByName.caption =
        this._widget?.localizations?.getLocalization("infostand.pet.rename.title", "Rename pet") ?? "Rename pet";
    }
    this.setElementBitmapAsset("petrespect_icon", "icon_petrespect");
    this.setElementBitmapAsset("status_happiness_icon", "icon_pet_happiness");
    this.setElementBitmapAsset("status_experience_icon", "icon_pet_experience");
    this.setElementBitmapAsset("status_energy_icon", "icon_pet_energy");
    this.setElementBitmapAsset("skill_level_indicator", "pet_skill_level_0");
    this.setElementBitmapAsset("status_wellbeing_icon", "icon_pet_wellbeing");
    for (let o of a) {
      if (o.parent != null) {
        o.parent.width = o.width;
      }
      o.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onButtonResized);
    }
  }
  setElementBitmapAsset(e, t) {
    let childByName = this._border?.findChildByName(e);
    let content = this._widget?.assets?.getAssetByName(t)?.content;
    if (childByName != null && content != null) {
      childByName.bitmap = content.clone();
    }
  }
  set name(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("name_text");
    if (listItemByName != null) {
      listItemByName.text = e;
      listItemByName.visible = true;
    }
  }
  set image(bitmapData) {
    let childByName = this._infostandElementList?.getListItemByName("image_container")?.findChildByName("avatar_image");
    if (bitmapData == null || childByName == null) return;
    let bitmapData2 = new BitmapData(childByName.width, childByName.height, true, 0);
    let flashPoint = new FlashPoint(
      Math.round((childByName.width - bitmapData.width) / 2),
      Math.round((childByName.height - bitmapData.height) / 2),
    );
    bitmapData2.copyPixels(bitmapData, bitmapData.rect, flashPoint);
    childByName.bitmap = bitmapData2;
    childByName.invalidate();
    this.updateWindow();
  }
  setLevelText(e, t, r = true) {
    let childByName = this._infostandElementList?.getListItemByName("image_container")?.findChildByName("level_text");
    if (childByName != null) {
      childByName.visible = r;
      this._widget?.localizations?.registerParameter("pet.level", "level", String(e));
      this._widget?.localizations?.registerParameter("pet.level", "maxlevel", String(t));
      this.updateWindow();
    }
  }
  setSpecialSkillLevel(e, t, r) {
    let listItemByName = this._infostandElementList?.getListItemByName("image_container");
    let childByName = listItemByName?.findChildByName("status_skill_text");
    if (listItemByName == null || childByName == null) return;
    let o = (this._widget?.config?.getBoolean("pet.enhancements.enabled") ?? false) && r === 15;
    childByName.visible = o;
    let childByName2 = listItemByName.findChildByName("status_skill_text");
    if (childByName2 != null) {
      childByName2.caption = `\${infostand.pet.text.skill.${r}}`;
    }
    let childByName3 = listItemByName.findChildByName("skill_level_indicator");
    if (childByName3 != null) {
      childByName3.visible = o;
      let skillLevelIndex = this.getSkillLevelIndex(e, t);
      let content = this._widget?.assets?.getAssetByName(`pet_skill_level_${skillLevelIndex}`)?.content;
      if (content != null) {
        childByName3.bitmap = content.clone();
      }
    }
    this.updateWindow();
  }
  set ownerName(e) {
    this._widget?.localizations?.registerParameter("infostand.text.petowner", "name", e);
    this.updateWindow();
  }
  set breedText(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("breed_text");
    if (listItemByName != null) {
      listItemByName.text = e;
      this.updateWindow();
    }
  }
  set ageText(e) {
    if (this._infostandElementList?.getListItemByName("age_text") != null) {
      this._widget?.localizations?.registerParameter("pet.age", "age", String(e));
      this.updateWindow();
    }
  }
  updatePetRespect(e, t) {
    this._widget?.localizations?.registerParameter("infostand.text.petrespect", "count", String(e));
    let listItemByName = this._infostandElementList?.getListItemByName("petrespect_container");
    let childByName = listItemByName?.findChildByName("petrespect_text");
    let childByName2 = listItemByName?.findChildByName("petrespect_icon");
    if (!(childByName == null || childByName2 == null)) {
      childByName.visible = t;
      childByName2.visible = t;
      childByName2.x = childByName.x + childByName.width + 2;
      this.updateWindow();
    }
  }
  showStatusContainer(e, t) {
    let statusContainer = this.getStatusContainer(e);
    if (statusContainer != null) {
      statusContainer.visible = t;
    }
  }
  getStatusContainer(e) {
    return this._infostandElementList?.getListItemByName("status_container")?.findChildByName(`status_item_list_${e}`);
  }
  updateStateWidget(e, t) {
    let listItemByName = this._infostandElementList?.getListItemByName("status_container");
    let childByName = listItemByName?.findChildByName(`${e}_status_widget`);
    let widget = childByName?.widget;
    if (!(listItemByName == null || widget == null))
      switch (e) {
        case InfoStandPetView.STATE_GROWTH: {
          let o = widget;
          o.seconds = t;
          let d = t > 0;
          let c = childByName?.visible !== d;
          if (childByName != null) {
            childByName.visible = d;
          }
          let childByName2 = listItemByName.findChildByName(`${e}_status_text`);
          if (childByName2 != null) {
            childByName2.visible = d;
          }
          if (c) {
            listItemByName.findChildByName("status_item_list_monsterplant")?.arrangeListItems();
          }
          break;
        }
        default:
          break;
      }
  }
  updateStateElement(e, t, r, a, s, o = null) {
    let listItemByName = this._infostandElementList?.getListItemByName("status_container");
    if (listItemByName == null) return;
    let childByName = listItemByName.findChildByName(`status_${e}_value_text`);
    if (childByName != null) {
      childByName.text = o ?? `${t}/${r}`;
    }
    let childByName2 = listItemByName.findChildByName(`status_${e}_bitmap`);
    if (childByName2 != null) {
      let percentageBar = this.createPercentageBar(t, r, a, s);
      childByName2.bitmap = percentageBar;
      childByName2.width = percentageBar.width;
      childByName2.height = percentageBar.height;
      childByName2.invalidate();
    }
    this.updateWindow();
  }
  onButtonClicked = __name((e) => {
    let target = e.target;
    if (target == null) return;
    let r = null;
    let a = null;
    switch (target.name) {
      case "btn_rename":
        this._widget?.openPetRename();
        break;
      case "btn_move":
        a = RoomWidgetFurniActionMessage.MOVE;
        break;
      case "btn_rotate":
        a = RoomWidgetFurniActionMessage.ROTATE;
        break;
      case "btn_pick":
      case "btn_kick":
        a = RoomWidgetUserActionMessage.PICK_UP_PET;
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
        a = RoomWidgetUserActionMessage.RESPECT_PET;
        break;
      case "btn_pettreat":
        a = RoomWidgetUserActionMessage.TREAT_PET;
        break;
      default:
        break;
    }
    if (a != null) {
      if (a === RoomWidgetFurniActionMessage.MOVE || a === RoomWidgetFurniActionMessage.ROTATE) {
        let value = this._petData.getValue(this._currentPetId) ?? null;
        if (value != null) {
          r = new RoomWidgetFurniActionMessage(
            a,
            value.roomIndex,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
            -1,
            null,
          );
        }
      } else {
        let s = this._petData.getValue(this._currentPetId)?.id ?? this._currentPetId;
        r = new RoomWidgetUserActionMessage(a, s);
      }
      if (r != null) {
        this._widget?.messageListener?.processWidgetMessage(r);
      }
    }
    this.updateWindow();
  }, "onButtonClicked");
  onClose = __name((e) => {
    this._widget?.close();
  }, "onClose");
  updateRespectButton() {
    let petRespectLeft = this._widget?.userData?.petRespectLeft ?? 0;
    this._widget?.localizations?.registerParameter("infostand.button.petrespect", "count", String(petRespectLeft));
    this.showButton("petrespect", petRespectLeft > 0);
  }
  showButton(e, t) {
    let childByName = this._buttonsContainer?.getChildByName(e) ?? null;
    if (childByName != null) {
      childByName.visible = t;
      this.arrangeButtons();
    }
  }
  onButtonResized = __name((e) => {
    let window = e.window;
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
    let t = [];
    this._buttonsContainer.groupChildrenWithTag("CMD_BUTTON_REGION", t, -1);
    let r = BUTTONS_MAX_WIDTH;
    let a = 0;
    for (let s of t)
      if (s.visible) {
        if (r - s.width < 0) {
          r = BUTTONS_MAX_WIDTH;
          a += InfoStandPetView.BUTTON_HEIGHT + InfoStandPetView.BUTTON_MARGIN;
        }
        s.x = r - s.width;
        s.y = a;
        r = s.x - InfoStandPetView.BUTTON_MARGIN;
      }
    this._buttonsContainer.height = a + InfoStandPetView.BUTTON_HEIGHT;
    this.updateWindow();
  }
  getSkillLevelIndex(e, t) {
    let r = 0;
    for (let a of t)
      if (a > 0 && e >= a) {
        r++;
      }
    return r;
  }
  getLowerSkillTreshold(e, t) {
    let r = 0;
    for (let a of t)
      if (a <= e) r = a;
      else break;
    return r;
  }
  getUpperSkillTreshold(e, t) {
    let lowerSkillTreshold = this.getLowerSkillTreshold(e, t);
    let index = t.indexOf(lowerSkillTreshold);
    let s = lowerSkillTreshold;
    if (index < t.length - 1) {
      s = t[index + 1];
    }
    return s;
  }
  showRarityItem(e, infoStandPetData) {
    let childByName = this._infostandElementList
      ?.getListItemByName("status_container")
      ?.findChildByName("rarity_item_overlay_widget");
    let widget = childByName?.widget;
    if (!(childByName == null || widget == null)) {
      childByName.visible = e;
      widget.rarityLevel = infoStandPetData.rarityLevel;
    }
  }
  createPercentageBar(e, t, r, a) {
    t = Math.max(t, 1);
    e = Math.max(e, 0);
    if (e > t) {
      e = t;
    }
    let s = e / t;
    let o = 1;
    let bitmapData = new BitmapData(InfoStandPetView.STATUS_BAR_WIDTH, InfoStandPetView.STATUS_BAR_HEIGHT, false);
    bitmapData.fillRect(
      new FlashRectangle(0, 0, bitmapData.width, bitmapData.height),
      InfoStandPetView.STATUS_BAR_BORDER_COLOR,
    );
    let flashRectangle = new FlashRectangle(o, o, bitmapData.width - o * 2, bitmapData.height - o * 2);
    bitmapData.fillRect(flashRectangle, InfoStandPetView.STATUS_BAR_BG_COLOR);
    let flashRectangle2 = new FlashRectangle(
      o,
      o + InfoStandPetView.STATUS_BAR_HIGHLIGHT_HEIGHT,
      bitmapData.width - o * 2,
      bitmapData.height - o * 2 - InfoStandPetView.STATUS_BAR_HIGHLIGHT_HEIGHT,
    );
    flashRectangle2.width = s * flashRectangle2.width;
    bitmapData.fillRect(flashRectangle2, r);
    let flashRectangle3 = new FlashRectangle(
      o,
      o,
      bitmapData.width - o * 2,
      InfoStandPetView.STATUS_BAR_HIGHLIGHT_HEIGHT,
    );
    flashRectangle3.width = s * flashRectangle3.width;
    bitmapData.fillRect(flashRectangle3, a);
    return bitmapData;
  }
};
