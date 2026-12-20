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
  constructor(avatarInfoWidget) {
    super(avatarInfoWidget);
    this._fadeAfterDelay = false;
  }
  dispose() {
    this._data = null;
    this._saddleFurnitureData = null;
    this._monsterPlantRevivalFurnitureData = null;
    super.dispose();
  }
  static setup(ownPetMenuView, userId, userName, roomIndex, userType, petInfoData = false) {
    ownPetMenuView._data = petInfoData instanceof PetInfoData ? petInfoData : null;
    let hasFreeSaddle = ownPetMenuView.widget?.hasFreeSaddle ?? false;
    let isRiding = ownPetMenuView.widget?.isRiding ?? false;
    if (ownPetMenuView.widget?.isMonsterPlant()) {
      ownPetMenuView._mode = OwnPetMenuView.MODE_MONSTERPLANT;
    } else {
      if (hasFreeSaddle && !isRiding) {
        ownPetMenuView._mode = OwnPetMenuView.MODE_SADDLED_UP;
      } else {
        if (isRiding) {
          ownPetMenuView._mode = OwnPetMenuView.MODE_RIDING;
        } else {
          ownPetMenuView._mode = OwnPetMenuView.MODE_NORMAL;
        }
      }
    }
    AvatarContextInfoButtonView.setup(ownPetMenuView, userId, userName, roomIndex, userType, false);
  }
  updateWindow() {
    let widget = this.widget;
    if (!(widget == null || widget.assets == null || widget.windowManager == null)) {
      if (this.isMinimized) {
        this.activeView = this.getMinimizedView();
        return;
      }
      if (this._window == null) {
        let content = widget.assets.getAssetByName("own_pet_menu")?.content ?? null;
        this._window = content != null ? widget.windowManager.buildFromXML(content, 0) : null;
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
    let widget = this.widget;
    let data = this._data;
    if (!(this._window == null || data == null || this._buttons == null || widget == null)) {
      this._buttons.autoArrangeItems = false;
      for (let i = 0; i < this._buttons.numListItems; i++) {
        let listItem = this._buttons.getListItemAt(i);
        if (listItem != null) {
          listItem.visible = false;
        }
      }
      switch (((this._saddleFurnitureData = null), this._mode)) {
        case OwnPetMenuView.MODE_NORMAL:
          this.showButton("respect", data.petRespectLeft > 0);
          this.showButton("train");
          this.showButton("pick_up");
          if (data.petType === PetTypeEnum.HORSE) {
            this._saddleFurnitureData = this.findFurnitureData(FurniCategory.PET_SADDLE, PetTypeEnum.HORSE);
            if (this._saddleFurnitureData != null) {
              this.showButton("buy_saddle");
            }
          }
          if (
            (widget.configuration?.getBoolean("nest.breeding.bear.enabled") ?? false) &&
            data.petType === PetTypeEnum.BEAR
          ) {
            this.showButton("breed");
          }
          if (
            (widget.configuration?.getBoolean("nest.breeding.terrier.enabled") ?? false) &&
            data.petType === PetTypeEnum.TERRIER
          ) {
            this.showButton("breed");
          }
          if (
            (widget.configuration?.getBoolean("nest.breeding.cat.enabled") ?? false) &&
            data.petType === PetTypeEnum.CAT
          ) {
            this.showButton("breed");
          }
          if (
            (widget.configuration?.getBoolean("nest.breeding.dog.enabled") ?? false) &&
            data.petType === PetTypeEnum.DOG
          ) {
            this.showButton("breed");
          }
          if (
            (widget.configuration?.getBoolean("nest.breeding.pig.enabled") ?? false) &&
            data.petType === PetTypeEnum.PIG
          ) {
            this.showButton("breed");
          }
          break;
        case OwnPetMenuView.MODE_SADDLED_UP:
          this.showButton("mount");
          if (widget.configuration?.getBoolean("sharedhorseriding.enabled") ?? false) {
            this.showButton("toggle_riding_permission");
            this.enableCheckbox(
              "toggle_riding_permission",
              data.accessRights === PetAccessRightsEnum.PET_ACCESS_EVERYONE,
            );
          }
          this.showButton("respect", data.petRespectLeft > 0);
          this.showButton("train");
          this.showButton("pick_up");
          this.showButton("saddle_off");
          break;
        case OwnPetMenuView.MODE_RIDING:
          this.showButton("dismount");
          this.showButton("respect", data.petRespectLeft > 0);
          break;
        case OwnPetMenuView.MODE_MONSTERPLANT:
          this.showButton("pick_up");
          if (data.canRevive) {
            this._monsterPlantRevivalFurnitureData = this.findFurnitureData(
              FurniCategory.MONSTERPLANT_REVIVAL,
              PetTypeEnum.MONSTERPLANT,
            );
            this.showButton("revive");
            if (
              (widget.configuration?.getBoolean("monsterplants.composting.enabled") ?? false) &&
              (widget.handler?.container?.roomSession?.isRoomOwner ?? false)
            ) {
              this.showButton("compost");
            }
          } else {
            let energy = Number(data.energy);
            let energyMax = Number(data.energyMax);
            this.showButton("treat", true, energyMax > 0 ? energy / energyMax < 0.98 : false);
            if (data.level === data.levelMax && data.canBreed) {
              this.showButton("toggle_breeding_permission");
              this.enableCheckbox("toggle_breeding_permission", data.hasBreedingPermission);
              this.showButton("breed");
            }
          }
          break;
      }
      if (widget.configuration?.getBoolean("handitem.give.pet.enabled") ?? false) {
        let ownUserRoomId = widget.handler?.container?.roomSession?.ownUserRoomId ?? 0;
        let roomId = widget.handler?.roomSession?.roomId ?? 0;
        let number =
          widget.handler?.roomEngine
            ?.getRoomObject(roomId, ownUserRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
            ?.getModel()
            ?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
        if (number > 0 && number < 999999) {
          this.showButton("pass_handitem");
        }
      }
      this.showButton("wired_inspect", widget.handler?.container?.userDefinedRoomEvents?.showInspectButton() ?? false);
      widget.localization?.registerParameter("infostand.button.petrespect", "count", data.petRespectLeft.toString());
      this._buttons.autoArrangeItems = true;
      this._buttons.visible = true;
    }
  }
  buttonEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false || this._data == null) return;
    let closeView = false;
    let message = null;
    let checkbox;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "button")
        switch (((closeView = true), windowModel.parent?.name)) {
          case "respect":
            this._data.petRespectLeft -= 1;
            this.updateButtons();
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.RESPECT_PET, this.petId);
            break;
          case "treat":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.TREAT_PET, this.petId);
            break;
          case "pass_handitem":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.GIVE_CARRY_ITEM_TO_PET, this.petId);
            break;
          case "wired_inspect":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.WIRED_INSPECT_PET, this.petId);
            break;
          case "train":
            this.widget?.openTrainingView();
            break;
          case "pick_up":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.PICK_UP_PET, this.petId);
            this.widget?.closeTrainingView();
            break;
          case "mount":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.MOUNT_PET, this.petId);
            break;
          case "toggle_riding_permission":
            message = new RoomWidgetUserActionMessage(
              RoomWidgetUserActionMessage.TOGGLE_PET_RIDING_PERMISSION,
              this.petId,
            );
            checkbox = this.getCheckbox("toggle_riding_permission");
            if (checkbox != null) {
              this.enableCheckbox("toggle_riding_permission", !checkbox.isSelected);
            }
            break;
          case "toggle_breeding_permission":
            message = new RoomWidgetUserActionMessage(
              RoomWidgetUserActionMessage.TOGGLE_PET_BREEDING_PERMISSION,
              this.petId,
            );
            checkbox = this.getCheckbox("toggle_breeding_permission");
            if (checkbox != null) {
              this.enableCheckbox("toggle_breeding_permission", !checkbox.isSelected);
            }
            break;
          case "dismount":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.DISMOUNT_PET, this.petId);
            break;
          case "saddle_off":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.SADDLE_OFF, this.petId);
            break;
          case "breed":
            if (this._mode === OwnPetMenuView.MODE_NORMAL) {
              let commandKey = `pet.command.${RoomWidgetPetCommandMessage.BREED_TRAIN_COMMAND_ID}`;
              let localization = this.widget?.localization?.getLocalization(commandKey) ?? "";
              message = new RoomWidgetPetCommandMessage(
                RoomWidgetPetCommandMessage.PET_COMMAND,
                this._data.id,
                `${this._data.name} ${localization}`,
              );
            } else if (this._mode === OwnPetMenuView.MODE_MONSTERPLANT) {
              message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.REQUEST_BREED_PET, this.petId);
            }
            break;
          case "harvest":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.HARVEST_PET, this.petId);
            break;
          case "revive":
            this.openCatalogPage(this._monsterPlantRevivalFurnitureData);
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.REVIVE_PET, this.petId);
            break;
          case "compost":
            message = new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.COMPOST_PLANT, this.petId);
            break;
          case "buy_saddle":
            this.openCatalogPage(this._saddleFurnitureData);
            break;
        }
      else if (windowModel.name === "profile_link") {
        message = new RoomWidgetOpenProfileMessage(
          RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
          this.petId,
          "ownPetContextMenu",
        );
      } else {
        if (windowModel.name === "toggle_riding_permission_checkbox") {
          closeView = true;
          message = new RoomWidgetUserActionMessage(
            RoomWidgetUserActionMessage.TOGGLE_PET_RIDING_PERMISSION,
            this.petId,
          );
        } else {
          if (windowModel.name === "toggle_breeding_permission_checkbox") {
            closeView = true;
            message = new RoomWidgetUserActionMessage(
              RoomWidgetUserActionMessage.TOGGLE_PET_BREEDING_PERMISSION,
              this.petId,
            );
          }
        }
      }
      if (message != null) {
        this._widget?.messageListener?.processWidgetMessage(message);
      }
    } else super.buttonEventProc(windowEvent, windowModel);
    if (closeView) {
      this._widget?.removeView(this, false);
    }
  }
  get petId() {
    return this.userId;
  }
  findFurnitureData(furniCategory, petType) {
    let floorItemsDataByCategory =
      this.widget?.handler?.container?.sessionDataManager?.getFloorItemsDataByCategory(furniCategory) ?? [];
    for (let furnitureData of floorItemsDataByCategory) {
      let customParams = furnitureData.customParams.split(" ");
      if ((customParams.length >= 1 ? Number.parseInt(customParams[0] ?? "-1", 10) : -1) === petType)
        return furnitureData;
    }
    return null;
  }
  openCatalogPage(furnitureData) {
    return this._widget?.catalog == null || furnitureData == null || furnitureData.purchaseOfferId < 0
      ? false
      : (this._widget.catalog.openCatalogPageByOfferId(furnitureData.purchaseOfferId, CatalogType.NORMAL),
        this.widget?.handler?.container?.habboTracking?.trackGoogle(
          "infostandCatalogButton",
          "offer",
          furnitureData.purchaseOfferId,
        ),
        true);
  }
  enableCheckbox(buttonName, selected) {
    let checkbox = this.getCheckbox(buttonName);
    if (checkbox != null) {
      if (selected) {
        checkbox.select();
      } else {
        checkbox.unselect();
      }
    }
  }
  getCheckbox(buttonName) {
    if (this._buttons == null) return null;
    let listItem = this._buttons.getListItemByName(buttonName);
    return listItem == null ? null : listItem.findChildByName(`${buttonName}_checkbox`);
  }
  get widget() {
    return this._widget;
  }
};
