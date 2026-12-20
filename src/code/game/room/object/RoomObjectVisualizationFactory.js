var RoomObjectVisualizationFactory = class extends Component {
  static {
    __name(this, "RoomObjectVisualizationFactory");
  }
  _visualizationDatas;
  _avatarVisualizationRoomDatas = new HabboMap();
  _furnitureVisualizationRoomDatas = new HabboMap();
  _variableFxAssetProvider;
  _variableFxRendererRegistry;
  _cacheVisualizationDatas;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._cacheVisualizationDatas = flags === 0;
    this._visualizationDatas = new HabboMap();
    this._variableFxAssetProvider = new AssetLibraryVariableFxAssetProvider(this.assets);
    this._variableFxRendererRegistry = VariableFxRendererRegistry.createDefault(this._variableFxAssetProvider);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderer) => {
          this._avatarRenderer = avatarRenderer;
        },
        false,
      ),
    ]);
  }
  dispose() {
    if (!this.disposed) {
      for (let i = 0; i < this._visualizationDatas.length; i++) this._visualizationDatas.getWithIndex(i)?.dispose();
      this._visualizationDatas.dispose();
      if (this._avatarVisualizationRoomDatas != null) {
        for (let roomData of this._avatarVisualizationRoomDatas.getValues()) roomData.dispose();
        this._avatarVisualizationRoomDatas.dispose();
        this._avatarVisualizationRoomDatas = null;
      }
      if (this._furnitureVisualizationRoomDatas != null) {
        for (let roomData of this._furnitureVisualizationRoomDatas.getValues()) roomData.dispose();
        this._furnitureVisualizationRoomDatas.dispose();
        this._furnitureVisualizationRoomDatas = null;
      }
      this._variableFxAssetProvider = null;
      this._variableFxRendererRegistry = null;
      this._avatarRenderer = null;
      super.dispose();
    }
  }
  createRoomObjectVisualizationInstance(type, roomId = null) {
    let roomObjectVisualization = this.createRoomObjectVisualization(type);
    if (roomObjectVisualization == null) return null;
    let visualization = new roomObjectVisualization();
    if (roomId != null) {
      if (visualization instanceof AvatarVisualization || visualization instanceof AnimatedPetVisualization) {
        visualization.roomData = this.getAvatarVisualizationRoomData(roomId);
      } else {
        if (visualization instanceof FurnitureVisualization) {
          visualization.roomData = this.getFurnitureVisualizationRoomData(roomId);
        }
      }
    }
    return visualization ?? null;
  }
  getRoomObjectVisualizationDataInstance(key, type, xml) {
    let value = this._visualizationDatas.getValue(key) ?? null;
    if (value != null) return value;
    let roomObjectVisualizationData = this.getRoomObjectVisualizationData(type);
    if (roomObjectVisualizationData == null) return null;
    let visualizationData = new roomObjectVisualizationData();
    return visualizationData.initialize(xml)
      ? (this.injectVisualizationDataDependencies(visualizationData),
        this._cacheVisualizationDatas && this._visualizationDatas.add(key, visualizationData),
        visualizationData)
      : (visualizationData.dispose(), null);
  }
  createGraphicAssetCollection() {
    return new GraphicAssetCollection();
  }
  getAvatarVisualizationRoomData(roomId) {
    let roomData = this._avatarVisualizationRoomDatas.getValue(roomId);
    if (roomData == null) {
      roomData = new AvatarVisualizationRoomData(this._variableFxAssetProvider, this._variableFxRendererRegistry);
      this._avatarVisualizationRoomDatas.add(roomId, roomData);
    }
    return roomData;
  }
  getFurnitureVisualizationRoomData(roomId) {
    let roomData = this._furnitureVisualizationRoomDatas.getValue(roomId);
    if (roomData == null) {
      roomData = new FurnitureVisualizationRoomData(this._variableFxAssetProvider, this._variableFxRendererRegistry);
      this._furnitureVisualizationRoomDatas.add(roomId, roomData);
    }
    return roomData;
  }
  disposeRoomVisualizationData(roomId) {
    this._avatarVisualizationRoomDatas.remove(roomId)?.dispose();
    this._furnitureVisualizationRoomDatas.remove(roomId)?.dispose();
  }
  updateVariableFxConfigs(roomId, configs) {
    for (let config of configs) {
      let manager = config.isUserFx
        ? this.getAvatarVisualizationRoomData(roomId).variableFxVisualizationManager
        : this.getFurnitureVisualizationRoomData(roomId).variableFxVisualizationManager;
      let byCategoryAndStyleId = VariableFxPreviewStyleDefinitions.getByCategoryAndStyleId(
        config.categoryId,
        config.variableFxStyleId,
      );
      manager.upsertConfig(
        config.configId,
        new VariableFxConfigData(
          VariableFxIdResolver.resolveCategoryById(config.categoryId),
          byCategoryAndStyleId.serverStyle,
          VariableFxIdResolver.resolveRendererById(config.rendererId),
          VariableFxIdResolver.resolveWidthById(config.widthId),
          VariableFxIdResolver.resolveColorById(config.colorId),
          config.defaultMinValue,
          config.defaultMaxValue,
          config.extra,
          config.categoryId,
          config.variableFxStyleId,
          config.rendererId,
        ),
      );
    }
  }
  removeVariableFxConfigs(roomId, configIds) {
    let avatarVisualizationRoomData = this.getAvatarVisualizationRoomData(roomId);
    let furnitureVisualizationRoomData = this.getFurnitureVisualizationRoomData(roomId);
    for (let configId of configIds) {
      avatarVisualizationRoomData.variableFxVisualizationManager.removeConfig(configId | 0);
      furnitureVisualizationRoomData.variableFxVisualizationManager.removeConfig(configId | 0);
    }
  }
  injectVisualizationDataDependencies(visualizationData) {
    if (visualizationData instanceof AvatarVisualizationData) {
      visualizationData.avatarRenderer = this._avatarRenderer;
      return;
    }
    if (visualizationData instanceof AnimatedPetVisualizationData) {
      visualizationData.commonAssets = this.assets;
      return;
    }
    if (visualizationData instanceof AvatarFurnitureVisualizationData) {
      visualizationData.avatarRenderer = this._avatarRenderer;
      return;
    }
    if (visualizationData instanceof SnowballVisualizationData) {
      visualizationData.assets = this.assets;
    }
  }
  createRoomObjectVisualization(type) {
    switch (type) {
      case RoomObjectVisualizationEnum.ROOM:
        return RoomVisualization;
      case RoomObjectVisualizationEnum.TILE_CURSOR:
        return TileCursorVisualization;
      case RoomObjectVisualizationEnum.USER:
      case RoomObjectVisualizationEnum.BOT:
      case RoomObjectVisualizationEnum.RENTABLE_BOT:
        return AvatarVisualization;
      case RoomObjectVisualizationEnum.PET_ANIMATED:
        return AnimatedPetVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_LABEL:
        return FurnitureLabelVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_REGION:
        return FurnitureRegionVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_RECOLORABLE:
        return FurnitureRecolorableVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_STATIC:
        return FurnitureVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_ANIMATED:
        return AnimatedFurnitureVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_RESETTING_ANIMATED:
        return FurnitureResettingAnimatedVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_POSTER:
        return FurniturePosterVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_HABBOWHEEL:
        return FurnitureHabboWheelVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_VAL_RANDOMIZER:
        return FurnitureValRandomizerVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_BOTTLE:
        return FurnitureBottleVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_FURNI_CHEST:
        return FurnitureFurniChestVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_COINS_CHEST:
        return FurnitureCoinsChestVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_PLANET_SYSTEM:
        return FurniturePlanetSystemVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_QUEUE_TILE:
        return FurnitureQueueTileVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_PARTY_BEAMER:
        return FurniturePartyBeamerVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_CUBOID:
        return FurnitureCuboidVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_GIFT_WRAPPED:
        return FurnitureGiftWrappedVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_COUNTER_CLOCK:
        return FurnitureCounterClockVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_WATER_AREA:
        return FurnitureWaterAreaVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_SCORE_BOARD:
        return FurnitureScoreBoardVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_FIREWORKS:
        return FurnitureFireworksVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_GIFT_WRAPPED_FIREWORKS:
        return FurnitureGiftWrappedFireworksVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_BILLBOARD:
        return FurnitureRoomBillboardVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_BACKGROUND:
        return FurnitureRoomBackgroundVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_STICKIE:
        return FurnitureStickieVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_MANNEQUIN:
        return FurnitureMannequinVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_GUILD_CUSTOMIZED:
        return FurnitureGuildCustomizedVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_GUILD_ISOMETRIC_BADGE:
        return FurnitureGuildIsometricBadgeVisualization;
      case RoomObjectVisualizationEnum.SNOWBALL:
        return SnowballVisualization;
      case RoomObjectVisualizationEnum.SNOW_SPLASH:
        return SnowSplashVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_VOTE_COUNTER:
        return FurnitureVoteCounterVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_VOTE_MAJORITY:
        return FurnitureVoteMajorityVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_SOUNDBLOCK:
        return FurnitureSoundBlockVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_BADGE_DISPLAY:
        return FurnitureBadgeDisplayVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_YOUTUBE:
        return FurnitureYoutubeVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_EXTERNAL_IMAGE:
        return FurnitureExternalImageVisualization;
      case RoomObjectVisualizationEnum.FURNITURE_BUILDER_PLACEHOLDER:
        return FurnitureBuilderPlaceholderVisualization;
      default:
        return null;
    }
  }
  getRoomObjectVisualizationData(type) {
    switch (type) {
      case RoomObjectVisualizationEnum.FURNITURE_LABEL:
      case RoomObjectVisualizationEnum.FURNITURE_REGION:
      case RoomObjectVisualizationEnum.FURNITURE_STATIC:
      case RoomObjectVisualizationEnum.FURNITURE_GIFT_WRAPPED:
      case RoomObjectVisualizationEnum.FURNITURE_BILLBOARD:
      case RoomObjectVisualizationEnum.FURNITURE_BACKGROUND:
      case RoomObjectVisualizationEnum.FURNITURE_STICKIE:
      case RoomObjectVisualizationEnum.FURNITURE_BUILDER_PLACEHOLDER:
        return FurnitureVisualizationData;
      case RoomObjectVisualizationEnum.FURNITURE_ANIMATED:
      case RoomObjectVisualizationEnum.FURNITURE_FURNI_CHEST:
      case RoomObjectVisualizationEnum.FURNITURE_COINS_CHEST:
      case RoomObjectVisualizationEnum.FURNITURE_RESETTING_ANIMATED:
      case RoomObjectVisualizationEnum.FURNITURE_POSTER:
      case RoomObjectVisualizationEnum.FURNITURE_HABBOWHEEL:
      case RoomObjectVisualizationEnum.FURNITURE_VAL_RANDOMIZER:
      case RoomObjectVisualizationEnum.FURNITURE_BOTTLE:
      case RoomObjectVisualizationEnum.FURNITURE_PLANET_SYSTEM:
      case RoomObjectVisualizationEnum.FURNITURE_QUEUE_TILE:
      case RoomObjectVisualizationEnum.FURNITURE_PARTY_BEAMER:
      case RoomObjectVisualizationEnum.FURNITURE_COUNTER_CLOCK:
      case RoomObjectVisualizationEnum.FURNITURE_WATER_AREA:
      case RoomObjectVisualizationEnum.FURNITURE_SCORE_BOARD:
      case RoomObjectVisualizationEnum.FURNITURE_FIREWORKS:
      case RoomObjectVisualizationEnum.FURNITURE_GIFT_WRAPPED_FIREWORKS:
      case RoomObjectVisualizationEnum.FURNITURE_RECOLORABLE:
      case RoomObjectVisualizationEnum.FURNITURE_GUILD_CUSTOMIZED:
      case RoomObjectVisualizationEnum.FURNITURE_GUILD_ISOMETRIC_BADGE:
      case RoomObjectVisualizationEnum.FURNITURE_VOTE_COUNTER:
      case RoomObjectVisualizationEnum.FURNITURE_VOTE_MAJORITY:
      case RoomObjectVisualizationEnum.FURNITURE_SOUNDBLOCK:
      case RoomObjectVisualizationEnum.FURNITURE_BADGE_DISPLAY:
      case RoomObjectVisualizationEnum.FURNITURE_EXTERNAL_IMAGE:
      case RoomObjectVisualizationEnum.FURNITURE_YOUTUBE:
      case RoomObjectVisualizationEnum.TILE_CURSOR:
        return AnimatedFurnitureVisualizationData;
      case RoomObjectVisualizationEnum.FURNITURE_MANNEQUIN:
        return AvatarFurnitureVisualizationData;
      case RoomObjectVisualizationEnum.ROOM:
        return RoomVisualizationData;
      case RoomObjectVisualizationEnum.USER:
      case RoomObjectVisualizationEnum.BOT:
      case RoomObjectVisualizationEnum.RENTABLE_BOT:
        return AvatarVisualizationData;
      case RoomObjectVisualizationEnum.PET_ANIMATED:
        return AnimatedPetVisualizationData;
      case RoomObjectVisualizationEnum.SNOWBALL:
      case RoomObjectVisualizationEnum.SNOW_SPLASH:
        return SnowballVisualizationData;
      default:
        return null;
    }
  }
};
