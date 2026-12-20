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
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
    this._cacheVisualizationDatas = t === 0;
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
        for (let e of this._avatarVisualizationRoomDatas.getValues()) e.dispose();
        this._avatarVisualizationRoomDatas.dispose();
        this._avatarVisualizationRoomDatas = null;
      }
      if (this._furnitureVisualizationRoomDatas != null) {
        for (let e of this._furnitureVisualizationRoomDatas.getValues()) e.dispose();
        this._furnitureVisualizationRoomDatas.dispose();
        this._furnitureVisualizationRoomDatas = null;
      }
      this._variableFxAssetProvider = null;
      this._variableFxRendererRegistry = null;
      this._avatarRenderer = null;
      super.dispose();
    }
  }
  createRoomObjectVisualizationInstance(e, t = null) {
    let roomObjectVisualization = this.createRoomObjectVisualization(e);
    if (roomObjectVisualization == null) return null;
    let a = new roomObjectVisualization();
    if (t != null) {
      if (a instanceof AvatarVisualization || a instanceof AnimatedPetVisualization) {
        a.roomData = this.getAvatarVisualizationRoomData(t);
      } else {
        if (a instanceof FurnitureVisualization) {
          a.roomData = this.getFurnitureVisualizationRoomData(t);
        }
      }
    }
    return a ?? null;
  }
  getRoomObjectVisualizationDataInstance(e, t, r) {
    let value = this._visualizationDatas.getValue(e) ?? null;
    if (value != null) return value;
    let roomObjectVisualizationData = this.getRoomObjectVisualizationData(t);
    if (roomObjectVisualizationData == null) return null;
    let o = new roomObjectVisualizationData();
    return o.initialize(r)
      ? (this.injectVisualizationDataDependencies(o),
        this._cacheVisualizationDatas && this._visualizationDatas.add(e, o),
        o)
      : (o.dispose(), null);
  }
  createGraphicAssetCollection() {
    return new GraphicAssetCollection();
  }
  getAvatarVisualizationRoomData(e) {
    let t = this._avatarVisualizationRoomDatas.getValue(e);
    if (t == null) {
      t = new AvatarVisualizationRoomData(this._variableFxAssetProvider, this._variableFxRendererRegistry);
      this._avatarVisualizationRoomDatas.add(e, t);
    }
    return t;
  }
  getFurnitureVisualizationRoomData(e) {
    let t = this._furnitureVisualizationRoomDatas.getValue(e);
    if (t == null) {
      t = new FurnitureVisualizationRoomData(this._variableFxAssetProvider, this._variableFxRendererRegistry);
      this._furnitureVisualizationRoomDatas.add(e, t);
    }
    return t;
  }
  disposeRoomVisualizationData(e) {
    this._avatarVisualizationRoomDatas.remove(e)?.dispose();
    this._furnitureVisualizationRoomDatas.remove(e)?.dispose();
  }
  updateVariableFxConfigs(e, t) {
    for (let r of t) {
      let a = r.isUserFx
        ? this.getAvatarVisualizationRoomData(e).variableFxVisualizationManager
        : this.getFurnitureVisualizationRoomData(e).variableFxVisualizationManager;
      let byCategoryAndStyleId = VariableFxPreviewStyleDefinitions.getByCategoryAndStyleId(
        r.categoryId,
        r.variableFxStyleId,
      );
      a.upsertConfig(
        r.configId,
        new VariableFxConfigData(
          VariableFxIdResolver.resolveCategoryById(r.categoryId),
          byCategoryAndStyleId.serverStyle,
          VariableFxIdResolver.resolveRendererById(r.rendererId),
          VariableFxIdResolver.resolveWidthById(r.widthId),
          VariableFxIdResolver.resolveColorById(r.colorId),
          r.defaultMinValue,
          r.defaultMaxValue,
          r.extra,
          r.categoryId,
          r.variableFxStyleId,
          r.rendererId,
        ),
      );
    }
  }
  removeVariableFxConfigs(e, t) {
    let avatarVisualizationRoomData = this.getAvatarVisualizationRoomData(e);
    let furnitureVisualizationRoomData = this.getFurnitureVisualizationRoomData(e);
    for (let s of t) {
      avatarVisualizationRoomData.variableFxVisualizationManager.removeConfig(s | 0);
      furnitureVisualizationRoomData.variableFxVisualizationManager.removeConfig(s | 0);
    }
  }
  injectVisualizationDataDependencies(e) {
    if (e instanceof AvatarVisualizationData) {
      e.avatarRenderer = this._avatarRenderer;
      return;
    }
    if (e instanceof AnimatedPetVisualizationData) {
      e.commonAssets = this.assets;
      return;
    }
    if (e instanceof AvatarFurnitureVisualizationData) {
      e.avatarRenderer = this._avatarRenderer;
      return;
    }
    if (e instanceof SnowballVisualizationData) {
      e.assets = this.assets;
    }
  }
  createRoomObjectVisualization(e) {
    switch (e) {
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
  getRoomObjectVisualizationData(e) {
    switch (e) {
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
