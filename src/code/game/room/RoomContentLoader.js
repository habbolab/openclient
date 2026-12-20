var RoomContentLoader = class RoomContentLoader {
  constructor(baseUrl) {
    this._baseUrl = baseUrl;
  }
  static {
    __name(this, "RoomContentLoader");
  }
  static CONTENT_LOADER_READY = "RCL_LOADER_READY";
  static ASSET_LIBRARY_NAME_PREFIX = "RoomContentLoader ";
  static STATE_CREATED = 0;
  static STATE_INITIALIZING = 1;
  static STATE_READY = 2;
  static PLACE_HOLDER = "place_holder";
  static PLACE_HOLDER_WALL_ITEM = "wall_place_holder";
  static PLACE_HOLDER_PET = "pet_place_holder";
  static PLACE_HOLDER_DEFAULT = RoomContentLoader.PLACE_HOLDER;
  static ROOM_CONTENT = "room";
  static TILE_CURSOR = "tile_cursor";
  static SELECTION_ARROW = "selection_arrow";
  static PLACE_HOLDER_TYPES = [
    RoomContentLoader.PLACE_HOLDER,
    RoomContentLoader.PLACE_HOLDER_WALL_ITEM,
    RoomContentLoader.PLACE_HOLDER_PET,
    RoomContentLoader.ROOM_CONTENT,
    RoomContentLoader.TILE_CURSOR,
    RoomContentLoader.SELECTION_ARROW,
  ];
  static PLACE_HOLDER_TYPES_GPU = [
    RoomContentLoader.PLACE_HOLDER,
    RoomContentLoader.PLACE_HOLDER_WALL_ITEM,
    RoomContentLoader.PLACE_HOLDER_PET,
    RoomContentLoader.ROOM_CONTENT,
    RoomContentLoader.SELECTION_ARROW,
  ];
  static UNUSED_CONTENT_PURGE_DELAY_MS = 20 * 1e3;
  static CONTENT_LOAD_TIMEOUT_MS = 30 * 1e3;
  _libraries = new HabboMap();
  _events = new HabboMap();
  _additionalObjectTypeLibraries = new HabboMap();
  _graphicAssetCollections = new HabboMap();
  _activeObjectTypes = new HabboMap();
  _activeObjectTypeIds = new HabboMap();
  _wallItemTypes = new HabboMap();
  _roomContentLoaderWallItemTypeIds = new HabboMap();
  _petTypes = new HabboMap();
  _petColors = new HabboMap();
  _petLayers = new HabboMap();
  _furniRevisions = new HabboMap();
  _objectAliases = new HabboMap();
  _objectOriginalNames = new HabboMap();
  _objectAdUrls = new HabboMap();
  _activeObjects = {};
  _wallItems = {};
  _pets = {};
  _visualizationFactory = null;
  _state = RoomContentLoader.STATE_CREATED;
  _stateEvents = null;
  _previewerDisposed = false;
  _furniDataPopulated = false;
  _dynamicDownloadUrl = "";
  _dynamicDownloadNameTemplate = "";
  _iconDownloadNameTemplate = "";
  _petDownloadUrl = "";
  _petDownloadNameTemplate = "";
  _waitingForSessionDataManager = false;
  _lastAssetCompressionTime = 0;
  _sessionDataManager = null;
  _iconAssets = null;
  _iconListener = null;
  _configuration = null;
  _ignoredFurniTypes = null;
  get fileProxy() {
    return Core.instance?.fileProxy ?? null;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get isReady() {
    return this._state === RoomContentLoader.STATE_READY;
  }
  set sessionDataManager(sessionDataManager) {
    this._sessionDataManager = sessionDataManager;
    if (this._waitingForSessionDataManager) {
      this._waitingForSessionDataManager = false;
      this.initFurnitureData();
    }
  }
  set visualizationFactory(visualizationFactory) {
    this._visualizationFactory = visualizationFactory;
  }
  set iconAssets(iconAssets) {
    this._iconAssets = iconAssets;
  }
  set iconListener(iconListener) {
    this._iconListener = iconListener;
  }
  initialize(stateEvents, configuration) {
    this._stateEvents = stateEvents;
    this._dynamicDownloadUrl = configuration.getProperty("flash.dynamic.download.url");
    this._dynamicDownloadNameTemplate = configuration.getProperty("flash.dynamic.download.name.template");
    this._iconDownloadNameTemplate = configuration.getProperty("flash.dynamic.icon.download.name.template");
    this._petDownloadUrl = configuration.getProperty("pet.dynamic.download.url");
    this._petDownloadNameTemplate = configuration.getProperty("pet.dynamic.download.name.template");
    this._configuration = configuration;
    this._state = RoomContentLoader.STATE_INITIALIZING;
    this.initFurnitureData();
    this.initPetData(configuration);
  }
  dispose() {
    if (!this._previewerDisposed) {
      for (let e of this._libraries.getValues()) e.dispose();
      this._libraries.dispose();
      this._events.dispose();
      this._activeObjectTypes.dispose();
      this._activeObjectTypeIds.dispose();
      this._wallItemTypes.dispose();
      this._roomContentLoaderWallItemTypeIds.dispose();
      this._petTypes.dispose();
      this._petColors.dispose();
      this._petLayers.dispose();
      this._furniRevisions.dispose();
      this._objectAliases.dispose();
      this._objectOriginalNames.dispose();
      this._objectAdUrls.dispose();
      for (let e of this._graphicAssetCollections.getValues()) e.dispose();
      this._graphicAssetCollections.dispose();
      this._additionalObjectTypeLibraries.dispose();
      for (let e of Object.keys(this._activeObjects)) delete this._activeObjects[e];
      for (let e of Object.keys(this._wallItems)) delete this._wallItems[e];
      for (let e of Object.keys(this._pets)) delete this._pets[e];
      this._stateEvents = null;
      this._sessionDataManager = null;
      this._configuration = null;
      this._visualizationFactory = null;
      this._iconAssets = null;
      this._iconListener = null;
      this._ignoredFurniTypes = null;
      this._previewerDisposed = true;
    }
  }
  initPetData(configuration) {
    let petNames = configuration.getProperty("pet.configuration").split(",");
    let petTypeId = 0;
    for (let petName of petNames) {
      this._pets[petName] = petTypeId;
      this._petTypes.add(petTypeId, petName);
      petTypeId++;
    }
  }
  initFurnitureData() {
    if (this._sessionDataManager == null) {
      this._waitingForSessionDataManager = true;
      return;
    }
    let furniData = this._sessionDataManager.getFurniData(this);
    if (furniData != null) {
      this._sessionDataManager.removeFurniDataListener(this);
      this.populateFurniData(furniData);
      this._furniDataPopulated = true;
      this.parseIgnoredFurniTypes();
      this.continueInitilization();
    }
  }
  parseIgnoredFurniTypes() {
    let property = this._configuration?.getProperty("gpu.ignored_furni") ?? "";
    if (property) {
      this._ignoredFurniTypes = property.split(",").map((type) => StringUtil.trim(type));
    }
  }
  isIgnoredFurniType(type) {
    return this._ignoredFurniTypes?.includes(type) ?? false;
  }
  populateFurniData(furniData) {
    for (let furni of furniData) {
      let typeId = furni.id;
      let typeName = furni.className;
      if (furni.hasIndexedColor) {
        typeName = `${typeName}*${furni.colourIndex}`;
      }
      if (furni.adUrl != null && furni.adUrl.length > 0) {
        this._objectAdUrls.add(typeName, furni.adUrl);
      }
      let className = furni.className;
      if (furni.type === "s") {
        this._activeObjectTypes.add(typeId, typeName);
        this._activeObjectTypeIds.add(typeName, typeId);
        if (this._activeObjects[className] == null) {
          this._activeObjects[className] = true;
        }
      } else {
        if (furni.type === "i") {
          if (typeName === "post.it") {
            typeName = "post_it";
            className = "post_it";
          }
          if (typeName === "post.it.vd") {
            typeName = "post_it_vd";
            className = "post_it_vd";
          }
          this._wallItemTypes.add(typeId, typeName);
          this._roomContentLoaderWallItemTypeIds.add(typeName, typeId);
          if (this._wallItems[className] == null) {
            this._wallItems[className] = true;
          }
        }
      }
      let value = this._furniRevisions.getValue(className) ?? 0;
      if (furni.revision > value) {
        this._furniRevisions.remove(className);
        this._furniRevisions.add(className, furni.revision);
      }
    }
  }
  continueInitilization() {
    if (this._furniDataPopulated) {
      this._state = RoomContentLoader.STATE_READY;
      this._stateEvents?.dispatchEvent?.(new FlashEvent(RoomContentLoader.CONTENT_LOADER_READY));
    }
  }
  setRoomObjectAlias(originalName, alias) {
    this._objectAliases.remove(originalName);
    this._objectAliases.add(originalName, alias);
    this._objectOriginalNames.remove(alias);
    this._objectOriginalNames.add(alias, originalName);
  }
  getRoomObjectAlias(originalName) {
    return this._objectAliases.getValue(originalName) ?? originalName;
  }
  getRoomObjectOriginalName(alias) {
    return this._objectOriginalNames.getValue(alias) ?? alias;
  }
  getObjectCategory(type) {
    return type == null
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED
      : this._activeObjects[type] != null
        ? RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
        : this._wallItems[type] != null
          ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
          : this._pets[type] != null
            ? RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
            : type.indexOf("poster") === 0
              ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
              : type === "room"
                ? RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM
                : type === RoomObjectUserTypes.USER ||
                    type === RoomObjectUserTypes.PET ||
                    type === RoomObjectUserTypes.BOT ||
                    type === RoomObjectUserTypes.RENTABLE_BOT
                  ? RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
                  : type === RoomContentLoader.TILE_CURSOR || type === RoomContentLoader.SELECTION_ARROW
                    ? RoomObjectCategoryEnum.OBJECT_CATEGORY_CURSOR
                    : RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
  }
  getPlaceHolderType(type) {
    return this._activeObjects[type] != null
      ? RoomContentLoader.PLACE_HOLDER
      : this._wallItems[type] != null
        ? RoomContentLoader.PLACE_HOLDER_WALL_ITEM
        : this._pets[type] != null
          ? RoomContentLoader.PLACE_HOLDER_PET
          : RoomContentLoader.PLACE_HOLDER_DEFAULT;
  }
  getPlaceHolderTypes() {
    return [...RoomContentLoader.PLACE_HOLDER_TYPES];
  }
  getActiveObjectType(typeId) {
    let value = this._activeObjectTypes.getValue(typeId) ?? null;
    value == null;
    return this.getObjectType(value);
  }
  getActiveObjectTypeId(typeName) {
    return this._activeObjectTypeIds.getValue(typeName) ?? -1;
  }
  getWallItemType(typeId, param = null) {
    let typeName = this._wallItemTypes.getValue(typeId) ?? null;
    if (typeName === "poster" && param != null) {
      typeName = typeName + param;
    }
    return this.getObjectType(typeName);
  }
  getWallItemTypeId(typeName) {
    return this._roomContentLoaderWallItemTypeIds.getValue(typeName) ?? -1;
  }
  getPetType(typeId) {
    return this._petTypes.getValue(typeId) ?? null;
  }
  getPetTypeId(typeName) {
    return this._pets[typeName] ?? -1;
  }
  getPetColor(petTypeId, paletteName) {
    return (this._petColors.getValue(petTypeId) ?? null)?.getValue(String(paletteName)) ?? null;
  }
  getPetColorsByTag(petTypeId, tag) {
    let value = this._petColors.getValue(petTypeId) ?? null;
    let petColors = [];
    if (value != null)
      for (let petColor of value.getValues())
        if (petColor.tag === tag) {
          petColors.push(petColor);
        }
    return petColors;
  }
  getPetLayerIdForTag(petTypeId, tag, size = 64) {
    let value = (this._petLayers.getValue(petTypeId) ?? null)?.getValue(String(size)) ?? null;
    return value == null ? -1 : (value.get(tag) ?? -1);
  }
  getPetDefaultPalette(petTypeId, layerTag) {
    let value = this._petColors.getValue(petTypeId) ?? null;
    if (value == null) return null;
    for (let petColor of value.getValues())
      if (petColor.layerTags.includes(layerTag) && petColor.isMaster) return petColor;
    return null;
  }
  getActiveObjectColorIndex(typeId) {
    return this.getObjectColorIndex(this._activeObjectTypes.getValue(typeId) ?? null);
  }
  getWallItemColorIndex(typeId) {
    return this.getObjectColorIndex(this._wallItemTypes.getValue(typeId) ?? null);
  }
  getRoomObjectAdURL(typeName) {
    return this._objectAdUrls.getValue(typeName) ?? "";
  }
  getObjectType(typeName) {
    if (typeName == null) return null;
    let index = typeName.indexOf("*");
    return index >= 0 ? typeName.substring(0, index) : typeName;
  }
  getObjectColorIndex(typeName) {
    if (typeName == null) return -1;
    let index = typeName.indexOf("*");
    return index >= 0 ? Number.parseInt(typeName.substring(index + 1), 10) : 0;
  }
  getContentType(type) {
    return type;
  }
  hasInternalContent(type) {
    type = RoomObjectUserTypes.getVisualizationType(type);
    return (
      type === RoomObjectVisualizationEnum.USER ||
      type === RoomObjectVisualizationEnum.SNOWBALL ||
      type === RoomObjectVisualizationEnum.SNOW_SPLASH
    );
  }
  getObjectRevision(type) {
    let objectCategory = this.getObjectCategory(type);
    return objectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
      objectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      ? (type.indexOf("poster") === 0 && (type = "poster"), this._furniRevisions.getValue(type) ?? 0)
      : 0;
  }
  getObjectContentURLs(type, param = null, isIcon = false) {
    let contentType = this.getContentType(type);
    switch (contentType) {
      case RoomContentLoader.PLACE_HOLDER:
        return [this.resolveLocalOrAssetBaseUrl("PlaceHolderFurniture.swf")];
      case RoomContentLoader.PLACE_HOLDER_WALL_ITEM:
        return [this.resolveLocalOrAssetBaseUrl("PlaceHolderWallItem.swf")];
      case RoomContentLoader.PLACE_HOLDER_PET:
        return [this.resolveLocalOrAssetBaseUrl("PlaceHolderPet.swf")];
      case RoomContentLoader.ROOM_CONTENT:
        return [this.resolveLocalOrAssetBaseUrl("HabboRoomContent.swf")];
      case RoomContentLoader.TILE_CURSOR:
        return [this.resolveLocalOrAssetBaseUrl("TileCursor.swf")];
      case RoomContentLoader.SELECTION_ARROW:
        return [this.resolveLocalOrAssetBaseUrl("SelectionArrow.swf")];
      default: {
        let objectCategory = this.getObjectCategory(contentType);
        if (
          objectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
          objectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
        ) {
          let roomObjectAlias = this.getRoomObjectAlias(contentType);
          let downloadName = isIcon ? this._iconDownloadNameTemplate : this._dynamicDownloadNameTemplate;
          downloadName = downloadName.replace(/%typeid%/, roomObjectAlias);
          downloadName = downloadName.replace(/%revision%/, String(this.getObjectRevision(contentType)));
          if (isIcon) {
            let hasColorParam = param != null && param !== "" && this._activeObjectTypeIds.hasKey(`${type}*${param}`);
            downloadName = downloadName.replace(/%param%/, hasColorParam ? `_${param}` : "");
          }
          return [`${this._dynamicDownloadUrl}${downloadName}`];
        }
        if (objectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          let petUrl = `${this._petDownloadUrl}${this._petDownloadNameTemplate}`;
          petUrl = petUrl.replace(/%type%/, contentType);
          return [petUrl];
        }
        return [];
      }
    }
  }
  resolveLocalOrAssetBaseUrl(fileName) {
    return this.fileProxy?.localFileExists(fileName)
      ? this.fileProxy.localFilePath(fileName)
      : `${this._petDownloadUrl}${fileName}`;
  }
  insertObjectContent(typeId, category, assetLibraryCollection) {
    if (assetLibraryCollection == null) return false;
    let assetLibraryType = this.getAssetLibraryType(assetLibraryCollection);
    if (assetLibraryType == null) return false;
    switch (category) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        this._activeObjectTypes.setProperty(typeId, assetLibraryType);
        this._activeObjectTypeIds.add(assetLibraryType, typeId);
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        this._wallItemTypes.setProperty(typeId, assetLibraryType);
        break;
      default:
        throw new Error(`Registering content library for unsupported category ${category}!`);
    }
    let libraryCollection = this.addAssetLibraryCollection(assetLibraryType, null);
    if (
      libraryCollection == null ||
      (libraryCollection.addAssetLibrary(assetLibraryCollection),
      !this.initializeGraphicAssetCollection(assetLibraryType, assetLibraryCollection))
    )
      return false;
    switch (category) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        if (this._activeObjects[assetLibraryType] == null) {
          this._activeObjects[assetLibraryType] = true;
        }
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        if (this._wallItems[assetLibraryType] == null) {
          this._wallItems[assetLibraryType] = true;
        }
        break;
      default:
        throw new Error(`Registering content library for unsupported category ${category}!`);
    }
    let roomContentLoadedEvent = new RoomContentLoadedEvent(
      RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS,
      assetLibraryType,
    );
    this.getAssetLibraryEventDispatcher(assetLibraryType, true)?.dispatchEvent?.(roomContentLoadedEvent);
    return true;
  }
  getObjectUrl(type, param) {
    let combinedType = null;
    if (type.includes(",")) {
      combinedType = type;
      type = combinedType.split(",")[0];
    }
    let urls =
      combinedType != null
        ? this.getObjectContentURLs(combinedType, param, true)
        : this.getObjectContentURLs(type, param, true);
    return urls.length > 0 ? urls[0] : null;
  }
  loadThumbnailContent(id, type, param, eventDispatcher) {
    let combinedType = null;
    if (type.includes(",")) {
      combinedType = type;
      type = combinedType.split(",")[0];
    }
    let urls =
      combinedType != null
        ? this.getObjectContentURLs(combinedType, param, true)
        : this.getObjectContentURLs(type, param, true);
    if (this._iconAssets == null || urls.length === 0) return false;
    for (let url of urls) {
      let assetFromFile = this._iconAssets.loadAssetFromFile(
        [type, param].join("_"),
        new URLRequest(url),
        "image/png",
        id,
      );
      assetFromFile.addEventListener?.(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onContentLoaded);
      assetFromFile.addEventListener?.(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onContentLoaded);
    }
    return true;
  }
  loadObjectContent(type, eventDispatcher) {
    if (type == null || type === "") return false;
    let combinedType = null;
    if (type.includes(",")) {
      combinedType = type;
      type = combinedType.split(",")[0];
    }
    if (this.getAssetLibrary(type) != null || this.getAssetLibraryEventDispatcher(type) != null) return false;
    let libraryCollection = this.addAssetLibraryCollection(type, eventDispatcher);
    if (libraryCollection == null || this.isIgnoredFurniType(type)) return false;
    let urls = combinedType != null ? this.getObjectContentURLs(combinedType) : this.getObjectContentURLs(type);
    if (urls.length === 0) return false;
    libraryCollection.addEventListener?.(AssetLibrary.ASSET_LIBRARY_LOADED, this.onContentLoaded);
    for (let url of urls) {
      let libraryLoader = new LibraryLoader();
      libraryCollection.loadFromFile(libraryLoader, true);
      libraryLoader.addEventListener?.(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.onContentLoadError);
      libraryLoader.load(new URLRequest(url));
    }
    return true;
  }
  onContentLoadError = __name((event) => {
    let target = event instanceof FlashEvent ? event.target : null;
    if (target != null)
      for (let placeHolderType of this.getPlaceHolderTypes()) {
        let objectContentURLs = this.getObjectContentURLs(placeHolderType);
        if (objectContentURLs.length > 0 && target.url != null && target.url.indexOf(objectContentURLs[0]) === 0) {
          Core.crash(`Failed to load asset: ${target.url}`, Core.ERROR_CATEGORY_DOWNLOAD_CRITICAL_ASSET);
          return;
        }
      }
  }, "onContentLoadError");
  onContentLoaded = __name((event) => {
    if (this.disposed || !(event instanceof FlashEvent)) return;
    if (event.target instanceof AssetLoaderStruct) {
      let { assetLoader: target, assetName: target2 } = event.target;
      let iconId = target.id;
      if (event.type === AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR) {
        queueMicrotask(() => this._iconListener?.iconLoaded(iconId, target2, false));
      } else {
        this._iconListener?.iconLoaded(iconId, target2, true);
      }
      return;
    }
    let target = event.target;
    if (target != null) {
      this.processLoadedLibrary(target);
    }
  }, "onContentLoaded");
  processLoadedLibrary(assetLibraryCollection) {
    let loaded = false;
    let type = this.getAssetLibraryType(assetLibraryCollection);
    type = type != null ? this.getRoomObjectOriginalName(type) : null;
    if (type != null) {
      loaded = this.initializeGraphicAssetCollection(type, assetLibraryCollection);
    }
    if (loaded && type != null && this._pets[type] != null) {
      this.extractPetDataFromLoadedContent(type);
    }
    let roomContentLoadedEvent = new RoomContentLoadedEvent(
      loaded ? RoomContentLoadedEvent.CONTENT_LOAD_SUCCESS : RoomContentLoadedEvent.CONTENT_LOAD_FAILURE,
      type ?? "",
    );
    this.getAssetLibraryEventDispatcher(type ?? "", true)?.dispatchEvent?.(roomContentLoadedEvent);
  }
  extractPetDataFromLoadedContent(petType) {
    let petTypeId = this._pets[petType];
    let graphicAssetCollection = this.getGraphicAssetCollection(petType);
    if (graphicAssetCollection != null) {
      let habboMap = new HabboMap();
      for (let paletteName of graphicAssetCollection.getPaletteNames()) {
        let paletteColors = graphicAssetCollection.getPaletteColors(paletteName);
        if (paletteColors == null || paletteColors.length < 2) continue;
        let paletteXML = graphicAssetCollection.getPaletteXML(paletteName);
        let breed = Number.parseInt(this.getXmlAttributeOrNull(paletteXML, "breed") ?? "0", 10);
        let colorTag = Number.parseInt(this.getXmlAttributeOrNull(paletteXML, "colortag") ?? "-1", 10);
        let xmlAttributeOrNull = this.getXmlAttributeOrNull(paletteXML, "tags");
        let layerTags = xmlAttributeOrNull != null && xmlAttributeOrNull !== "" ? xmlAttributeOrNull.split(",") : [];
        let isMaster = this.getXmlAttributeOrNull(paletteXML, "master") === "true";
        habboMap.add(
          paletteName,
          new PetColorResult(paletteColors[0], paletteColors[1], breed, colorTag, paletteName, isMaster, layerTags),
        );
      }
      this._petColors.add(petTypeId, habboMap);
    }
    let visualizationElement = this.xmlToDomElement(this.getVisualizationXML(petType));
    if (visualizationElement == null) return;
    let habboMap = new HabboMap();
    for (let visualizationNode of this.getChildElementsByTag(visualizationElement, "visualization")) {
      let map = new Map();
      let firstChildElementByTag = this.getFirstChildElementByTag(visualizationNode, "layers");
      if (firstChildElementByTag != null)
        for (let layer of this.getChildElementsByTag(firstChildElementByTag, "layer")) {
          let attribute = layer.getAttribute("tag");
          if (attribute) {
            map.set(attribute, Number.parseInt(layer.getAttribute("id") ?? "-1", 10));
          }
        }
      habboMap.add(visualizationNode.getAttribute("size") ?? "", map);
    }
    this._petLayers.add(petTypeId, habboMap);
  }
  initializeGraphicAssetCollection(type, assetLibraryCollection) {
    if (type == null || assetLibraryCollection == null) return false;
    let graphicAssetCollection = this.createGraphicAssetCollection(type, assetLibraryCollection);
    return graphicAssetCollection == null
      ? false
      : graphicAssetCollection.define(this.getAssetXML(type))
        ? true
        : (this.disposeGraphicAssetCollection(type), false);
  }
  extractObjectContent(libraryType, type) {
    let assetLibrary = this.getAssetLibrary(libraryType);
    return assetLibrary == null
      ? false
      : (this._additionalObjectTypeLibraries.add(type, libraryType),
        this.initializeGraphicAssetCollection(type, assetLibrary)
          ? true
          : (this._additionalObjectTypeLibraries.remove(type), false));
  }
  getAssetLibraryName(type) {
    return `${RoomContentLoader.ASSET_LIBRARY_NAME_PREFIX}${type}`;
  }
  getAssetLibrary(type) {
    let originalName = this.getContentType(type);
    originalName = this.getRoomObjectOriginalName(originalName);
    let library = this._libraries.getValue(this.getAssetLibraryName(originalName)) ?? null;
    if (library == null) {
      let value = this._additionalObjectTypeLibraries.getValue(originalName) ?? null;
      if (value != null) {
        originalName = this.getContentType(value);
        library = this._libraries.getValue(this.getAssetLibraryName(originalName)) ?? null;
      }
    }
    return library;
  }
  addAssetLibraryCollection(type, eventDispatcher) {
    let contentType = this.getContentType(type);
    let assetLibrary = this.getAssetLibrary(type);
    if (assetLibrary != null) return assetLibrary;
    let assetLibraryName = this.getAssetLibraryName(contentType);
    let assetLibraryCollection = new AssetLibraryCollection(assetLibraryName);
    this._libraries.add(assetLibraryName, assetLibraryCollection);
    if (eventDispatcher != null && this.getAssetLibraryEventDispatcher(type) == null) {
      this._events.add(contentType, eventDispatcher);
    }
    return assetLibraryCollection;
  }
  getAssetLibraryEventDispatcher(type, remove = false) {
    let contentType = this.getContentType(type);
    return remove ? (this._events.remove(contentType) ?? null) : (this._events.getValue(contentType) ?? null);
  }
  getIconAssetType(assetLoaderStruct) {
    if (assetLoaderStruct == null) return null;
    let nameParts = assetLoaderStruct.assetName.split("_");
    let colorIndex = Number.parseInt(nameParts.pop() ?? "0", 10);
    let baseName = nameParts.join("_");
    return colorIndex > 0 ? `${baseName}*${colorIndex}` : baseName;
  }
  getAssetLibraryType(assetLibraryCollection) {
    if (assetLibraryCollection == null) return null;
    let assetByName = assetLibraryCollection.getAssetByName("index");
    return this.getXmlAttributeOrNull(this.asXmlOrNull(assetByName?.content), "type");
  }
  getVisualizationType(type) {
    return this.getXmlAttributeOrNull(this.getIndexXML(type), "visualization") ?? "";
  }
  getLogicType(type) {
    return this.getXmlAttributeOrNull(this.getIndexXML(type), "logic") ?? "";
  }
  hasVisualizationXML(type) {
    return this.hasXML(type, "_visualization");
  }
  getVisualizationXML(type) {
    return this.getXML(type, "_visualization");
  }
  hasAssetXML(type) {
    return this.hasXML(type, "_assets");
  }
  getAssetXML(type) {
    return this.getXML(type, "_assets");
  }
  hasLogicXML(type) {
    return this.hasXML(type, "_logic");
  }
  getLogicXML(type) {
    return this.getXML(type, "_logic");
  }
  getXML(type, suffix) {
    let assetLibrary = this.getAssetLibrary(type);
    if (assetLibrary == null) return null;
    let contentType = this.getContentType(type);
    let roomObjectAlias = this.getRoomObjectAlias(contentType);
    let assetByName = assetLibrary.getAssetByName(`${roomObjectAlias}${suffix}`);
    return this.asXmlOrNull(assetByName?.content);
  }
  hasXML(type, suffix) {
    let assetLibrary = this.getAssetLibrary(type);
    if (assetLibrary == null) return false;
    let contentType = this.getContentType(type);
    let roomObjectAlias = this.getRoomObjectAlias(contentType);
    return assetLibrary.hasAsset(`${roomObjectAlias}${suffix}`);
  }
  addGraphicAsset(type, assetName, bitmapData, replace, s = true) {
    return this.getGraphicAssetCollection(type)?.addAsset(assetName, bitmapData, replace, 0, 0, false, false) ?? false;
  }
  createGraphicAssetCollection(type, assetLibraryCollection) {
    let graphicAssetCollection = this.getGraphicAssetCollection(type);
    if (graphicAssetCollection != null) return graphicAssetCollection;
    if (this._visualizationFactory == null) return null;
    let graphicAssetCollection2 = this._visualizationFactory.createGraphicAssetCollection();
    if (graphicAssetCollection2 != null) {
      graphicAssetCollection2.assetLibrary = assetLibraryCollection;
      this._graphicAssetCollections.add(type, graphicAssetCollection2);
    }
    return graphicAssetCollection2;
  }
  getGraphicAssetCollection(type) {
    return this._graphicAssetCollections.getValue(this.getContentType(type)) ?? null;
  }
  roomObjectCreated(roomObject, roomId) {
    roomObject?.getModelController()?.setString(RoomObjectVariableEnum.OBJECT_ROOM_ID, roomId, true);
  }
  disposeGraphicAssetCollection(type) {
    let graphicAssetCollection = this._graphicAssetCollections.remove(this.getContentType(type)) ?? null;
    return graphicAssetCollection == null ? false : (graphicAssetCollection.dispose(), true);
  }
  furniDataReady() {
    this.initFurnitureData();
  }
  setActiveObjectType(typeId, typeName) {
    this._activeObjectTypes.remove(typeId);
    this._activeObjectTypes.add(typeId, typeName);
  }
  compressAssets() {
    let placeHolderTypes = this.getPlaceHolderTypes();
    for (let i = this._graphicAssetCollections.length - 1; i >= 0; i--) {
      let key = this._graphicAssetCollections.getKey(i);
      if (key == null || placeHolderTypes.includes(key)) continue;
      let value = this._libraries.getValue(this.getAssetLibraryName(key)) ?? null;
      if (value != null)
        for (let j = 0; j < value.numAssets; j++) {
          let assetByIndex = value.getAssetByIndex(j);
          assetByIndex != null;
        }
    }
    this._lastAssetCompressionTime = getTimer();
  }
  purge() {
    if (this._previewerDisposed) return;
    let timer = getTimer();
    for (let i = this._graphicAssetCollections.length - 1; i >= 0; i--) {
      let key = this._graphicAssetCollections.getKey(i);
      if (key == null || RoomContentLoader.PLACE_HOLDER_TYPES.includes(key)) continue;
      let value = this._graphicAssetCollections.getValue(key) ?? null;
      if (
        value != null &&
        value.getReferenceCount() < 1 &&
        timer - value.getLastReferenceTimeStamp() >= RoomContentLoader.UNUSED_CONTENT_PURGE_DELAY_MS
      ) {
        this._graphicAssetCollections.remove(key);
        value.dispose();
        let assetLibraryName = this.getAssetLibraryName(key);
        let value2 = this._libraries.getValue(assetLibraryName) ?? null;
        if (value2 != null) {
          this._libraries.remove(assetLibraryName);
          value2.dispose();
        }
      }
    }
  }
  getIndexXML(type) {
    let assetLibrary = this.getAssetLibrary(type);
    return assetLibrary == null
      ? null
      : this.asXmlOrNull(
          assetLibrary.getAssetByName(`${type}_index`)?.content ?? assetLibrary.getAssetByName("index")?.content,
        );
  }
  asXmlOrNull(content) {
    return content instanceof xmlFactory ? content : null;
  }
  getXmlAttributeOrNull(xml, name) {
    if (xml == null) return null;
    let value = xml.attribute(name).toString();
    return value.length > 0 ? value : null;
  }
  xmlToDomElement(xml) {
    return xml?.toDomElement() ?? null;
  }
  getChildElementsByTag(element, tagName) {
    return Array.from(element.children).filter((child) => child.tagName === tagName);
  }
  getFirstChildElementByTag(element, tagName) {
    return this.getChildElementsByTag(element, tagName)[0] ?? null;
  }
};
