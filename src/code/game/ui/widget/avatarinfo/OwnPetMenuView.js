var OwnPetMenuView = class OwnPetMenuView extends AvatarContextInfoButtonView {
  static {
    __name(this, "OwnPetMenuView");
  }
  static MODE_NORMAL = 0;
  static MODE_SADDLED_UP = 1;
  static MODE_RIDING = 2;
  static MODE_MONSTERPLANT = 3;
  _data = null;
  _mode = OwnPetMenuView.MODE_NORMAL;
  _saddleFurnitureData = null;
  _monsterPlantRevivalFurnitureData = null;
  constructor(e) {
    super(e);
    this._fadeAfterDelay = false;
  }
  dispose() {
    this._data = null;
    this._saddleFurnitureData = null;
    this._monsterPlantRevivalFurnitureData = null;
    super.dispose();
  }
  static setup(e, t, r, a, s, o = false) {
    e._data = o instanceof PetInfoData ? o : null;
    let d = e.widget?.hasFreeSaddle ?? false;
    let c = e.widget?.isRiding ?? false;
    if (e.widget?.isMonsterPlant()) {
      e._mode = OwnPetMenuView.MODE_MONSTERPLANT;
    } else {
      if (d && !c) {
        e._mode = OwnPetMenuView.MODE_SADDLED_UP;
      } else {
        if (c) {
          e._mode = OwnPetMenuView.MODE_RIDING;
        } else {
          e._mode = OwnPetMenuView.MODE_NORMAL;
        }
      }
    }
    AvatarContextInfoButtonView.setup(e, t, r, a, s, false);
  }
  updateWindow() {
    let e = this.widget;
    if (!(e == null || e.assets == null || e.windowManager == null)) {
      if (this.isMinimized) {
        this.activeView = this.getMinimizedView();
        return;
      }
      if (this._window == null) {
        let t = e.assets.getAssetByName("own_pet_menu")?.content ?? null;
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
      this.activeView = this._window;
      this.updateButtons();
    }
  }
  updateButtons() {
    let e = this.widget;
    let t = this._data;
    if (!(this._window == null || t == null || this._buttons == null || e == null)) {
      this._buttons.autoArrangeItems = false;
      for (let r = 0; r < this._buttons.numListItems; r++) {
        let a = this._buttons.getListItemAt(r);
        if (a != null) {
          a.visible = false;
        }
      }
      switch (((this._saddleFurnitureData = null), this._mode)) {
        case OwnPetMenuView.MODE_NORMAL:
          this.showButton("respect", t.petRespectLeft > 0);
          this.showButton("train");
          this.showButton("pick_up");
          if (t.petType === PetTypeEnum.HORSE) {
            this._saddleFurnitureData = this.findFurnitureData(FurniCategory.PET_SADDLE, PetTypeEnum.HORSE);
            if (this._saddleFurnitureData != null) {
              this.showButton("buy_saddle");
            }
          }
          if ((e.configuration?.getBoolean("nest.breeding.bear.enabled") ?? false) && t.petType === PetTypeEnum.BEAR) {
            this.showButton("breed");
          }
          if (
            (e.configuration?.getBoolean("nest.breeding.terrier.enabled") ?? false) &&
            t.petType === PetTypeEnum.TERRIER
          ) {
            this.showButton("breed");
          }
          if ((e.configuration?.getBoolean("nest.breeding.cat.enabled") ?? false) && t.petType === PetTypeEnum.CAT) {
            this.showButton("breed");
          }
          if ((e.configuration?.getBoolean("nest.breeding.dog.enabled") ?? false) && t.petType === PetTypeEnum.DOG) {
            this.showButton("breed");
          }
          if ((e.configuration?.getBoolean("nest.breeding.pig.enabled") ?? false) && t.petType === PetTypeEnum.PIG) {
            this.showButton("breed");
          }
          break;
        case OwnPetMenuView.MODE_SADDLED_UP:
          this.showButton("mount");
          if (e.configuration?.getBoolean("sharedhorseriding.enabled") ?? false) {
            this.showButton("toggle_riding_permission");
            this.enableCheckbox("toggle_riding_permission", t.accessRights === PetAccessRightsEnum.PET_ACCESS_EVERYONE);
          }
          this.showButton("respect", t.petRespectLeft > 0);
          this.showButton("train");
          this.showButton("pick_up");
          this.showButton("saddle_off");
          break;
        case OwnPetMenuView.MODE_RIDING:
          this.showButton("dismount");
          this.showButton("respect", t.petRespectLeft > 0);
          break;
        case OwnPetMenuView.MODE_MONSTERPLANT:
          this.showButton("pick_up");
          if (t.canRevive) {
            this._monsterPlantRevivalFurnitureData = this.findFurnitureData(
              FurniCategory.MONSTERPLANT_REVIVAL,
              PetTypeEnum.MONSTERPLANT,
            );
            this.showButton("revive");
            if (
              (e.configuration?.getBoolean("monsterplants.composting.enabled") ?? false) &&
              (e.handler?.container?.roomSession?.isRoomOwner ?? false)
            ) {
              this.showButton("compost");
            }
          } else {
            let r = Number(t.energy);
            let a = Number(t.energyMax);
            this.showButton("treat", true, a > 0 ? r / a < 0.98 : false);
            if (t.level === t.levelMax && t.canBreed) {
              this.showButton("toggle_breeding_permission");
              this.enableCheckbox("toggle_breeding_permission", t.hasBreedingPermission);
              this.showButton("breed");
            }
          }
          break;
      }
      if (e.configuration?.getBoolean("handitem.give.pet.enabled") ?? false) {
        let r = e.handler?.container?.roomSession?.ownUserRoomId ?? 0;
        let a = e.handler?.roomSession?.roomId ?? 0;
        let o =
          e.handler?.roomEngine
            ?.getRoomObject(a, r, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
            ?.getModel()
            ?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
        if (o > 0 && o < 999999) {
          this.showButton("pass_handitem");
        }
      }
      this.showButton("wired_inspect", e.handler?.container?.userDefinedRoomEvents?.showInspectButton() ?? false);
      e.localization?.registerParameter("infostand.button.petrespect", "count", t.petRespectLeft.toString());
      this._buttons.autoArrangeItems = true;
      this._buttons.visible = true;
    }
  }
  buttonEventProc(e, t) {
    if (this.disposed || this._window?.disposed !== false || this._data == null) return;
    let r = false;
    let a = null;
    let s;
    if (e.type === WindowMouseEvent.CLICK) {
      if (t.name === "button")
        switch (((r = true), t.parent?.name)) {
          case "respect":
            this._data.petRespectLeft -= 1;
            this.updateButtons();
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.RESPECT_PET, this.petId);
            break;
          case "treat":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.TREAT_PET, this.petId);
            break;
          case "pass_handitem":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.GIVE_CARRY_ITEM_TO_PET, this.petId);
            break;
          case "wired_inspect":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.WIRED_INSPECT_PET, this.petId);
            break;
          case "train":
            this.widget?.openTrainingView();
            break;
          case "pick_up":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.PICK_UP_PET, this.petId);
            this.widget?.closeTrainingView();
            break;
          case "mount":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.MOUNT_PET, this.petId);
            break;
          case "toggle_riding_permission":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.TOGGLE_PET_RIDING_PERMISSION, this.petId);
            s = this.getCheckbox("toggle_riding_permission");
            if (s != null) {
              this.enableCheckbox("toggle_riding_permission", !s.isSelected);
            }
            break;
          case "toggle_breeding_permission":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.TOGGLE_PET_BREEDING_PERMISSION, this.petId);
            s = this.getCheckbox("toggle_breeding_permission");
            if (s != null) {
              this.enableCheckbox("toggle_breeding_permission", !s.isSelected);
            }
            break;
          case "dismount":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.DISMOUNT_PET, this.petId);
            break;
          case "saddle_off":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.SADDLE_OFF, this.petId);
            break;
          case "breed":
            if (this._mode === OwnPetMenuView.MODE_NORMAL) {
              let d = `pet.command.${RoomWidgetPetCommandMessage.BREED_TRAIN_COMMAND_ID}`;
              let c = this.widget?.localization?.getLocalization(d) ?? "";
              a = new RoomWidgetPetCommandMessage(
                RoomWidgetPetCommandMessage.PET_COMMAND,
                this._data.id,
                `${this._data.name} ${c}`,
              );
            } else if (this._mode === OwnPetMenuView.MODE_MONSTERPLANT) {
              a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.REQUEST_BREED_PET, this.petId);
            }
            break;
          case "harvest":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.HARVEST_PET, this.petId);
            break;
          case "revive":
            this.openCatalogPage(this._monsterPlantRevivalFurnitureData);
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.REVIVE_PET, this.petId);
            break;
          case "compost":
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.COMPOST_PLANT, this.petId);
            break;
          case "buy_saddle":
            this.openCatalogPage(this._saddleFurnitureData);
            break;
        }
      else if (t.name === "profile_link") {
        a = new RoomWidgetOpenProfileMessage(
          RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
          this.petId,
          "ownPetContextMenu",
        );
      } else {
        if (t.name === "toggle_riding_permission_checkbox") {
          r = true;
          a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.TOGGLE_PET_RIDING_PERMISSION, this.petId);
        } else {
          if (t.name === "toggle_breeding_permission_checkbox") {
            r = true;
            a = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.TOGGLE_PET_BREEDING_PERMISSION, this.petId);
          }
        }
      }
      if (a != null) {
        this._widget?.messageListener?.processWidgetMessage(a);
      }
    } else super.buttonEventProc(e, t);
    if (r) {
      this._widget?.removeView(this, false);
    }
  }
  get petId() {
    return this.userId;
  }
  findFurnitureData(e, t) {
    let r = this.widget?.handler?.container?.sessionDataManager?.getFloorItemsDataByCategory(e) ?? [];
    for (let a of r) {
      let s = a.customParams.split(" ");
      if ((s.length >= 1 ? Number.parseInt(s[0] ?? "-1", 10) : -1) === t) return a;
    }
    return null;
  }
  openCatalogPage(e) {
    return this._widget?.catalog == null || e == null || e.purchaseOfferId < 0
      ? false
      : (this._widget.catalog.openCatalogPageByOfferId(e.purchaseOfferId, CatalogType.NORMAL),
        this.widget?.handler?.container?.habboTracking?.trackGoogle(
          "infostandCatalogButton",
          "offer",
          e.purchaseOfferId,
        ),
        true);
  }
  enableCheckbox(e, t) {
    let r = this.getCheckbox(e);
    if (r != null) {
      if (t) {
        r.select();
      } else {
        r.unselect();
      }
    }
  }
  getCheckbox(e) {
    if (this._buttons == null) return null;
    let t = this._buttons.getListItemByName(e);
    return t == null ? null : t.findChildByName(`${e}_checkbox`);
  }
  get widget() {
    return this._widget;
  }
};
