var RoomMessageHandler = class RoomMessageHandler {
  static {
    __name(this, "RoomMessageHandler");
  }
  static NOTIFICATION_STYLE_ID = 34;
  static NOTIFICATION_RANGE_START = 200;
  static NOTIFICATION_STYLE_END = 300;
  static EFFECT_ROOM_ROTATE = 0;
  static EFFECT_ROOM_SHAKE = 1;
  static EFFECT_ROOM_ZOOM = 2;
  static EFFECT_ROOM_DISCO = 3;
  _connection = null;
  _roomCreator = null;
  _roomPlaneParser = null;
  _latestEntryTileEvent = null;
  pendingUsers = new Map();
  _sessionUserId = -1;
  _currentRoomId = 0;
  _guideId = -1;
  _guideRequesterId = -1;
  constructor(roomCreator) {
    this._roomCreator = roomCreator;
    this._roomPlaneParser = new RoomPlaneParser();
  }
  wrapMessageHandler(handler) {
    return (...args) => {
      handler(args[0]);
    };
  }
  dispose() {
    this._connection = null;
    this._roomCreator = null;
    this._roomPlaneParser?.dispose();
    this._roomPlaneParser = null;
    this._latestEntryTileEvent = null;
    this.pendingUsers.clear();
  }
  setCurrentRoom(currentRoomId) {
    if (!(this._currentRoomId === currentRoomId && this._roomCreator?.getRoom(currentRoomId) == null)) {
      if (this._currentRoomId !== 0) {
        this._roomCreator?.disposeRoom(this._currentRoomId);
      }
      this._currentRoomId = currentRoomId;
      this._latestEntryTileEvent = null;
      this.pendingUsers.clear();
    }
  }
  resetCurrentRoom() {
    this._currentRoomId = 0;
    this._latestEntryTileEvent = null;
    this.pendingUsers.clear();
  }
  getRoomId(messageEvent) {
    return this._currentRoomId;
  }
  set connection(connection) {
    if (!(this._connection != null || connection == null)) {
      this._connection = connection;
      connection.addMessageEvent(new UserObjectEvent(this.wrapMessageHandler(this.onOwnUserEvent.bind(this))));
      connection.addMessageEvent(new RoomReadyMessageEvent(this.wrapMessageHandler(this.onRoomReady.bind(this))));
      connection.addMessageEvent(new RoomPropertyMessageEvent(this.wrapMessageHandler(this.onRoomProperty.bind(this))));
      connection.addMessageEvent(
        new RoomEntryTileMessageEvent(this.wrapMessageHandler(this.onEntryTileData.bind(this))),
      );
      connection.addMessageEvent(
        new FloorHeightMapMessageEvent(this.wrapMessageHandler(this.onFloorHeightMap.bind(this))),
      );
      connection.addMessageEvent(new HeightMapMessageEvent(this.wrapMessageHandler(this.onHeightMap.bind(this))));
      connection.addMessageEvent(
        new HeightMapUpdateMessageEvent(this.wrapMessageHandler(this.onHeightMapUpdate.bind(this))),
      );
      connection.addMessageEvent(
        new RoomVisualizationSettingsEvent(this.wrapMessageHandler(this.onRoomVisualizationSettings.bind(this))),
      );
      connection.addMessageEvent(
        new FurnitureAliasesMessageEvent(this.wrapMessageHandler(this.onFurnitureAliases.bind(this))),
      );
      connection.addMessageEvent(new AreaHideMessageEvent(this.wrapMessageHandler(this.onAreaHide.bind(this))));
      connection.addMessageEvent(new ObjectsMessageEvent(this.wrapMessageHandler(this.onObjects.bind(this))));
      connection.addMessageEvent(new ObjectAddMessageEvent(this.wrapMessageHandler(this.onObjectAdd.bind(this))));
      connection.addMessageEvent(new ObjectUpdateMessageEvent(this.wrapMessageHandler(this.onObjectUpdate.bind(this))));
      connection.addMessageEvent(
        new ObjectDataUpdateMessageEvent(this.wrapMessageHandler(this.onObjectDataUpdate.bind(this))),
      );
      connection.addMessageEvent(
        new ObjectsDataUpdateMessageEvent(this.wrapMessageHandler(this.onObjectsDataUpdate.bind(this))),
      );
      connection.addMessageEvent(
        new FurniRecolorUpdateMessageEvent(this.wrapMessageHandler(this.onFurniRecolorUpdate.bind(this))),
      );
      connection.addMessageEvent(new ObjectRemoveMessageEvent(this.wrapMessageHandler(this.onObjectRemove.bind(this))));
      connection.addMessageEvent(
        new ObjectRemoveMultipleMessageEvent(this.wrapMessageHandler(this.onObjectRemoveMultiple.bind(this))),
      );
      connection.addMessageEvent(new ItemsMessageEvent(this.wrapMessageHandler(this.onItems.bind(this))));
      connection.addMessageEvent(new ItemAddMessageEvent(this.wrapMessageHandler(this.onItemAdd.bind(this))));
      connection.addMessageEvent(new ItemRemoveMessageEvent(this.wrapMessageHandler(this.onItemRemove.bind(this))));
      connection.addMessageEvent(
        new ItemRemoveMultipleMessageEvent(this.wrapMessageHandler(this.onItemRemoveMultiple.bind(this))),
      );
      connection.addMessageEvent(new ItemUpdateMessageEvent(this.wrapMessageHandler(this.onItemUpdate.bind(this))));
      connection.addMessageEvent(
        new ItemStateUpdateMessageEvent(this.wrapMessageHandler(this.onItemStateUpdate.bind(this))),
      );
      connection.addMessageEvent(
        new ItemsStateUpdateMessageEvent(this.wrapMessageHandler(this.onItemsStateUpdate.bind(this))),
      );
      connection.addMessageEvent(
        new ItemDataUpdateMessageEvent(this.wrapMessageHandler(this.onItemDataUpdate.bind(this))),
      );
      connection.addMessageEvent(new UsersMessageEvent(this.wrapMessageHandler(this.onUsers.bind(this))));
      connection.addMessageEvent(new UserUpdateMessageEvent(this.wrapMessageHandler(this.onUserUpdate.bind(this))));
      connection.addMessageEvent(new UserRemoveMessageEvent(this.wrapMessageHandler(this.onUserRemove.bind(this))));
      connection.addMessageEvent(new UserChangeMessageEvent(this.wrapMessageHandler(this.onUserChange.bind(this))));
      connection.addMessageEvent(new ExpressionMessageEvent(this.wrapMessageHandler(this.onExpression.bind(this))));
      connection.addMessageEvent(new DanceMessageEvent(this.wrapMessageHandler(this.onDance.bind(this))));
      connection.addMessageEvent(new AvatarEffectMessageEvent(this.wrapMessageHandler(this.onAvatarEffect.bind(this))));
      connection.addMessageEvent(new SleepMessageEvent(this.wrapMessageHandler(this.onAvatarSleep.bind(this))));
      connection.addMessageEvent(new CarryObjectMessageEvent(this.wrapMessageHandler(this.onCarryObject.bind(this))));
      connection.addMessageEvent(new UseObjectMessageEvent(this.wrapMessageHandler(this.onUseObject.bind(this))));
      connection.addMessageEvent(new PetFigureUpdateEvent(this.wrapMessageHandler(this.onPetFigureUpdate.bind(this))));
      connection.addMessageEvent(
        new SlideObjectBundleMessageEvent(this.wrapMessageHandler(this.onSlideUpdate.bind(this))),
      );
      connection.addMessageEvent(
        new WiredMovementsMessageEvent(this.wrapMessageHandler(this.onWiredMovements.bind(this))),
      );
      connection.addMessageEvent(
        new VariableFxConfigsMessageEvent(this.wrapMessageHandler(this.onVariableFxConfigs.bind(this))),
      );
      connection.addMessageEvent(
        new VariableFxConfigsRemovedMessageEvent(this.wrapMessageHandler(this.onVariableFxConfigsRemoved.bind(this))),
      );
      connection.addMessageEvent(
        new VariableFxStatusMessageEvent(this.wrapMessageHandler(this.onVariableFxStatus.bind(this))),
      );
      connection.addMessageEvent(
        new VariableFxStatusRemovedMessageEvent(this.wrapMessageHandler(this.onVariableFxStatusRemoved.bind(this))),
      );
      connection.addMessageEvent(
        new WiredFurniTransparencyMessageEvent(this.wrapMessageHandler(this.onWiredFurniTransparency.bind(this))),
      );
      connection.addMessageEvent(
        new WiredUserTransparencyMessageEvent(this.wrapMessageHandler(this.onWiredUserTransparency.bind(this))),
      );
      connection.addMessageEvent(
        new WiredFurniHighlightMessageEvent(this.wrapMessageHandler(this.onWiredFurniHighlight.bind(this))),
      );
      connection.addMessageEvent(
        new WiredUserHighlightMessageEvent(this.wrapMessageHandler(this.onWiredUserHighlight.bind(this))),
      );
      connection.addMessageEvent(
        new WiredFurniVisualizationStateMessageEvent(
          this.wrapMessageHandler(this.onWiredFurniVisualizationState.bind(this)),
        ),
      );
      connection.addMessageEvent(
        new WiredUserVisualizationStateMessageEvent(
          this.wrapMessageHandler(this.onWiredUserVisualizationState.bind(this)),
        ),
      );
      connection.addMessageEvent(
        new FurnitureLabelsAndRegionsMessageEvent(this.wrapMessageHandler(this.onFurnitureLabelsAndRegions.bind(this))),
      );
      connection.addMessageEvent(
        new FurnitureLabelsAndRegionsUpdateMessageEvent(
          this.wrapMessageHandler(this.onFurnitureLabelsAndRegionsUpdate.bind(this)),
        ),
      );
      connection.addMessageEvent(new ChatMessageEvent(this.wrapMessageHandler(this.onChat.bind(this))));
      connection.addMessageEvent(new WhisperMessageEvent(this.wrapMessageHandler(this.onChat.bind(this))));
      connection.addMessageEvent(new ShoutMessageEvent(this.wrapMessageHandler(this.onChat.bind(this))));
      connection.addMessageEvent(new UserTypingMessageEvent(this.wrapMessageHandler(this.onTypingStatus.bind(this))));
      connection.addMessageEvent(new PetExperienceEvent(this.wrapMessageHandler(this.onPetExperience.bind(this))));
      connection.addMessageEvent(new DiceValueMessageEvent(this.wrapMessageHandler(this.onDiceValue.bind(this))));
      connection.addMessageEvent(
        new OneWayDoorStatusMessageEvent(this.wrapMessageHandler(this.onOneWayDoorStatus.bind(this))),
      );
      connection.addMessageEvent(
        new YouArePlayingGameMessageEvent(this.wrapMessageHandler(this.onPlayingGame.bind(this))),
      );
      connection.addMessageEvent(
        new YouAreNotSpectatorMessageEvent(this.wrapMessageHandler(this.onYouAreNotSpectator.bind(this))),
      );
      connection.addMessageEvent(
        new ConfigurationItemStatesMessageEvent(this.wrapMessageHandler(this.onConfigurationItemStates.bind(this))),
      );
      connection.addMessageEvent(
        new GamePlayerValueMessageEvent(this.wrapMessageHandler(this.onGamePlayerNumberValue.bind(this))),
      );
      connection.addMessageEvent(new IgnoreResultMessageEvent(this.wrapMessageHandler(this.onIgnoreResult.bind(this))));
      connection.addMessageEvent(
        new GuideSessionStartedMessageEvent(this.wrapMessageHandler(this.onGuideSessionStarted.bind(this))),
      );
      connection.addMessageEvent(
        new GuideSessionEndedMessageEvent(this.wrapMessageHandler(this.onGuideSessionEnded.bind(this))),
      );
      connection.addMessageEvent(
        new GuideSessionErrorMessageEvent(this.wrapMessageHandler(this.onGuideSessionError.bind(this))),
      );
      connection.addMessageEvent(
        new SpecialRoomEffectMessageEvent(this.wrapMessageHandler(this.onSpecialRoomEvent.bind(this))),
      );
      connection.addMessageEvent(
        new BuildersClubPlacementWarningMessageEvent(this.wrapMessageHandler(this.onBCPlacementWarning.bind(this))),
      );
      connection.addMessageEvent(
        new ObjectRemoveConfirmMessageEvent(this.wrapMessageHandler(this.onObjectRemoveConfirm.bind(this))),
      );
      connection.addMessageEvent(
        new BlockUserUpdateMessageEvent(this.wrapMessageHandler(this.onBlockUserUpdate.bind(this))),
      );
    }
  }
  onObjectRemoveConfirm(messageEvent) {
    if (!(messageEvent instanceof ObjectRemoveConfirmMessageEvent)) return;
    let parser = messageEvent.getParser();
    let pickupObjectMessageComposer = new PickupObjectMessageComposer(parser.id, parser.category, true);
    this._roomCreator?.windowManager?.confirm(
      "${" + parser.confirmTitle + "}",
      "${" + parser.confirmBody + "}",
      0,
      (window, windowEvent) => {
        window.dispose();
        if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK) {
          messageEvent.connection?.send(pickupObjectMessageComposer);
        }
      },
    );
  }
  onBCPlacementWarning(messageEvent) {
    if (!(messageEvent instanceof BuildersClubPlacementWarningMessageEvent)) return;
    let parser = messageEvent.getParser();
    if (parser == null) return;
    let composer =
      parser.typeCode === BuildersClubPlacementWarningMessageParser.PLACEMENT_TYPE_FLOOR
        ? new BuildersClubPlaceRoomItemMessageComposer(
            parser.pageId,
            parser.offerId,
            parser.extraParam,
            parser.x,
            parser.y,
            parser.direction,
            true,
          )
        : new BuildersClubPlaceWallItemMessageComposer(
            parser.pageId,
            parser.offerId,
            parser.extraParam,
            parser.wallLocation,
            true,
          );
    this._roomCreator?.windowManager?.confirm(
      "${generic.alert.title}",
      "${room.confirm.hide_room}",
      0,
      (window, windowEvent) => {
        window.dispose();
        if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK) {
          messageEvent.connection?.send(composer);
        }
      },
    );
  }
  onOwnUserEvent(messageEvent) {
    if (messageEvent instanceof UserObjectEvent) {
      this._sessionUserId = messageEvent.getParser().id;
    }
  }
  onRoomReady(messageEvent) {
    if (!(messageEvent instanceof RoomReadyMessageEvent)) return;
    let parser = messageEvent.getParser();
    this.pendingUsers.clear();
    this.setCurrentRoom(parser.roomId);
    this._roomCreator?.setWorldType(parser.roomId, parser.roomType);
  }
  onFurnitureAliases(messageEvent) {
    if (!(messageEvent instanceof FurnitureAliasesMessageEvent)) return;
    let parser = messageEvent.getParser();
    for (let i = 0; i < parser.aliasCount; i++) {
      let name = parser.getName(i);
      let alias = parser.getAlias(i);
      if (name != null && alias != null) {
        this._roomCreator?.setRoomObjectAlias(name, alias);
      }
    }
  }
  onHeightMap(messageEvent) {
    if (!(messageEvent instanceof HeightMapMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    let furniStackingHeightMap = new FurniStackingHeightMap(parser.width, parser.height);
    let integer = this._roomCreator.configuration?.getInteger("room.stacking_blocked_mask_bit", 14) ?? 14;
    parser.stackingBlockedMaskBit = integer;
    for (let i = 0; i < parser.height; i++)
      for (let j = 0; j < parser.width; j++) {
        furniStackingHeightMap.setTileHeight(j, i, parser.getTileHeight(j, i));
        furniStackingHeightMap.setStackingBlocked(j, i, parser.getStackingBlocked(j, i));
        furniStackingHeightMap.setIsRoomTile(j, i, parser.isRoomTile(j, i));
      }
    this._roomCreator.setFurniStackingHeightMap(this._currentRoomId, furniStackingHeightMap);
  }
  onHeightMapUpdate(messageEvent) {
    if (!(messageEvent instanceof HeightMapUpdateMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    let furniStackingHeightMap = this._roomCreator.getFurniStackingHeightMap(this._currentRoomId);
    if (furniStackingHeightMap == null) return;
    let integer = this._roomCreator.configuration?.getInteger("room.stacking_blocked_mask_bit", 14) ?? 14;
    for (parser.stackingBlockedMaskBit = integer; parser.next();) {
      furniStackingHeightMap.setTileHeight(parser.x, parser.y, parser.tileHeight);
      furniStackingHeightMap.setStackingBlocked(parser.x, parser.y, parser.isStackingBlocked);
      furniStackingHeightMap.setIsRoomTile(parser.x, parser.y, parser.isRoomTile);
    }
    this._roomCreator.refreshTileObjectMap(this._currentRoomId, "RoomMessageHandler.onHeightMapUpdate()");
  }
  onRoomVisualizationSettings(messageEvent) {
    if (!(messageEvent instanceof RoomVisualizationSettingsEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectRoomVisibilities(this._currentRoomId, !parser.wallsHidden, true);
    this._roomCreator?.updateObjectRoomPlaneThicknesses(
      this._currentRoomId,
      parser.wallThicknessMultiplier,
      parser.floorThicknessMultiplier,
    );
  }
  onAreaHide(messageEvent) {
    if (!(messageEvent instanceof AreaHideMessageEvent)) return;
    let areaHideMessageData = messageEvent.getParser().areaHideMessageData;
    if (areaHideMessageData != null) {
      this._roomCreator?.updateAreaHide(
        this._currentRoomId,
        areaHideMessageData.furniId,
        areaHideMessageData.on,
        areaHideMessageData.rootX,
        areaHideMessageData.rootY,
        areaHideMessageData.width,
        areaHideMessageData.length,
        areaHideMessageData.invert,
      );
    }
  }
  onRoomProperty(messageEvent) {
    if (!(messageEvent instanceof RoomPropertyMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectRoom(this._currentRoomId, parser.floorType, parser.wallType, parser.landscapeType);
  }
  onEntryTileData(latestEntryTileEvent) {
    if (latestEntryTileEvent instanceof RoomEntryTileMessageEvent) {
      this._latestEntryTileEvent = latestEntryTileEvent;
    }
  }
  onFloorHeightMap(messageEvent) {
    if (
      !(messageEvent instanceof FloorHeightMapMessageEvent) ||
      this._roomCreator == null ||
      this._roomPlaneParser == null
    )
      return;
    let parser = messageEvent.getParser();
    let legacyGeometry = this._roomCreator.getLegacyGeometry(this._currentRoomId);
    if (legacyGeometry == null) return;
    this._roomPlaneParser.reset();
    this._roomPlaneParser.initializeTileMap(parser.width, parser.height);
    let doorX = -1;
    let doorY = -1;
    let doorZ = 0;
    let doorDirection = 0;
    let entryTileParser = this._latestEntryTileEvent?.getParser() ?? null;
    if (this._roomCreator.getFurniStackingHeightMap(this._currentRoomId) == null) return;
    for (let i = 0; i < parser.height; i++)
      for (let j = 0; j < parser.width; j++) {
        let tileHeight = parser.getTileHeight(j, i);
        if (
          ((i > 0 && i < parser.height - 1) || (j > 0 && j < parser.width - 1)) &&
          tileHeight !== RoomPlaneParser.TILE_BLOCKED &&
          (entryTileParser == null || (j === entryTileParser.x && i === entryTileParser.y))
        ) {
          if (
            parser.getTileHeight(j, i - 1) === RoomPlaneParser.TILE_BLOCKED &&
            parser.getTileHeight(j - 1, i) === RoomPlaneParser.TILE_BLOCKED &&
            parser.getTileHeight(j, i + 1) === RoomPlaneParser.TILE_BLOCKED
          ) {
            doorX = j + 0.5;
            doorY = i;
            doorZ = tileHeight;
            doorDirection = 90;
          }
          if (
            parser.getTileHeight(j, i - 1) === RoomPlaneParser.TILE_BLOCKED &&
            parser.getTileHeight(j - 1, i) === RoomPlaneParser.TILE_BLOCKED &&
            parser.getTileHeight(j + 1, i) === RoomPlaneParser.TILE_BLOCKED
          ) {
            doorX = j;
            doorY = i + 0.5;
            doorZ = tileHeight;
            doorDirection = 180;
          }
        }
        this._roomPlaneParser.setTileHeight(j, i, tileHeight);
      }
    this._roomPlaneParser.setTileHeight(Math.floor(doorX), Math.floor(doorY), doorZ);
    this._roomPlaneParser.initializeFromTileData(parser.fixedWallsHeight);
    this._roomPlaneParser.setTileHeight(Math.floor(doorX), Math.floor(doorY), doorZ + this._roomPlaneParser.wallHeight);
    legacyGeometry.scale = parser.scale;
    legacyGeometry.initialize(parser.width, parser.height, this._roomPlaneParser.floorHeight);
    for (let i = parser.height - 1; i >= 0; i--)
      for (let j = parser.width - 1; j >= 0; j--)
        legacyGeometry.setTileHeight(j, i, this._roomPlaneParser.getTileHeight(j, i));
    let xml = this._roomPlaneParser.getXML();
    let xmlElement = createXmlElement("doors");
    xmlElement.appendChildElement("door", { x: doorX, y: doorY, z: doorZ, dir: doorDirection });
    xml.appendChild(xmlElement);
    let vector3d = new Vector3d(parser.cameraInitX, parser.cameraInitY, parser.cameraInitZ);
    this._roomCreator.initializeRoom(this._currentRoomId, xml, vector3d, parser.areaHideData);
  }
  onObjects(messageEvent) {
    if (!(messageEvent instanceof ObjectsMessageEvent)) return;
    let parser = messageEvent.getParser();
    for (let i = 0; i < parser.getObjectCount(); i++) this.addActiveObject(this._currentRoomId, parser.getObject(i));
  }
  onObjectAdd(messageEvent) {
    if (messageEvent instanceof ObjectAddMessageEvent) {
      this.addActiveObject(this._currentRoomId, messageEvent.getParser().data);
    }
  }
  onObjectUpdate(messageEvent) {
    if (!(messageEvent instanceof ObjectUpdateMessageEvent) || this._roomCreator == null) return;
    let data = messageEvent.getParser().data;
    if (data == null) return;
    let vector3d = new Vector3d(data.x, data.y, data.z);
    let vector3d2 = new Vector3d(data.dir);
    this._roomCreator.updateObjectFurniture(
      this._currentRoomId,
      data.id,
      vector3d,
      vector3d2,
      data.state,
      data.data,
      data.extra,
    );
    this._roomCreator.updateObjectFurnitureHeight(this._currentRoomId, data.id, data.sizeZ);
    this._roomCreator.updateObjectFurnitureExpiryTime(this._currentRoomId, data.id, data.expiryTime);
  }
  onObjectDataUpdate(messageEvent) {
    if (!(messageEvent instanceof ObjectDataUpdateMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateObjectFurniture(this._currentRoomId, parser.id, null, null, parser.state, parser.data);
  }
  onObjectsDataUpdate(messageEvent) {
    if (!(messageEvent instanceof ObjectsDataUpdateMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    for (let i = 0; i < parser.objectCount; i++) {
      let objectData = parser.getObjectData(i);
      if (objectData != null) {
        this._roomCreator.updateObjectFurniture(
          this._currentRoomId,
          objectData.id,
          null,
          null,
          objectData.state,
          objectData.data,
        );
      }
    }
  }
  onFurniRecolorUpdate(furniRecolorUpdateMessageEvent) {
    if (this._roomCreator != null)
      for (let update of furniRecolorUpdateMessageEvent.getParser().updates)
        this._roomCreator.updateFurnitureColor(
          this._currentRoomId,
          update.furniIds,
          update.red,
          update.green,
          update.blue,
        );
  }
  onObjectRemove(messageEvent) {
    if (!(messageEvent instanceof ObjectRemoveMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    let currentRoomId = this._currentRoomId;
    let objectId = parser.id;
    let delay = parser.delay;
    let pickerId = parser.isExpired ? -1 : parser.pickerId;
    let byInvisibleFurniManager = parser.byInvisibleFurniManager;
    if (delay > 0) {
      setTimeout(() => {
        this._roomCreator.disposeObjectFurniture(currentRoomId, objectId, pickerId, true, byInvisibleFurniManager);
      }, delay);
    } else {
      this._roomCreator.disposeObjectFurniture(currentRoomId, objectId, pickerId, true, byInvisibleFurniManager);
    }
  }
  onObjectRemoveMultiple(messageEvent) {
    if (!(messageEvent instanceof ObjectRemoveMultipleMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    for (let objectId of parser.ids)
      this._roomCreator.disposeObjectFurniture(
        this._currentRoomId,
        objectId,
        parser.pickerId,
        false,
        parser.byInvisibleFurniManager,
      );
    this._roomCreator.refreshTileObjectMap(this._currentRoomId, "RoomEngine.onObjectRemoveMultiple()");
  }
  addActiveObject(roomId, objectMessageData) {
    if (objectMessageData == null || this._roomCreator == null) return;
    let vector3d = new Vector3d(objectMessageData.x, objectMessageData.y, objectMessageData.z);
    let vector3d2 = new Vector3d(objectMessageData.dir);
    if (objectMessageData.staticClass != null) {
      this._roomCreator.addObjectFurnitureByName(
        roomId,
        objectMessageData.id,
        objectMessageData.staticClass,
        vector3d,
        vector3d2,
        objectMessageData.state,
        objectMessageData.data,
        objectMessageData.extra,
      );
    } else {
      this._roomCreator.addObjectFurniture(
        roomId,
        objectMessageData.id,
        objectMessageData.type,
        vector3d,
        vector3d2,
        objectMessageData.state,
        objectMessageData.data,
        objectMessageData.extra,
        objectMessageData.expiryTime,
        objectMessageData.usagePolicy,
        objectMessageData.ownerId,
        objectMessageData.ownerName,
        true,
        true,
        objectMessageData.sizeZ,
      );
    }
  }
  onItems(messageEvent) {
    if (!(messageEvent instanceof ItemsMessageEvent)) return;
    let parser = messageEvent.getParser();
    for (let i = 0; i < parser.getItemCount(); i++) this.addWallItem(this._currentRoomId, parser.getItem(i));
  }
  onItemAdd(messageEvent) {
    if (messageEvent instanceof ItemAddMessageEvent) {
      this.addWallItem(this._currentRoomId, messageEvent.getParser().data);
    }
  }
  onItemRemove(messageEvent) {
    if (!(messageEvent instanceof ItemRemoveMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.disposeObjectWallItem(
      this._currentRoomId,
      parser.itemId,
      parser.pickerId,
      parser.byInvisibleFurniManager,
    );
  }
  onItemRemoveMultiple(messageEvent) {
    if (!(messageEvent instanceof ItemRemoveMultipleMessageEvent)) return;
    let parser = messageEvent.getParser();
    for (let itemId of parser.itemIds)
      this._roomCreator?.disposeObjectWallItem(
        this._currentRoomId,
        itemId,
        parser.pickerId,
        parser.byInvisibleFurniManager,
      );
  }
  onItemUpdate(messageEvent) {
    if (!(messageEvent instanceof ItemUpdateMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    let legacyGeometry = this._roomCreator.getLegacyGeometry(this._currentRoomId);
    if (legacyGeometry == null) return;
    let data = parser.data;
    if (data == null) return;
    let location = legacyGeometry.getLocation(data.wallX, data.wallY, data.localX, data.localY, data.dir);
    let vector3d = new Vector3d(legacyGeometry.getDirection(data.dir));
    this._roomCreator.updateObjectWallItem(this._currentRoomId, data.id, location, vector3d, data.state, data.data);
    this._roomCreator.updateObjectWallItemExpiryTime(this._currentRoomId, data.id, data.secondsToExpiration);
  }
  onItemStateUpdate(messageEvent) {
    if (!(messageEvent instanceof ItemStateUpdateMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectWallItemState(this._currentRoomId, parser.id, parser.state, parser.itemData);
  }
  onItemsStateUpdate(messageEvent) {
    if (!(messageEvent instanceof ItemsStateUpdateMessageEvent)) return;
    let parser = messageEvent.getParser();
    for (let i = 0; i < parser.itemCount; i++) {
      let itemData = parser.getItemData(i);
      if (itemData != null) {
        this._roomCreator?.updateObjectWallItemState(
          this._currentRoomId,
          itemData.id,
          itemData.state,
          itemData.itemData,
        );
      }
    }
  }
  onItemDataUpdate(messageEvent) {
    if (!(messageEvent instanceof ItemDataUpdateMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectWallItemData(this._currentRoomId, parser.id, parser.itemData);
  }
  addWallItem(roomId, itemMessageData) {
    if (itemMessageData == null || this._roomCreator == null) return;
    let legacyGeometry = this._roomCreator.getLegacyGeometry(roomId);
    if (legacyGeometry == null) return;
    let location = itemMessageData.isOldFormat
      ? legacyGeometry.getLocationOldFormat(itemMessageData.y, itemMessageData.z, itemMessageData.dir)
      : legacyGeometry.getLocation(
          itemMessageData.wallX,
          itemMessageData.wallY,
          itemMessageData.localX,
          itemMessageData.localY,
          itemMessageData.dir,
        );
    let vector3d = new Vector3d(legacyGeometry.getDirection(itemMessageData.dir));
    this._roomCreator.addObjectWallItem(
      roomId,
      itemMessageData.id,
      itemMessageData.type,
      location,
      vector3d,
      itemMessageData.state,
      itemMessageData.data,
      itemMessageData.usagePolicy,
      itemMessageData.ownerId,
      itemMessageData.ownerName,
      itemMessageData.secondsToExpiration,
    );
  }
  onUsers(messageEvent) {
    if (!(messageEvent instanceof UsersMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    let isRoomPending = this._roomCreator.getRoom(this._currentRoomId) == null;
    for (let i = 0; i < parser.getUserCount(); i++) {
      let user = parser.getUser(i);
      if (user != null) {
        if (isRoomPending) {
          this.pendingUsers.set(user.roomIndex, { user });
          if (user.webID === this._sessionUserId) {
            this._roomCreator.setOwnUserId(this._currentRoomId, user.roomIndex);
          }
        } else {
          this.addUser(user);
        }
      }
    }
    if (!isRoomPending) {
      this.updateGuideMarker();
    }
  }
  flushPendingUsers(appName, siteId) {
    if (
      appName !== this._currentRoomId ||
      this.pendingUsers.size === 0 ||
      this._roomCreator?.getRoom(appName) !== siteId
    )
      return;
    let number = siteId.getNumber(RoomVariableEnum.ROOM_Z_SCALE);
    for (let { user: isSandbox, update: payload } of this.pendingUsers.values()) {
      this.addUser(isSandbox, true);
      if (payload != null) {
        this.applyUserUpdate(payload, number);
      }
    }
    this.pendingUsers.clear();
    this.updateGuideMarker();
  }
  addUser(user, isOwnUserKnown = false) {
    if (this._roomCreator == null) return;
    let vector3d = new Vector3d(user.x, user.y, user.z);
    let vector3d2 = new Vector3d(user.dir);
    let userType = user.userType;
    this._roomCreator.addObjectUser(
      this._currentRoomId,
      user.roomIndex,
      vector3d,
      vector3d2,
      user.dir,
      userType,
      user.figure,
    );
    if (user.webID === this._sessionUserId) {
      if (!isOwnUserKnown) {
        this._roomCreator.setOwnUserId(this._currentRoomId, user.roomIndex);
      }
      this._roomCreator.updateObjectUserOwnUserAvatar(this._currentRoomId, user.roomIndex);
    }
    this._roomCreator.updateObjectUserFigure(
      this._currentRoomId,
      user.roomIndex,
      user.figure,
      user.sex,
      user.subType,
      user.isRiding,
    );
    if (
      RoomObjectUserTypes.getName(userType) === RoomObjectUserTypes.PET &&
      this._roomCreator.getPetTypeId(user.figure) === PetTypeEnum.MONSTERPLANT
    ) {
      this._roomCreator.updateObjectUserPosture(this._currentRoomId, user.roomIndex, user.petPosture);
    }
    if (this._roomCreator.configuration?.getBoolean("avatar.ignored.bubble.enabled")) {
      this._roomCreator.updateObjectUserAction(
        this._currentRoomId,
        user.roomIndex,
        RoomObjectVariableEnum.AVATAR_IS_MUTED,
        Number(this._roomCreator.sessionDataManager?.isIgnored(user.webID) ?? false),
      );
    }
  }
  onUserUpdate(messageEvent) {
    if (!(messageEvent instanceof UserUpdateMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    let room = this._roomCreator.getRoom(this._currentRoomId);
    let number = room?.getNumber(RoomVariableEnum.ROOM_Z_SCALE) ?? 1;
    for (let i = 0; i < parser.userUpdateCount; i++) {
      let userUpdateData = parser.getUserUpdateData(i);
      if (userUpdateData != null)
        if (room == null) {
          let pendingEntry = this.pendingUsers.get(userUpdateData.id);
          if (pendingEntry != null) {
            pendingEntry.update = userUpdateData;
          }
        } else this.applyUserUpdate(userUpdateData, number);
    }
    if (room != null) {
      this.updateGuideMarker();
    }
  }
  applyUserUpdate(userUpdateData, number) {
    if (this._roomCreator == null) return;
    let height = userUpdateData.localZ;
    if (number !== 0) {
      height /= number;
    }
    let vector3d = new Vector3d(userUpdateData.x, userUpdateData.y, userUpdateData.z + height);
    let vector3d2 = new Vector3d(userUpdateData.dir);
    let targetLocation = userUpdateData.isMoving
      ? new Vector3d(userUpdateData.targetX, userUpdateData.targetY, userUpdateData.targetZ)
      : null;
    this._roomCreator.updateObjectUser(
      this._currentRoomId,
      userUpdateData.id,
      vector3d,
      targetLocation,
      userUpdateData.canStandUp,
      height,
      vector3d2,
      userUpdateData.dirHead,
      Number.NaN,
      userUpdateData.skipPositionUpdate,
      userUpdateData.isMoving ? userUpdateData.jumpingPower : 0,
    );
    let useDefaultPosture = true;
    let hasPosture = false;
    let posture = RoomObjectVariableEnum.AVATAR_POSTURE_DEFAULT;
    let postureParameter = "";
    let isSwimming = false;
    let isWaveOrMove = false;
    this._roomCreator.updateObjectUserFlatControl(this._currentRoomId, userUpdateData.id, null);
    let length = userUpdateData.actions.length;
    for (let action of userUpdateData.actions)
      switch (action.actionType) {
        case "flatctrl":
          this._roomCreator.updateObjectUserFlatControl(this._currentRoomId, userUpdateData.id, action.actionParameter);
          break;
        case "sign":
          if (length === 1) {
            useDefaultPosture = false;
          }
          this._roomCreator.updateObjectUserAction(
            this._currentRoomId,
            userUpdateData.id,
            RoomObjectVariableEnum.AVATAR_SIGN,
            Number.parseInt(action.actionParameter, 10),
          );
          break;
        case "gst":
          if (length === 1) {
            useDefaultPosture = false;
          }
          this._roomCreator.updateObjectPetGesture(this._currentRoomId, userUpdateData.id, action.actionParameter);
          break;
        case "wav":
        case "mv":
          isWaveOrMove = true;
          hasPosture = true;
          posture = action.actionType;
          postureParameter = action.actionParameter;
          break;
        case "swim":
          isSwimming = true;
          hasPosture = true;
          posture = action.actionType;
          postureParameter = action.actionParameter;
          break;
        case "wf":
          break;
        case "trd":
          break;
        default:
          hasPosture = true;
          posture = action.actionType;
          postureParameter = action.actionParameter;
          break;
      }
    if (!isWaveOrMove && isSwimming) {
      hasPosture = true;
      posture = "float";
    }
    if (hasPosture) {
      this._roomCreator.updateObjectUserPosture(this._currentRoomId, userUpdateData.id, posture, postureParameter);
    } else {
      if (useDefaultPosture) {
        this._roomCreator.updateObjectUserPosture(
          this._currentRoomId,
          userUpdateData.id,
          RoomObjectVariableEnum.AVATAR_POSTURE_DEFAULT,
          "",
        );
      }
    }
  }
  onUserRemove(messageEvent) {
    if (!(messageEvent instanceof UserRemoveMessageEvent) || this._roomCreator == null) return;
    let userId = messageEvent.getParser().id;
    this.pendingUsers.delete(userId);
    this._roomCreator.disposeObjectUser(this._currentRoomId, userId);
    this.updateGuideMarker();
  }
  onUserChange(messageEvent) {
    if (messageEvent instanceof UserChangeMessageEvent) {
      this._roomCreator?.updateObjectUserFigure(
        this._currentRoomId,
        messageEvent.id,
        messageEvent.figure,
        messageEvent.sex,
      );
    }
  }
  onPetFigureUpdate(messageEvent) {
    if (!(messageEvent instanceof PetFigureUpdateEvent)) return;
    let parser = messageEvent.getParser();
    let figureString = parser.figureData?.figureString ?? "";
    this._roomCreator?.updateObjectUserFigure(
      this._currentRoomId,
      parser.roomIndex,
      figureString,
      "",
      "",
      parser.isRiding,
    );
  }
  onExpression(messageEvent) {
    if (!(messageEvent instanceof ExpressionMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      parser.userId,
      RoomObjectVariableEnum.AVATAR_EXPRESSION,
      parser.expressionType,
    );
  }
  onDance(messageEvent) {
    if (!(messageEvent instanceof DanceMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      parser.userId,
      RoomObjectVariableEnum.AVATAR_DANCE,
      parser.danceStyle,
    );
  }
  onAvatarEffect(messageEvent) {
    if (!(messageEvent instanceof AvatarEffectMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectUserEffect(
      this._currentRoomId,
      parser.userId,
      parser.effectId,
      parser.delayMilliSeconds,
    );
  }
  onAvatarSleep(messageEvent) {
    if (!(messageEvent instanceof SleepMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      parser.userId,
      RoomObjectVariableEnum.AVATAR_SLEEP,
      parser.sleeping ? 1 : 0,
    );
  }
  onCarryObject(messageEvent) {
    if (!(messageEvent instanceof CarryObjectMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      parser.userId,
      RoomObjectVariableEnum.AVATAR_CARRY_OBJECT,
      parser.itemType,
    );
  }
  onUseObject(messageEvent) {
    if (!(messageEvent instanceof UseObjectMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      parser.userId,
      RoomObjectVariableEnum.AVATAR_USE_OBJECT,
      parser.itemType,
    );
  }
  onSlideUpdate(messageEvent) {
    if (!(messageEvent instanceof SlideObjectBundleMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateObjectFurniture(this._currentRoomId, parser.id, null, null, 1, null);
    this._roomCreator.updateObjectFurniture(this._currentRoomId, parser.id, null, null, 2, null);
    for (let slideObject of parser.objectList)
      if (slideObject != null) {
        this._roomCreator.updateObjectFurnitureLocation(
          this._currentRoomId,
          slideObject.id,
          slideObject.loc,
          null,
          slideObject.target,
        );
      }
    if (parser.avatar != null) {
      this._roomCreator.updateObjectUser(
        this._currentRoomId,
        parser.avatar.id,
        parser.avatar.loc,
        parser.avatar.target,
      );
      this.setUserMovePosture(parser.avatar.id, parser.avatar.moveType);
    }
  }
  onWiredMovements(messageEvent) {
    if (this._roomCreator == null || !(messageEvent instanceof WiredMovementsMessageEvent)) return;
    let parser = messageEvent.getParser();
    for (let userMove of parser.userMoves) this.onWiredUserMove(userMove);
    for (let furniMove of parser.furniMoves) this.onWiredFurniMove(furniMove);
    for (let wallItemMove of parser.wallItemMoves) this.onWiredWallItemMove(wallItemMove);
    for (let directionUpdate of parser.userDirectionUpdates) this.onUserDirectionUpdate(directionUpdate);
  }
  onVariableFxConfigs(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateVariableFxConfigs(this._currentRoomId, parser.configs);
  }
  onVariableFxConfigsRemoved(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.removeVariableFxConfigs(this._currentRoomId, parser.configIds);
  }
  onVariableFxStatus(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateVariableFxStatuses(this._currentRoomId, parser.statuses);
  }
  onVariableFxStatusRemoved(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.removeVariableFxStatuses(this._currentRoomId, parser.statuses);
  }
  onWiredFurniTransparency(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateWiredFurniTransparency(
      this._currentRoomId,
      parser.furniIds,
      parser.transparency,
      parser.allowClickThrough,
      parser.easingMode,
    );
  }
  onWiredFurniHighlight(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateWiredFurniHighlight(
      this._currentRoomId,
      parser.furniIds,
      parser.highlightType,
      parser.strength,
      parser.color,
      parser.animationMode,
      parser.easingMode,
    );
  }
  onWiredFurniVisualizationState(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.initializeWiredFurniVisualizationStates(
      this._currentRoomId,
      parser.transparencies,
      parser.highlights,
    );
  }
  onWiredUserTransparency(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateWiredUserTransparency(
      this._currentRoomId,
      parser.roomIndices,
      parser.transparency,
      parser.allowClickThrough,
      parser.easingMode,
    );
  }
  onWiredUserHighlight(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateWiredUserHighlight(
      this._currentRoomId,
      parser.roomIndices,
      parser.highlightType,
      parser.strength,
      parser.color,
      parser.animationMode,
      parser.easingMode,
    );
  }
  onWiredUserVisualizationState(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.initializeWiredUserVisualizationStates(
      this._currentRoomId,
      parser.transparencies,
      parser.highlights,
    );
  }
  onFurnitureLabelsAndRegions(messageEvent) {
    if (this._roomCreator != null) {
      this._roomCreator.replaceFurnitureLabelsAndRegions(this._currentRoomId, messageEvent.getParser().entries);
    }
  }
  onFurnitureLabelsAndRegionsUpdate(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateFurnitureLabelsAndRegions(this._currentRoomId, parser.addedOrUpdated, parser.removedIds);
  }
  onWiredFurniMove(wiredFurniMoveMessageData) {
    let vector3d = new Vector3d((wiredFurniMoveMessageData.rotation % 8) * 45);
    this._roomCreator?.updateObjectFurnitureLocation(
      this._currentRoomId,
      wiredFurniMoveMessageData.furniId,
      this.roundLocation(wiredFurniMoveMessageData.source),
      vector3d,
      this.roundLocation(wiredFurniMoveMessageData.target),
      wiredFurniMoveMessageData.animationTime,
      wiredFurniMoveMessageData.overshootingDistance,
      wiredFurniMoveMessageData.curveStrength,
    );
  }
  roundLocation(vector3d) {
    let roomGeometry = this._roomCreator?.getRoomGeometry(this._currentRoomId);
    if (roomGeometry == null) return vector3d;
    let screenPosition = roomGeometry.getScreenPosition(vector3d);
    if (screenPosition == null) return vector3d;
    let vector3d2 = new Vector3d(vector3d.x, vector3d.y, vector3d.z + 0.01);
    let raisedScreenPosition = roomGeometry.getScreenPosition(vector3d2);
    if (raisedScreenPosition == null) return vector3d;
    let screenY = screenPosition.y;
    let pixelsPerUnit = (screenY - raisedScreenPosition.y) * 100;
    let subPixelOffset = screenY - Math.round(screenY);
    let z = vector3d.z + subPixelOffset / pixelsPerUnit;
    return new Vector3d(vector3d.x, vector3d.y, z);
  }
  onWiredWallItemMove(wiredWallItemMoveMessageData) {
    let legacyGeometry = this._roomCreator?.getLegacyGeometry(this._currentRoomId);
    if (legacyGeometry == null) return;
    let direction = wiredWallItemMoveMessageData.isDirectionRight
      ? LegacyWallGeometry.DIRECTION_RIGHT
      : LegacyWallGeometry.DIRECTION_LEFT;
    let location = legacyGeometry.getLocation(
      wiredWallItemMoveMessageData.oldWallX,
      wiredWallItemMoveMessageData.oldWallY,
      wiredWallItemMoveMessageData.oldOffsetX,
      wiredWallItemMoveMessageData.oldOffsetY,
      direction,
    );
    let newLocation = legacyGeometry.getLocation(
      wiredWallItemMoveMessageData.newWallX,
      wiredWallItemMoveMessageData.newWallY,
      wiredWallItemMoveMessageData.newOffsetX,
      wiredWallItemMoveMessageData.newOffsetY,
      direction,
    );
    this._roomCreator?.updateObjectWallItemLocation(
      this._currentRoomId,
      wiredWallItemMoveMessageData.itemId,
      this.roundLocation(location),
      this.roundLocation(newLocation),
      wiredWallItemMoveMessageData.animationTime,
    );
  }
  onWiredUserMove(wiredUserMoveMessageData) {
    let canStandUp = false;
    if (wiredUserMoveMessageData.moveType === SlideObjectMessageData.MOVE_TYPE_SLIDE) {
      canStandUp =
        ((
          this._roomCreator
            ?.getRoom(this._currentRoomId)
            ?.getObject(wiredUserMoveMessageData.userIndex, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null
        )
          ?.getModel()
          ?.getNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP) ?? 0) > 0;
    }
    let vector3d = new Vector3d((wiredUserMoveMessageData.bodyDirection % 8) * 45);
    let headDirection = (wiredUserMoveMessageData.headDirection % 8) * 45;
    this._roomCreator?.updateObjectUser(
      this._currentRoomId,
      wiredUserMoveMessageData.userIndex,
      this.roundLocation(wiredUserMoveMessageData.source),
      this.roundLocation(wiredUserMoveMessageData.target),
      canStandUp,
      0,
      vector3d,
      headDirection,
      wiredUserMoveMessageData.animationTime,
      false,
      wiredUserMoveMessageData.jumpPower,
    );
    this.setUserMovePosture(wiredUserMoveMessageData.userIndex, wiredUserMoveMessageData.moveType);
  }
  onUserDirectionUpdate(userDirectionUpdateMessageData) {
    let vector3d = new Vector3d((userDirectionUpdateMessageData.bodyDirection % 8) * 45);
    let headDirection = (userDirectionUpdateMessageData.bodyDirection % 8) * 45;
    this._roomCreator?.updateObjectUserDir(
      this._currentRoomId,
      userDirectionUpdateMessageData.userIndex,
      vector3d,
      headDirection,
    );
  }
  setUserMovePosture(objectId, moveType) {
    let object =
      this._roomCreator
        ?.getRoom(this._currentRoomId)
        ?.getObject(objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null;
    if (object == null || object.getType() === RoomObjectUserTypes.MONSTERPLANT) return;
    let model = object.getModel();
    let posture = null;
    switch (moveType) {
      case SlideObjectMessageData.MOVE_TYPE_MOVE:
        posture = "mv";
        break;
      case SlideObjectMessageData.MOVE_TYPE_SLIDE: {
        let string = model?.getString(RoomObjectVariableEnum.AVATAR_POSTURE) ?? "";
        posture = string === "mv" ? "std" : string;
        break;
      }
    }
    if (posture != null) {
      this._roomCreator?.updateObjectUserPosture(this._currentRoomId, objectId, posture);
    }
  }
  styleIsNotification(styleId) {
    return (
      styleId === RoomMessageHandler.NOTIFICATION_STYLE_ID ||
      (styleId >= RoomMessageHandler.NOTIFICATION_RANGE_START && styleId < RoomMessageHandler.NOTIFICATION_STYLE_END)
    );
  }
  onChat(messageEvent) {
    if (this._roomCreator == null) return;
    let parser = null;
    let session = this._roomCreator.roomSessionManager?.getSession(this._currentRoomId) ?? null;
    if (messageEvent instanceof ChatMessageEvent) parser = messageEvent.getParser();
    else if (messageEvent instanceof WhisperMessageEvent) {
      parser = messageEvent.getParser();
      if (parser != null && session != null && parser.userId === session.ownUserRoomId) return;
    } else if (messageEvent instanceof ShoutMessageEvent) {
      parser = messageEvent.getParser();
    }
    if (!(parser == null || parser.userId < 0 || this.styleIsNotification(parser.styleId))) {
      this._roomCreator.updateObjectUserGesture(this._currentRoomId, parser.userId, parser.gesture);
      this._roomCreator.updateObjectUserAction(
        this._currentRoomId,
        parser.userId,
        RoomObjectVariableEnum.AVATAR_TALK,
        Math.ceil(parser.text.length / 10),
      );
    }
  }
  onTypingStatus(messageEvent) {
    if (!(messageEvent instanceof UserTypingMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      parser.userId,
      RoomObjectVariableEnum.AVATAR_IS_TYPING,
      parser.isTyping ? 1 : 0,
    );
  }
  onPetExperience(petExperienceEvent) {
    let parser = petExperienceEvent.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      parser.petRoomIndex,
      RoomObjectVariableEnum.AVATAR_GAINED_EXPERIENCE,
      parser.gainedExperience,
    );
  }
  onDiceValue(messageEvent) {
    if (!(messageEvent instanceof DiceValueMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateObjectFurniture(
      this._currentRoomId,
      parser.id,
      null,
      null,
      parser.value,
      new LegacyStuffData(),
    );
  }
  onOneWayDoorStatus(messageEvent) {
    if (!(messageEvent instanceof OneWayDoorStatusMessageEvent) || this._roomCreator == null) return;
    let parser = messageEvent.getParser();
    this._roomCreator.updateObjectFurniture(
      this._currentRoomId,
      parser.id,
      null,
      null,
      parser.status,
      new LegacyStuffData(),
    );
  }
  onPlayingGame(youArePlayingGameMessageEvent) {
    this._roomCreator?.setIsPlayingGame(this._currentRoomId, youArePlayingGameMessageEvent.getParser().isPlaying);
  }
  onYouAreNotSpectator(youAreNotSpectatorMessageEvent) {
    if (youAreNotSpectatorMessageEvent.getParser().flatId !== this._currentRoomId) return;
    let session = this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId) ?? null;
    if (!(session == null || !session.isSpectatorMode)) {
      session.isSpectatorMode = false;
      this._roomCreator?.leaveSpectate();
    }
  }
  onConfigurationItemStates(configurationItemStatesMessageEvent) {
    let parser = configurationItemStatesMessageEvent.getParser();
    let session = this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId);
    if (session != null) {
      session.isHanditemControlBlocked = parser.isHanditemControlBlocked;
    }
    this._roomCreator?.setHanditemControlBlocked(this._currentRoomId, parser.roomHanditemControlBlocked);
    this._roomCreator?.setChooserDisabled(this._currentRoomId, parser.chooserDisabled);
    this._roomCreator?.setFreeFurniMovementsMode(this._currentRoomId, parser.invisibleFurni);
    this._roomCreator?.setInvisibleFurni(this._currentRoomId, parser.roomInvisibleFurni);
  }
  onGamePlayerNumberValue(messageEvent) {
    if (!(messageEvent instanceof GamePlayerValueMessageEvent)) return;
    let parser = messageEvent.getParser();
    let roomId = this.getRoomId(0);
    this._roomCreator?.updateObjectUserAction(
      roomId,
      parser.userId,
      RoomObjectVariableEnum.AVATAR_NUMBER_VALUE,
      parser.value,
    );
  }
  onIgnoreResult(messageEvent) {
    if (
      !(messageEvent instanceof IgnoreResultMessageEvent) ||
      !this._roomCreator?.configuration?.getBoolean("avatar.ignored.bubble.enabled")
    )
      return;
    let userData =
      (this._roomCreator.roomSessionManager?.getSession(this._currentRoomId) ?? null)?.userDataManager?.getUserData(
        messageEvent.userId,
      ) ?? null;
    if (userData != null)
      switch (messageEvent.result) {
        case 1:
        case 2:
          this._roomCreator.updateObjectUserAction(
            this._currentRoomId,
            userData.roomObjectId,
            RoomObjectVariableEnum.AVATAR_IS_MUTED,
            1,
          );
          break;
        case 3:
          this._roomCreator.updateObjectUserAction(
            this._currentRoomId,
            userData.roomObjectId,
            RoomObjectVariableEnum.AVATAR_IS_MUTED,
            0,
          );
          break;
      }
  }
  onGuideSessionStarted(messageEvent) {
    if (!(messageEvent instanceof GuideSessionStartedMessageEvent)) return;
    let parser = messageEvent.getParser();
    this._guideId = parser.guideUserId;
    this._guideRequesterId = parser.requesterUserId;
    this.updateGuideMarker();
  }
  onGuideSessionEnded(messageEvent) {
    this.removeGuideMarker();
  }
  onGuideSessionError(messageEvent) {
    this.removeGuideMarker();
  }
  onSpecialRoomEvent(messageEvent) {
    if (!(messageEvent instanceof SpecialRoomEffectMessageEvent) || this._roomCreator == null) return;
    switch (messageEvent.getParser().effectId) {
      case RoomMessageHandler.EFFECT_ROOM_ROTATE:
        RoomRotatingEffect.init(250, 5e3);
        RoomRotatingEffect.turnVisualizationOn();
        break;
      case RoomMessageHandler.EFFECT_ROOM_SHAKE:
        RoomShakingEffect.init(250, 5e3);
        RoomShakingEffect.turnVisualizationOn();
        break;
      case RoomMessageHandler.EFFECT_ROOM_ZOOM:
        this._roomCreator.roomSessionManager?.events?.dispatchEvent?.(
          new RoomEngineZoomEvent(this._currentRoomId, -1, true),
        );
        break;
      case RoomMessageHandler.EFFECT_ROOM_DISCO: {
        let colorIndex = 0;
        let colors = [29371, 16731195, 16764980, 10092288, 29371, 16731195, 16764980, 10092288, 0];
        let timer = new Timer(1e3, colors.length + 1);
        timer.addEventListener(TimerEvent.TIMER, () => {
          let color = colors[colorIndex++];
          this._roomCreator?.updateObjectRoomColor(this._currentRoomId, color, 176, colorIndex === colors.length);
        });
        timer.start();
        break;
      }
    }
  }
  updateGuideMarker() {
    let userId = this._roomCreator?.sessionDataManager?.userId ?? -1;
    this.setUserGuideStatus(
      this._guideId,
      this._guideRequesterId === userId ? AvatarGuideStatus.GUIDE : AvatarGuideStatus.NONE,
    );
    this.setUserGuideStatus(
      this._guideRequesterId,
      this._guideId === userId ? AvatarGuideStatus.REQUESTER : AvatarGuideStatus.NONE,
    );
  }
  removeGuideMarker() {
    this.setUserGuideStatus(this._guideId, AvatarGuideStatus.NONE);
    this.setUserGuideStatus(this._guideRequesterId, AvatarGuideStatus.NONE);
    this._guideId = -1;
    this._guideRequesterId = -1;
  }
  setUserGuideStatus(userId, status) {
    let userDataByType =
      (
        this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId) ?? null
      )?.userDataManager?.getUserDataByType(userId, RoomObjectTypeEnum.OBJECT_TYPE_USER) ?? null;
    if (userDataByType != null) {
      this._roomCreator?.updateObjectUserAction(
        this._currentRoomId,
        userDataByType.roomObjectId,
        RoomObjectVariableEnum.AVATAR_GUIDE_STATUS,
        status,
      );
    }
  }
  onBlockUserUpdate(messageEvent) {
    if (!(messageEvent instanceof BlockUserUpdateMessageEvent)) return;
    let userData =
      (this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId) ?? null)?.userDataManager?.getUserData(
        messageEvent.userId,
      ) ?? null;
    if (userData != null) {
      this._roomCreator?.updateObjectUserBlocked(
        this._currentRoomId,
        userData.roomObjectId,
        messageEvent.result === BlockUserUpdateMessageEvent.BLOCKED,
      );
    }
  }
};
