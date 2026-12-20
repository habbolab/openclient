var RoomObjectFactory = class extends Component {
  static {
    __name(this, "RoomObjectFactory");
  }
  _trackedLogicTypes = new HabboMap();
  _trackedEventTypes = new HabboMap();
  _avatarLogicRoomDatas = new HabboMap();
  _furnitureLogicRoomDatas = new HabboMap();
  _objectEventListeners = [];
  constructor(context, flags = 0) {
    super(context, flags);
  }
  addObjectEventListener(callback) {
    if (!this._objectEventListeners.includes(callback)) {
      this._objectEventListeners.push(callback);
      for (let eventType of this._trackedEventTypes.getKeys()) this.events.addEventListener?.(eventType, callback);
    }
  }
  removeObjectEventListener(callback) {
    let index = this._objectEventListeners.indexOf(callback);
    if (!(index < 0)) {
      this._objectEventListeners.splice(index, 1);
      for (let eventType of this._trackedEventTypes.getKeys()) this.events.removeEventListener?.(eventType, callback);
    }
  }
  dispose() {
    if (!this.disposed) {
      if (this._avatarLogicRoomDatas != null) {
        for (let logicRoomData of this._avatarLogicRoomDatas.getValues()) logicRoomData.dispose();
        this._avatarLogicRoomDatas.dispose();
        this._avatarLogicRoomDatas = null;
      }
      if (this._furnitureLogicRoomDatas != null) {
        for (let logicRoomData of this._furnitureLogicRoomDatas.getValues()) logicRoomData.dispose();
        this._furnitureLogicRoomDatas.dispose();
        this._furnitureLogicRoomDatas = null;
      }
      super.dispose();
    }
  }
  createRoomObjectLogic(logicType, roomId = null) {
    let roomObjectLogic_ = this.createRoomObjectLogic_(logicType);
    if (roomObjectLogic_ == null) return null;
    let logic = new roomObjectLogic_();
    if (logic instanceof AvatarLogic && roomId != null) {
      logic.roomData = this.getAvatarLogicRoomData(roomId);
    } else {
      if (logic instanceof PetLogic && roomId != null) {
        logic.roomData = this.getAvatarLogicRoomData(roomId);
      } else {
        if (logic instanceof FurnitureLogic && roomId != null) {
          logic.roomData = this.getFurnitureLogicRoomData(roomId);
        }
      }
    }
    logic.eventDispatcher = this.events;
    if (this._trackedLogicTypes.getValue(logicType) == null) {
      this._trackedLogicTypes.add(logicType, true);
      for (let eventType of logic.getEventTypes()) this.addTrackedEventType(eventType);
    }
    return logic;
  }
  isContentAvailable() {
    return new RoomObjectManager();
  }
  getAvatarLogicRoomData(roomId) {
    let roomData = this._avatarLogicRoomDatas.getValue(roomId);
    if (roomData == null) {
      roomData = new AvatarLogicRoomData();
      this._avatarLogicRoomDatas.add(roomId, roomData);
    }
    return roomData;
  }
  getFurnitureLogicRoomData(roomId) {
    let roomData = this._furnitureLogicRoomDatas.getValue(roomId);
    if (roomData == null) {
      roomData = new FurnitureLogicRoomData();
      this._furnitureLogicRoomDatas.add(roomId, roomData);
    }
    return roomData;
  }
  disposeRoomLogicData(roomId) {
    this._avatarLogicRoomDatas.remove(roomId)?.dispose();
    this._furnitureLogicRoomDatas.remove(roomId)?.dispose();
  }
  updateVariableFxConfigs(roomId, configs) {
    for (let config of configs)
      (config.isUserFx
        ? this.getAvatarLogicRoomData(roomId)
        : this.getFurnitureLogicRoomData(roomId)
      ).variableFxLogicManager.upsertConfig(
        new VariableFxLogicConfig(
          config.configId,
          config.isUserFx,
          config.showMode,
          config.showOnChangeMask,
          config.showOnMouseHover,
          config.showDuration,
        ),
      );
  }
  removeVariableFxConfigs(roomId, configIds) {
    let avatarLogicRoomData = this.getAvatarLogicRoomData(roomId);
    let furnitureLogicRoomData = this.getFurnitureLogicRoomData(roomId);
    for (let configId of configIds) {
      avatarLogicRoomData.variableFxLogicManager.removeConfig(configId | 0);
      furnitureLogicRoomData.variableFxLogicManager.removeConfig(configId | 0);
    }
  }
  addTrackedEventType(eventType) {
    if (this._trackedEventTypes.getValue(eventType) == null) {
      this._trackedEventTypes.add(eventType, true);
      for (let listener of this._objectEventListeners) this.events.addEventListener?.(eventType, listener);
    }
  }
  createRoomObjectLogic_(logicType) {
    switch (logicType) {
      case RoomObjectLogicEnum.FURNITURE_BASIC:
        return FurnitureLogic;
      case RoomObjectLogicEnum.FURNITURE_LABEL:
        return FurnitureLabelLogic;
      case RoomObjectLogicEnum.FURNITURE_REGION:
        return FurnitureRegionLogic;
      case RoomObjectLogicEnum.FURNITURE_MULTISTATE:
        return FurnitureMultiStateLogic;
      case RoomObjectLogicEnum.FURNITURE_MULTIHEIGHT:
        return FurnitureMultiHeightLogic;
      case RoomObjectLogicEnum.FURNITURE_PLACEHOLDER:
        return FurniturePlaceholderLogic;
      case RoomObjectLogicEnum.USER:
      case RoomObjectLogicEnum.BOT:
      case RoomObjectLogicEnum.RENTABLE_BOT:
        return AvatarLogic;
      case RoomObjectLogicEnum.PET:
        return PetLogic;
      case RoomObjectLogicEnum.FURNITURE_RANDOMSTATE:
        return FurnitureRandomStateLogic;
      case RoomObjectLogicEnum.FURNITURE_CREDIT:
        return FurnitureCreditLogic;
      case RoomObjectLogicEnum.FURNITURE_STICKIE:
        return FurnitureStickieLogic;
      case RoomObjectLogicEnum.FURNITURE_EXTERNAL_IMAGE_WALLITEM:
        return FurnitureExternalImageLogic;
      case RoomObjectLogicEnum.FURNITURE_PRESENT:
        return FurniturePresentLogic;
      case RoomObjectLogicEnum.FURNITURE_TROPHY:
        return FurnitureTrophyLogic;
      case RoomObjectLogicEnum.FURNITURE_FURNI_CHEST:
        return FurnitureFurniChestLogic;
      case RoomObjectLogicEnum.FURNITURE_COINS_CHEST:
        return FurnitureCoinsChestLogic;
      case RoomObjectLogicEnum.FURNITURE_ECOTRONBOX:
        return FurnitureEcotronBoxLogic;
      case RoomObjectLogicEnum.FURNITURE_DICE:
        return FurnitureDiceLogic;
      case RoomObjectLogicEnum.FURNITURE_HOCKEY_SCORE:
        return FurnitureHockeyScoreLogic;
      case RoomObjectLogicEnum.FURNITURE_HABBOWHEEL:
        return FurnitureHabboWheelLogic;
      case RoomObjectLogicEnum.FURNITURE_ONE_WAY_DOOR:
        return FurnitureOneWayDoorLogic;
      case RoomObjectLogicEnum.FURNITURE_PLANET_SYSTEM:
        return FurniturePlanetSystemLogic;
      case RoomObjectLogicEnum.FURNITURE_WINDOW:
        return FurnitureWindowLogic;
      case RoomObjectLogicEnum.FURNITURE_ROOMDIMMER:
        return FurnitureRoomDimmerLogic;
      case RoomObjectLogicEnum.ROOM_TILE_CURSOR:
        return RoomTileCursorLogic;
      case RoomObjectLogicEnum.AVATAR_SELECTION_ARROW:
        return SelectionArrowLogic;
      case RoomObjectLogicEnum.FURNITURE_SOUNDMACHINE:
        return FurnitureSoundMachineLogic;
      case RoomObjectLogicEnum.FURNITURE_JUKEBOX:
        return FurnitureJukeboxLogic;
      case RoomObjectLogicEnum.FURNITURE_CRACKABLE:
        return FurnitureCrackableLogic;
      case RoomObjectLogicEnum.FURNITURE_SONG_DISK:
        return FurnitureSongDiskLogic;
      case RoomObjectLogicEnum.FURNITURE_PUSHABLE:
        return FurniturePushableLogic;
      case RoomObjectLogicEnum.FURNITURE_CLOTHING_CHANGE:
        return FurnitureClothingChangeLogic;
      case RoomObjectLogicEnum.FURNITURE_COUNTER_CLOCK:
        return FurnitureCounterClockLogic;
      case RoomObjectLogicEnum.FURNITURE_SCORE_BOARD:
        return FurnitureScoreBoardLogic;
      case RoomObjectLogicEnum.FURNITURE_EIS_STURM:
        return FurnitureIceStormLogic;
      case RoomObjectLogicEnum.FURNITURE_FIREWORKS:
        return FurnitureFireworksLogic;
      case RoomObjectLogicEnum.FURNITURE_BILLBOARD:
        return FurnitureRoomBillboardLogic;
      case RoomObjectLogicEnum.FURNITURE_BACKGROUND:
        return FurnitureRoomBackgroundLogic;
      case RoomObjectLogicEnum.FURNITURE_WELCOME_GIFT:
        return FurnitureWelcomeGiftLogic;
      case RoomObjectLogicEnum.FURNITURE_FLOOR_HOLE:
        return FurnitureFloorHoleLogic;
      case RoomObjectLogicEnum.ROOM:
        return RoomLogic;
      case RoomObjectLogicEnum.FURNITURE_MANNEQUIN:
        return FurnitureMannequinLogic;
      case RoomObjectLogicEnum.FURNITURE_GUILD_CUSTOMIZED:
        return FurnitureGuildCustomizedLogic;
      case RoomObjectLogicEnum.FURNITURE_RECOLORABLE:
        return FurnitureRecolorableLogic;
      case RoomObjectLogicEnum.FURNITURE_GROUP_FORUM_TERMINAL:
        return FurnitureGroupForumTerminalLogic;
      case RoomObjectLogicEnum.FURNITURE_PET_CUSTOMIZATION:
        return FurniturePetProductLogic;
      case RoomObjectLogicEnum.SNOWBALL:
        return SnowballLogic;
      case RoomObjectLogicEnum.SNOW_SPLASH:
        return SnowSplashLogic;
      case RoomObjectLogicEnum.FURNITURE_CUCKOO_CLOCK:
        return FurnitureCuckooClockLogic;
      case RoomObjectLogicEnum.FURNITURE_VOTE_COUNTER:
        return FurnitureVoteCounterLogic;
      case RoomObjectLogicEnum.FURNITURE_VOTE_MAJORITY:
        return FurnitureVoteMajorityLogic;
      case RoomObjectLogicEnum.FURNITURE_SOUNDBLOCK:
        return FurnitureSoundBlockLogic;
      case RoomObjectLogicEnum.FURNITURE_RANDOM_TELEPORT:
        return FurnitureRandomTeleportLogic;
      case RoomObjectLogicEnum.FURNITURE_MONSTERPLANT_SEED:
        return FurnitureMonsterplantSeedLogic;
      case RoomObjectLogicEnum.FURNITURE_PURCHASABLE_CLOTHING:
        return FurniturePurchasableClothingLogic;
      case RoomObjectLogicEnum.FURNITURE_BACKGROUND_COLOR:
        return FurnitureRoomBackgroundColorLogic;
      case RoomObjectLogicEnum.FURNITURE_AREA_HIDE:
        return FurnitureAreaHideLogic;
      case RoomObjectLogicEnum.FURNITURE_MYSTERYBOX:
        return FurnitureMysteryBoxLogic;
      case RoomObjectLogicEnum.FURNITURE_EFFECTBOX:
        return FurnitureEffectBoxLogic;
      case RoomObjectLogicEnum.FURNITURE_MYSTERYTROPHY:
        return FurnitureMysteryTrophyLogic;
      case RoomObjectLogicEnum.FURNITURE_ACHIEVEMENT_RESOLUTION:
        return FurnitureAchievementResolutionLogic;
      case RoomObjectLogicEnum.FURNITURE_LOVELOCK_ENGRAVING:
        return FurnitureLoveLockEngravingLogic;
      case RoomObjectLogicEnum.FURNITURE_WILD_WEST_WANTED_ENGRAVING:
        return FurnitureWildWestWantedEngravingLogic;
      case RoomObjectLogicEnum.FURNITURE_HABBOWEEN_ENGRAVING:
        return FurnitureHabboweenEngravingLogic;
      case RoomObjectLogicEnum.FURNITURE_BADGE_DISPLAY:
        return FurnitureBadgeDisplayLogic;
      case RoomObjectLogicEnum.FURNITURE_HIGH_SCORE:
        return FurnitureHighScoreLogic;
      case RoomObjectLogicEnum.FURNITURE_INTERNAL_LINK:
        return FurnitureInternalLinkLogic;
      case RoomObjectLogicEnum.FURNITURE_EDITABLE_INTERNAL_LINK:
        return FurnitureEditableInternalLinkLogic;
      case RoomObjectLogicEnum.FURNITURE_EDITABLE_ROOM_LINK:
        return FurnitureEditableRoomLinkLogic;
      case RoomObjectLogicEnum.FURNITURE_CUSTOM_STACK_HEIGHT:
        return FurnitureCustomStackHeightLogic;
      case RoomObjectLogicEnum.FURNITURE_YOUTUBE:
        return FurnitureYoutubeLogic;
      case RoomObjectLogicEnum.FURNITURE_RENTABLE_SPACE:
        return FurnitureRentableSpaceLogic;
      case RoomObjectLogicEnum.FURNITURE_CHANGE_STATE_WHEN_STEP_ON:
        return FurnitureChangeStateWhenStepOnLogic;
      case RoomObjectLogicEnum.FURNITURE_VIMEO:
        return FurnitureVimeoLogic;
      case RoomObjectLogicEnum.FURNITURE_CRAFTING_GIZMO:
        return FurnitureCraftingGizmoLogic;
      case RoomObjectLogicEnum.FURNITURE_NFT_CREDIT:
        return FurnitureNftCreditLogic;
      case RoomObjectLogicEnum.FURNITURE_NFT_REWARD_BOX:
        return FurnitureNftRewardBoxLogic;
      default:
        return null;
    }
  }
};
