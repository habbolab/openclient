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
  constructor(e, t) {
    this._widget = e;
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
  updateImage(e, t) {
    if (this._currentPetId === e) {
      this.image = t;
      this.updateWindow();
      this.updatePetCommandToolImage(t);
    }
  }
  update(e) {
    this.name = e.name;
    this.image = e.image;
    this.ownerName = e.ownerName;
    this.breedText =
      this._widget?.localizations?.getLocalization(this.getBreedLocalizationKey(e.type, e.breedId)) ?? "";
    this.updatePetRespect(e.petRespect, e.type !== PetTypeEnum.MONSTERPLANT);
    this.ageText = e.age;
    this.setLevelText(e.level, e.levelMax, e.type !== PetTypeEnum.MONSTERPLANT);
    this.setSpecialSkillLevel(e.level, e.skillTresholds, e.type);
    this.setRarityLevel(e.rarityLevel, e.type);
    if (e.type === PetTypeEnum.MONSTERPLANT) {
      this.showStatusContainer("default", false);
      this.showStatusContainer("monsterplant", true);
      let d = InfoStandTimeFormatter.formatSeconds(e.remainingWellBeingSeconds);
      this.updateStateElement(
        InfoStandPetView.STATE_WELLBEING,
        e.remainingWellBeingSeconds,
        e.maxWellBeingSeconds,
        InfoStandPetView.STATUS_BAR_WELLBEING_CONTENT_COLOR,
        InfoStandPetView.STATUS_BAR_WELLBEING_HIGHLIGHT_COLOR,
        d,
      );
      this.updateStateWidget(InfoStandPetView.STATE_GROWTH, e.remainingGrowingSeconds);
      this.showButton("petrespect", false);
      if (e.energy > 0) {
        let c = e.energy;
        let f = e.energyMax;
        this.showButton("pettreat", c / f < 0.98);
      } else this.showButton("pettreat", false);
      this.showButton("train", false);
      this.showButton("buy_food", false);
      this.showButton("kick", false);
      this.showButton("pick", e.canRemovePet);
      this.showRarityItem(e.rarityLevel >= 0, e);
    } else {
      this.showStatusContainer("default", true);
      this.showStatusContainer("monsterplant", false);
      this.showButton("petrespect", true);
      this.showButton("pettreat", false);
      this.showButton("train", e.isOwnPet);
      this.showButton("pick", e.isOwnPet);
      this.showButton("buy_food", true);
      this.showButton("kick", e.canRemovePet);
      this.updateStateElement(
        InfoStandPetView.STATE_HAPPINESS,
        e.nutrition,
        e.nutritionMax,
        InfoStandPetView.STATUS_BAR_HAPPINESS_CONTENT_COLOR,
        InfoStandPetView.STATUS_BAR_HAPPINESS_HIGHLIGHT_COLOR,
      );
      this.updateStateElement(
        InfoStandPetView.STATE_EXPERIENCE,
        e.experience,
        e.experienceMax,
        InfoStandPetView.STATUS_BAR_EXPERIENCE_CONTENT_COLOR,
        InfoStandPetView.STATUS_BAR_EXPERIENCE_HIGHLIGHT_COLOR,
      );
      this.updateStateElement(
        InfoStandPetView.STATE_ENERGY,
        e.energy,
        e.energyMax,
        InfoStandPetView.STATUS_BAR_ENERGY_CONTENT_COLOR,
        InfoStandPetView.STATUS_BAR_ENERGY_HIGHLIGHT_COLOR,
      );
      this.updateRespectButton();
    }
    let t = this._widget?.handlerContainer?.roomSession ?? null;
    let r = t?.playTestMode ?? false;
    let a = t?.roomControllerLevel ?? 0;
    let s = this._widget?.handlerContainer?.sessionDataManager?.isAnyRoomController ?? false;
    let o = !r && (a >= RoomControllerLevelEnum.ROOM_CONTROLLER || e.isOwnPet || s);
    this.showButton("rename", e.isOwnPet && (e.type !== PetTypeEnum.MONSTERPLANT || !e.canRevive));
    this.showButton("move", o && e.type === PetTypeEnum.MONSTERPLANT);
    this.showButton("rotate", o && e.type === PetTypeEnum.MONSTERPLANT);
    this.updateWindow();
    this._currentPetId = e.id;
    this._petData.remove(e.id);
    this._petData.add(e.id, e);
    if (this._petCommandTool?.isVisible() && e.isOwnPet) {
      let d = this.getLowerSkillTreshold(e.level, e.skillTresholds);
      let c = e.experience / e.experienceMax;
      this._petCommandTool.showCommandToolForPet(
        e.id,
        e.name,
        e.image,
        e.type,
        e.level - d,
        c,
        this.getUpperSkillTreshold(e.level, e.skillTresholds) - d,
        e.skillTresholds,
      );
    }
  }
  getCurrentPetId() {
    return this._currentPetId;
  }
  updateEnabledTrainingCommands(e, t) {
    this._petCommandTool?.setEnabledCommands(e, t);
  }
  openTrainView() {
    if (this._petCommandTool == null) {
      this._petCommandTool = new PetCommandTool(this._widget);
    }
    let e = this._petData.getValue(this._currentPetId) ?? null;
    if (e == null) return;
    this._petCommandTool.showWindow(true);
    let t = this.getLowerSkillTreshold(e.level, e.skillTresholds);
    let r = e.experience / e.experienceMax;
    this._petCommandTool.showCommandToolForPet(
      e.id,
      e.name,
      e.image,
      e.type,
      e.level - t,
      r,
      this.getUpperSkillTreshold(e.level, e.skillTresholds) - t,
      e.skillTresholds,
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
  updatePetCommandToolImage(e) {
    this._petCommandTool?.updatePetImage(e);
  }
  setRarityLevel(e, t) {
    let r = [PetTypeEnum.MONSTERPLANT, PetTypeEnum.GNOME];
    let a = t !== PetTypeEnum.MONSTERPLANT ? "default" : "monsterplant";
    let o = this.getStatusContainer(a)?.getListItemByName("status_rarity_level");
    if (o != null) {
      o.visible = r.indexOf(t) > -1;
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
    let t = this._widget?.assets?.getAssetByName("pet_view");
    this._window = this._widget?.windowManager?.buildFromXML(t?.content);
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
    let s = this._buttonsContainer.findChildByName("btn_rename");
    if (s != null) {
      s.caption =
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
    let r = this._border?.findChildByName(e);
    let s = this._widget?.assets?.getAssetByName(t)?.content;
    if (r != null && s != null) {
      r.bitmap = s.clone();
    }
  }
  set name(e) {
    let t = this._infostandElementList?.getListItemByName("name_text");
    if (t != null) {
      t.text = e;
      t.visible = true;
    }
  }
  set image(e) {
    let r = this._infostandElementList?.getListItemByName("image_container")?.findChildByName("avatar_image");
    if (e == null || r == null) return;
    let a = new BitmapData(r.width, r.height, true, 0);
    let s = new FlashPoint(Math.round((r.width - e.width) / 2), Math.round((r.height - e.height) / 2));
    a.copyPixels(e, e.rect, s);
    r.bitmap = a;
    r.invalidate();
    this.updateWindow();
  }
  setLevelText(e, t, r = true) {
    let s = this._infostandElementList?.getListItemByName("image_container")?.findChildByName("level_text");
    if (s != null) {
      s.visible = r;
      this._widget?.localizations?.registerParameter("pet.level", "level", String(e));
      this._widget?.localizations?.registerParameter("pet.level", "maxlevel", String(t));
      this.updateWindow();
    }
  }
  setSpecialSkillLevel(e, t, r) {
    let a = this._infostandElementList?.getListItemByName("image_container");
    let s = a?.findChildByName("status_skill_text");
    if (a == null || s == null) return;
    let o = (this._widget?.config?.getBoolean("pet.enhancements.enabled") ?? false) && r === 15;
    s.visible = o;
    let d = a.findChildByName("status_skill_text");
    if (d != null) {
      d.caption = `\${infostand.pet.text.skill.${r}}`;
    }
    let c = a.findChildByName("skill_level_indicator");
    if (c != null) {
      c.visible = o;
      let f = this.getSkillLevelIndex(e, t);
      let b = this._widget?.assets?.getAssetByName(`pet_skill_level_${f}`)?.content;
      if (b != null) {
        c.bitmap = b.clone();
      }
    }
    this.updateWindow();
  }
  set ownerName(e) {
    this._widget?.localizations?.registerParameter("infostand.text.petowner", "name", e);
    this.updateWindow();
  }
  set breedText(e) {
    let t = this._infostandElementList?.getListItemByName("breed_text");
    if (t != null) {
      t.text = e;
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
    let r = this._infostandElementList?.getListItemByName("petrespect_container");
    let a = r?.findChildByName("petrespect_text");
    let s = r?.findChildByName("petrespect_icon");
    if (!(a == null || s == null)) {
      a.visible = t;
      s.visible = t;
      s.x = a.x + a.width + 2;
      this.updateWindow();
    }
  }
  showStatusContainer(e, t) {
    let r = this.getStatusContainer(e);
    if (r != null) {
      r.visible = t;
    }
  }
  getStatusContainer(e) {
    return this._infostandElementList?.getListItemByName("status_container")?.findChildByName(`status_item_list_${e}`);
  }
  updateStateWidget(e, t) {
    let r = this._infostandElementList?.getListItemByName("status_container");
    let a = r?.findChildByName(`${e}_status_widget`);
    let s = a?.widget;
    if (!(r == null || s == null))
      switch (e) {
        case InfoStandPetView.STATE_GROWTH: {
          let o = s;
          o.seconds = t;
          let d = t > 0;
          let c = a?.visible !== d;
          if (a != null) {
            a.visible = d;
          }
          let f = r.findChildByName(`${e}_status_text`);
          if (f != null) {
            f.visible = d;
          }
          if (c) {
            r.findChildByName("status_item_list_monsterplant")?.arrangeListItems();
          }
          break;
        }
        default:
          break;
      }
  }
  updateStateElement(e, t, r, a, s, o = null) {
    let d = this._infostandElementList?.getListItemByName("status_container");
    if (d == null) return;
    let c = d.findChildByName(`status_${e}_value_text`);
    if (c != null) {
      c.text = o ?? `${t}/${r}`;
    }
    let f = d.findChildByName(`status_${e}_bitmap`);
    if (f != null) {
      let l = this.createPercentageBar(t, r, a, s);
      f.bitmap = l;
      f.width = l.width;
      f.height = l.height;
      f.invalidate();
    }
    this.updateWindow();
  }
  onButtonClicked = __name((e) => {
    let t = e.target;
    if (t == null) return;
    let r = null;
    let a = null;
    switch (t.name) {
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
        let s = this._petData.getValue(this._currentPetId) ?? null;
        if (s != null) {
          r = new RoomWidgetFurniActionMessage(a, s.roomIndex, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER, -1, null);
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
    let e = this._widget?.userData?.petRespectLeft ?? 0;
    this._widget?.localizations?.registerParameter("infostand.button.petrespect", "count", String(e));
    this.showButton("petrespect", e > 0);
  }
  showButton(e, t) {
    let r = this._buttonsContainer?.getChildByName(e) ?? null;
    if (r != null) {
      r.visible = t;
      this.arrangeButtons();
    }
  }
  onButtonResized = __name((e) => {
    let t = e.window;
    if (t == null) return;
    let r = t.parent;
    if (r != null && r.tags.indexOf("CMD_BUTTON_REGION") > -1) {
      r.width = t.width;
    }
  }, "onButtonResized");
  arrangeButtons() {
    if (this._buttonsContainer == null) return;
    let e = InfoStandPetView.BUTTONS_MAX_WIDTH;
    this._buttonsContainer.width = e;
    let t = [];
    this._buttonsContainer.groupChildrenWithTag("CMD_BUTTON_REGION", t, -1);
    let r = e;
    let a = 0;
    for (let s of t)
      if (s.visible) {
        if (r - s.width < 0) {
          r = e;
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
    let r = this.getLowerSkillTreshold(e, t);
    let a = t.indexOf(r);
    let s = r;
    if (a < t.length - 1) {
      s = t[a + 1];
    }
    return s;
  }
  showRarityItem(e, t) {
    let a = this._infostandElementList
      ?.getListItemByName("status_container")
      ?.findChildByName("rarity_item_overlay_widget");
    let s = a?.widget;
    if (!(a == null || s == null)) {
      a.visible = e;
      s.rarityLevel = t.rarityLevel;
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
    let d = new BitmapData(InfoStandPetView.STATUS_BAR_WIDTH, InfoStandPetView.STATUS_BAR_HEIGHT, false);
    d.fillRect(new FlashRectangle(0, 0, d.width, d.height), InfoStandPetView.STATUS_BAR_BORDER_COLOR);
    let c = new FlashRectangle(o, o, d.width - o * 2, d.height - o * 2);
    d.fillRect(c, InfoStandPetView.STATUS_BAR_BG_COLOR);
    let f = new FlashRectangle(
      o,
      o + InfoStandPetView.STATUS_BAR_HIGHLIGHT_HEIGHT,
      d.width - o * 2,
      d.height - o * 2 - InfoStandPetView.STATUS_BAR_HIGHLIGHT_HEIGHT,
    );
    f.width = s * f.width;
    d.fillRect(f, r);
    let l = new FlashRectangle(o, o, d.width - o * 2, InfoStandPetView.STATUS_BAR_HIGHLIGHT_HEIGHT);
    l.width = s * l.width;
    d.fillRect(l, a);
    return d;
  }
};
