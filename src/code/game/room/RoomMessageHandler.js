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
  _sessionUserId = -1;
  _currentRoomId = 0;
  _guideId = -1;
  _guideRequesterId = -1;
  constructor(e) {
    this._roomCreator = e;
    this._roomPlaneParser = new RoomPlaneParser();
  }
  wrapMessageHandler(e) {
    return (...r) => {
      e(r[0]);
    };
  }
  dispose() {
    this._connection = null;
    this._roomCreator = null;
    this._roomPlaneParser?.dispose();
    this._roomPlaneParser = null;
    this._latestEntryTileEvent = null;
  }
  setCurrentRoom(e) {
    if (this._currentRoomId !== 0) {
      this._roomCreator?.disposeRoom(this._currentRoomId);
    }
    this._currentRoomId = e;
    this._latestEntryTileEvent = null;
  }
  resetCurrentRoom() {
    this._currentRoomId = 0;
    this._latestEntryTileEvent = null;
  }
  getRoomId(e) {
    return this._currentRoomId;
  }
  set connection(e) {
    if (!(this._connection != null || e == null)) {
      this._connection = e;
      e.addMessageEvent(new UserObjectEvent(this.wrapMessageHandler(this.onOwnUserEvent.bind(this))));
      e.addMessageEvent(new RoomReadyMessageEvent(this.wrapMessageHandler(this.onRoomReady.bind(this))));
      e.addMessageEvent(new RoomPropertyMessageEvent(this.wrapMessageHandler(this.onRoomProperty.bind(this))));
      e.addMessageEvent(new RoomEntryTileMessageEvent(this.wrapMessageHandler(this.onEntryTileData.bind(this))));
      e.addMessageEvent(new FloorHeightMapMessageEvent(this.wrapMessageHandler(this.onFloorHeightMap.bind(this))));
      e.addMessageEvent(new HeightMapMessageEvent(this.wrapMessageHandler(this.onHeightMap.bind(this))));
      e.addMessageEvent(new HeightMapUpdateMessageEvent(this.wrapMessageHandler(this.onHeightMapUpdate.bind(this))));
      e.addMessageEvent(
        new RoomVisualizationSettingsEvent(this.wrapMessageHandler(this.onRoomVisualizationSettings.bind(this))),
      );
      e.addMessageEvent(new FurnitureAliasesMessageEvent(this.wrapMessageHandler(this.onFurnitureAliases.bind(this))));
      e.addMessageEvent(new AreaHideMessageEvent(this.wrapMessageHandler(this.onAreaHide.bind(this))));
      e.addMessageEvent(new ObjectsMessageEvent(this.wrapMessageHandler(this.onObjects.bind(this))));
      e.addMessageEvent(new ObjectAddMessageEvent(this.wrapMessageHandler(this.onObjectAdd.bind(this))));
      e.addMessageEvent(new ObjectUpdateMessageEvent(this.wrapMessageHandler(this.onObjectUpdate.bind(this))));
      e.addMessageEvent(new ObjectDataUpdateMessageEvent(this.wrapMessageHandler(this.onObjectDataUpdate.bind(this))));
      e.addMessageEvent(
        new ObjectsDataUpdateMessageEvent(this.wrapMessageHandler(this.onObjectsDataUpdate.bind(this))),
      );
      e.addMessageEvent(
        new FurniRecolorUpdateMessageEvent(this.wrapMessageHandler(this.onFurniRecolorUpdate.bind(this))),
      );
      e.addMessageEvent(new ObjectRemoveMessageEvent(this.wrapMessageHandler(this.onObjectRemove.bind(this))));
      e.addMessageEvent(
        new ObjectRemoveMultipleMessageEvent(this.wrapMessageHandler(this.onObjectRemoveMultiple.bind(this))),
      );
      e.addMessageEvent(new ItemsMessageEvent(this.wrapMessageHandler(this.onItems.bind(this))));
      e.addMessageEvent(new ItemAddMessageEvent(this.wrapMessageHandler(this.onItemAdd.bind(this))));
      e.addMessageEvent(new ItemRemoveMessageEvent(this.wrapMessageHandler(this.onItemRemove.bind(this))));
      e.addMessageEvent(
        new ItemRemoveMultipleMessageEvent(this.wrapMessageHandler(this.onItemRemoveMultiple.bind(this))),
      );
      e.addMessageEvent(new ItemUpdateMessageEvent(this.wrapMessageHandler(this.onItemUpdate.bind(this))));
      e.addMessageEvent(new ItemStateUpdateMessageEvent(this.wrapMessageHandler(this.onItemStateUpdate.bind(this))));
      e.addMessageEvent(new ItemsStateUpdateMessageEvent(this.wrapMessageHandler(this.onItemsStateUpdate.bind(this))));
      e.addMessageEvent(new ItemDataUpdateMessageEvent(this.wrapMessageHandler(this.onItemDataUpdate.bind(this))));
      e.addMessageEvent(new UsersMessageEvent(this.wrapMessageHandler(this.onUsers.bind(this))));
      e.addMessageEvent(new UserUpdateMessageEvent(this.wrapMessageHandler(this.onUserUpdate.bind(this))));
      e.addMessageEvent(new UserRemoveMessageEvent(this.wrapMessageHandler(this.onUserRemove.bind(this))));
      e.addMessageEvent(new UserChangeMessageEvent(this.wrapMessageHandler(this.onUserChange.bind(this))));
      e.addMessageEvent(new ExpressionMessageEvent(this.wrapMessageHandler(this.onExpression.bind(this))));
      e.addMessageEvent(new DanceMessageEvent(this.wrapMessageHandler(this.onDance.bind(this))));
      e.addMessageEvent(new AvatarEffectMessageEvent(this.wrapMessageHandler(this.onAvatarEffect.bind(this))));
      e.addMessageEvent(new SleepMessageEvent(this.wrapMessageHandler(this.onAvatarSleep.bind(this))));
      e.addMessageEvent(new CarryObjectMessageEvent(this.wrapMessageHandler(this.onCarryObject.bind(this))));
      e.addMessageEvent(new UseObjectMessageEvent(this.wrapMessageHandler(this.onUseObject.bind(this))));
      e.addMessageEvent(new PetFigureUpdateEvent(this.wrapMessageHandler(this.onPetFigureUpdate.bind(this))));
      e.addMessageEvent(new SlideObjectBundleMessageEvent(this.wrapMessageHandler(this.onSlideUpdate.bind(this))));
      e.addMessageEvent(new WiredMovementsMessageEvent(this.wrapMessageHandler(this.onWiredMovements.bind(this))));
      e.addMessageEvent(
        new VariableFxConfigsMessageEvent(this.wrapMessageHandler(this.onVariableFxConfigs.bind(this))),
      );
      e.addMessageEvent(
        new VariableFxConfigsRemovedMessageEvent(this.wrapMessageHandler(this.onVariableFxConfigsRemoved.bind(this))),
      );
      e.addMessageEvent(new VariableFxStatusMessageEvent(this.wrapMessageHandler(this.onVariableFxStatus.bind(this))));
      e.addMessageEvent(
        new VariableFxStatusRemovedMessageEvent(this.wrapMessageHandler(this.onVariableFxStatusRemoved.bind(this))),
      );
      e.addMessageEvent(
        new WiredFurniTransparencyMessageEvent(this.wrapMessageHandler(this.onWiredFurniTransparency.bind(this))),
      );
      e.addMessageEvent(
        new WiredUserTransparencyMessageEvent(this.wrapMessageHandler(this.onWiredUserTransparency.bind(this))),
      );
      e.addMessageEvent(
        new WiredFurniHighlightMessageEvent(this.wrapMessageHandler(this.onWiredFurniHighlight.bind(this))),
      );
      e.addMessageEvent(
        new WiredUserHighlightMessageEvent(this.wrapMessageHandler(this.onWiredUserHighlight.bind(this))),
      );
      e.addMessageEvent(
        new WiredFurniVisualizationStateMessageEvent(
          this.wrapMessageHandler(this.onWiredFurniVisualizationState.bind(this)),
        ),
      );
      e.addMessageEvent(
        new WiredUserVisualizationStateMessageEvent(
          this.wrapMessageHandler(this.onWiredUserVisualizationState.bind(this)),
        ),
      );
      e.addMessageEvent(
        new FurnitureLabelsAndRegionsMessageEvent(this.wrapMessageHandler(this.onFurnitureLabelsAndRegions.bind(this))),
      );
      e.addMessageEvent(
        new FurnitureLabelsAndRegionsUpdateMessageEvent(
          this.wrapMessageHandler(this.onFurnitureLabelsAndRegionsUpdate.bind(this)),
        ),
      );
      e.addMessageEvent(new ChatMessageEvent(this.wrapMessageHandler(this.onChat.bind(this))));
      e.addMessageEvent(new WhisperMessageEvent(this.wrapMessageHandler(this.onChat.bind(this))));
      e.addMessageEvent(new ShoutMessageEvent(this.wrapMessageHandler(this.onChat.bind(this))));
      e.addMessageEvent(new UserTypingMessageEvent(this.wrapMessageHandler(this.onTypingStatus.bind(this))));
      e.addMessageEvent(new PetExperienceEvent(this.wrapMessageHandler(this.onPetExperience.bind(this))));
      e.addMessageEvent(new DiceValueMessageEvent(this.wrapMessageHandler(this.onDiceValue.bind(this))));
      e.addMessageEvent(new OneWayDoorStatusMessageEvent(this.wrapMessageHandler(this.onOneWayDoorStatus.bind(this))));
      e.addMessageEvent(new YouArePlayingGameMessageEvent(this.wrapMessageHandler(this.onPlayingGame.bind(this))));
      e.addMessageEvent(
        new YouAreNotSpectatorMessageEvent(this.wrapMessageHandler(this.onYouAreNotSpectator.bind(this))),
      );
      e.addMessageEvent(
        new ConfigurationItemStatesMessageEvent(this.wrapMessageHandler(this.onConfigurationItemStates.bind(this))),
      );
      e.addMessageEvent(
        new GamePlayerValueMessageEvent(this.wrapMessageHandler(this.onGamePlayerNumberValue.bind(this))),
      );
      e.addMessageEvent(new IgnoreResultMessageEvent(this.wrapMessageHandler(this.onIgnoreResult.bind(this))));
      e.addMessageEvent(
        new GuideSessionStartedMessageEvent(this.wrapMessageHandler(this.onGuideSessionStarted.bind(this))),
      );
      e.addMessageEvent(
        new GuideSessionEndedMessageEvent(this.wrapMessageHandler(this.onGuideSessionEnded.bind(this))),
      );
      e.addMessageEvent(
        new GuideSessionErrorMessageEvent(this.wrapMessageHandler(this.onGuideSessionError.bind(this))),
      );
      e.addMessageEvent(new SpecialRoomEffectMessageEvent(this.wrapMessageHandler(this.onSpecialRoomEvent.bind(this))));
      e.addMessageEvent(
        new BuildersClubPlacementWarningMessageEvent(this.wrapMessageHandler(this.onBCPlacementWarning.bind(this))),
      );
      e.addMessageEvent(
        new ObjectRemoveConfirmMessageEvent(this.wrapMessageHandler(this.onObjectRemoveConfirm.bind(this))),
      );
      e.addMessageEvent(new BlockUserUpdateMessageEvent(this.wrapMessageHandler(this.onBlockUserUpdate.bind(this))));
    }
  }
  onObjectRemoveConfirm(e) {
    if (!(e instanceof ObjectRemoveConfirmMessageEvent)) return;
    let r = e.getParser();
    let t = new PickupObjectMessageComposer(r.id, r.category, true);
    this._roomCreator?.windowManager?.confirm("${" + r.confirmTitle + "}", "${" + r.confirmBody + "}", 0, (i, s) => {
      i.dispose();
      if (s.type === WindowEvent.WINDOW_EVENT_OK) {
        e.connection?.send(t);
      }
    });
  }
  onBCPlacementWarning(e) {
    if (!(e instanceof BuildersClubPlacementWarningMessageEvent)) return;
    let r = e.getParser();
    if (r == null) return;
    let t =
      r.typeCode === BuildersClubPlacementWarningMessageParser.PLACEMENT_TYPE_FLOOR
        ? new BuildersClubPlaceRoomItemMessageComposer(r.pageId, r.offerId, r.extraParam, r.x, r.y, r.direction, true)
        : new BuildersClubPlaceWallItemMessageComposer(r.pageId, r.offerId, r.extraParam, r.wallLocation, true);
    this._roomCreator?.windowManager?.confirm("${generic.alert.title}", "${room.confirm.hide_room}", 0, (i, s) => {
      i.dispose();
      if (s.type === WindowEvent.WINDOW_EVENT_OK) {
        e.connection?.send(t);
      }
    });
  }
  onOwnUserEvent(e) {
    if (e instanceof UserObjectEvent) {
      this._sessionUserId = e.getParser().id;
    }
  }
  onRoomReady(e) {
    if (!(e instanceof RoomReadyMessageEvent)) return;
    let r = e.getParser();
    if (this._currentRoomId !== r.roomId) {
      this.setCurrentRoom(r.roomId);
    }
    this._roomCreator?.setWorldType(r.roomId, r.roomType);
  }
  onFurnitureAliases(e) {
    if (!(e instanceof FurnitureAliasesMessageEvent)) return;
    let r = e.getParser();
    for (let t = 0; t < r.aliasCount; t++) {
      let i = r.getName(t);
      let s = r.getAlias(t);
      if (i != null && s != null) {
        this._roomCreator?.setRoomObjectAlias(i, s);
      }
    }
  }
  onHeightMap(e) {
    if (!(e instanceof HeightMapMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    let t = new FurniStackingHeightMap(r.width, r.height);
    let i = this._roomCreator.configuration?.getInteger("room.stacking_blocked_mask_bit", 14) ?? 14;
    r.stackingBlockedMaskBit = i;
    for (let s = 0; s < r.height; s++)
      for (let o = 0; o < r.width; o++) {
        t.setTileHeight(o, s, r.getTileHeight(o, s));
        t.setStackingBlocked(o, s, r.getStackingBlocked(o, s));
        t.setIsRoomTile(o, s, r.isRoomTile(o, s));
      }
    this._roomCreator.setFurniStackingHeightMap(this._currentRoomId, t);
  }
  onHeightMapUpdate(e) {
    if (!(e instanceof HeightMapUpdateMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    let t = this._roomCreator.getFurniStackingHeightMap(this._currentRoomId);
    if (t == null) return;
    let i = this._roomCreator.configuration?.getInteger("room.stacking_blocked_mask_bit", 14) ?? 14;
    for (r.stackingBlockedMaskBit = i; r.next();) {
      t.setTileHeight(r.x, r.y, r.tileHeight);
      t.setStackingBlocked(r.x, r.y, r.isStackingBlocked);
      t.setIsRoomTile(r.x, r.y, r.isRoomTile);
    }
    this._roomCreator.refreshTileObjectMap(this._currentRoomId, "RoomMessageHandler.onHeightMapUpdate()");
  }
  onRoomVisualizationSettings(e) {
    if (!(e instanceof RoomVisualizationSettingsEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectRoomVisibilities(this._currentRoomId, !r.wallsHidden, true);
    this._roomCreator?.updateObjectRoomPlaneThicknesses(
      this._currentRoomId,
      r.wallThicknessMultiplier,
      r.floorThicknessMultiplier,
    );
  }
  onAreaHide(e) {
    if (!(e instanceof AreaHideMessageEvent)) return;
    let r = e.getParser().areaHideMessageData;
    if (r != null) {
      this._roomCreator?.updateAreaHide(
        this._currentRoomId,
        r.furniId,
        r.on,
        r.rootX,
        r.rootY,
        r.width,
        r.length,
        r.invert,
      );
    }
  }
  onRoomProperty(e) {
    if (!(e instanceof RoomPropertyMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectRoom(this._currentRoomId, r.floorType, r.wallType, r.landscapeType);
  }
  onEntryTileData(e) {
    if (e instanceof RoomEntryTileMessageEvent) {
      this._latestEntryTileEvent = e;
    }
  }
  onFloorHeightMap(e) {
    if (!(e instanceof FloorHeightMapMessageEvent) || this._roomCreator == null || this._roomPlaneParser == null)
      return;
    let r = e.getParser();
    let t = this._roomCreator.getLegacyGeometry(this._currentRoomId);
    if (t == null) return;
    this._roomPlaneParser.reset();
    this._roomPlaneParser.initializeTileMap(r.width, r.height);
    let i = -1;
    let s = -1;
    let o = 0;
    let d = 0;
    let c = this._latestEntryTileEvent?.getParser() ?? null;
    if (this._roomCreator.getFurniStackingHeightMap(this._currentRoomId) == null) return;
    for (let u = 0; u < r.height; u++)
      for (let p = 0; p < r.width; p++) {
        let m = r.getTileHeight(p, u);
        if (
          ((u > 0 && u < r.height - 1) || (p > 0 && p < r.width - 1)) &&
          m !== RoomPlaneParser.TILE_BLOCKED &&
          (c == null || (p === c.x && u === c.y))
        ) {
          if (
            r.getTileHeight(p, u - 1) === RoomPlaneParser.TILE_BLOCKED &&
            r.getTileHeight(p - 1, u) === RoomPlaneParser.TILE_BLOCKED &&
            r.getTileHeight(p, u + 1) === RoomPlaneParser.TILE_BLOCKED
          ) {
            i = p + 0.5;
            s = u;
            o = m;
            d = 90;
          }
          if (
            r.getTileHeight(p, u - 1) === RoomPlaneParser.TILE_BLOCKED &&
            r.getTileHeight(p - 1, u) === RoomPlaneParser.TILE_BLOCKED &&
            r.getTileHeight(p + 1, u) === RoomPlaneParser.TILE_BLOCKED
          ) {
            i = p;
            s = u + 0.5;
            o = m;
            d = 180;
          }
        }
        this._roomPlaneParser.setTileHeight(p, u, m);
      }
    this._roomPlaneParser.setTileHeight(Math.floor(i), Math.floor(s), o);
    this._roomPlaneParser.initializeFromTileData(r.fixedWallsHeight);
    this._roomPlaneParser.setTileHeight(Math.floor(i), Math.floor(s), o + this._roomPlaneParser.wallHeight);
    t.scale = r.scale;
    t.initialize(r.width, r.height, this._roomPlaneParser.floorHeight);
    for (let u = r.height - 1; u >= 0; u--)
      for (let p = r.width - 1; p >= 0; p--) t.setTileHeight(p, u, this._roomPlaneParser.getTileHeight(p, u));
    let l = this._roomPlaneParser.getXML();
    let b = createXmlElement("doors");
    b.appendChildElement("door", { x: i, y: s, z: o, dir: d });
    l.appendChild(b);
    let _ = new Vector3d(r.cameraInitX, r.cameraInitY, r.cameraInitZ);
    this._roomCreator.initializeRoom(this._currentRoomId, l, _, r.areaHideData);
  }
  onObjects(e) {
    if (!(e instanceof ObjectsMessageEvent)) return;
    let r = e.getParser();
    for (let t = 0; t < r.getObjectCount(); t++) this.addActiveObject(this._currentRoomId, r.getObject(t));
  }
  onObjectAdd(e) {
    if (e instanceof ObjectAddMessageEvent) {
      this.addActiveObject(this._currentRoomId, e.getParser().data);
    }
  }
  onObjectUpdate(e) {
    if (!(e instanceof ObjectUpdateMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser().data;
    if (r == null) return;
    let t = new Vector3d(r.x, r.y, r.z);
    let i = new Vector3d(r.dir);
    this._roomCreator.updateObjectFurniture(this._currentRoomId, r.id, t, i, r.state, r.data, r.extra);
    this._roomCreator.updateObjectFurnitureHeight(this._currentRoomId, r.id, r.sizeZ);
    this._roomCreator.updateObjectFurnitureExpiryTime(this._currentRoomId, r.id, r.expiryTime);
  }
  onObjectDataUpdate(e) {
    if (!(e instanceof ObjectDataUpdateMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateObjectFurniture(this._currentRoomId, r.id, null, null, r.state, r.data);
  }
  onObjectsDataUpdate(e) {
    if (!(e instanceof ObjectsDataUpdateMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    for (let t = 0; t < r.objectCount; t++) {
      let i = r.getObjectData(t);
      if (i != null) {
        this._roomCreator.updateObjectFurniture(this._currentRoomId, i.id, null, null, i.state, i.data);
      }
    }
  }
  onFurniRecolorUpdate(e) {
    if (this._roomCreator != null)
      for (let r of e.getParser().updates)
        this._roomCreator.updateFurnitureColor(this._currentRoomId, r.furniIds, r.red, r.green, r.blue);
  }
  onObjectRemove(e) {
    if (!(e instanceof ObjectRemoveMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    let t = this._currentRoomId;
    let i = r.id;
    let s = r.delay;
    let o = r.isExpired ? -1 : r.pickerId;
    let d = r.byInvisibleFurniManager;
    if (s > 0) {
      setTimeout(() => {
        this._roomCreator.disposeObjectFurniture(t, i, o, true, d);
      }, s);
    } else {
      this._roomCreator.disposeObjectFurniture(t, i, o, true, d);
    }
  }
  onObjectRemoveMultiple(e) {
    if (!(e instanceof ObjectRemoveMultipleMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    for (let t of r.ids)
      this._roomCreator.disposeObjectFurniture(this._currentRoomId, t, r.pickerId, false, r.byInvisibleFurniManager);
    this._roomCreator.refreshTileObjectMap(this._currentRoomId, "RoomEngine.onObjectRemoveMultiple()");
  }
  addActiveObject(e, r) {
    if (r == null || this._roomCreator == null) return;
    let t = new Vector3d(r.x, r.y, r.z);
    let i = new Vector3d(r.dir);
    if (r.staticClass != null) {
      this._roomCreator.addObjectFurnitureByName(e, r.id, r.staticClass, t, i, r.state, r.data, r.extra);
    } else {
      this._roomCreator.addObjectFurniture(
        e,
        r.id,
        r.type,
        t,
        i,
        r.state,
        r.data,
        r.extra,
        r.expiryTime,
        r.usagePolicy,
        r.ownerId,
        r.ownerName,
        true,
        true,
        r.sizeZ,
      );
    }
  }
  onItems(e) {
    if (!(e instanceof ItemsMessageEvent)) return;
    let r = e.getParser();
    for (let t = 0; t < r.getItemCount(); t++) this.addWallItem(this._currentRoomId, r.getItem(t));
  }
  onItemAdd(e) {
    if (e instanceof ItemAddMessageEvent) {
      this.addWallItem(this._currentRoomId, e.getParser().data);
    }
  }
  onItemRemove(e) {
    if (!(e instanceof ItemRemoveMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.disposeObjectWallItem(this._currentRoomId, r.itemId, r.pickerId, r.byInvisibleFurniManager);
  }
  onItemRemoveMultiple(e) {
    if (!(e instanceof ItemRemoveMultipleMessageEvent)) return;
    let r = e.getParser();
    for (let t of r.itemIds)
      this._roomCreator?.disposeObjectWallItem(this._currentRoomId, t, r.pickerId, r.byInvisibleFurniManager);
  }
  onItemUpdate(e) {
    if (!(e instanceof ItemUpdateMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    let t = this._roomCreator.getLegacyGeometry(this._currentRoomId);
    if (t == null) return;
    let i = r.data;
    if (i == null) return;
    let s = t.getLocation(i.wallX, i.wallY, i.localX, i.localY, i.dir);
    let o = new Vector3d(t.getDirection(i.dir));
    this._roomCreator.updateObjectWallItem(this._currentRoomId, i.id, s, o, i.state, i.data);
    this._roomCreator.updateObjectWallItemExpiryTime(this._currentRoomId, i.id, i.secondsToExpiration);
  }
  onItemStateUpdate(e) {
    if (!(e instanceof ItemStateUpdateMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectWallItemState(this._currentRoomId, r.id, r.state, r.itemData);
  }
  onItemsStateUpdate(e) {
    if (!(e instanceof ItemsStateUpdateMessageEvent)) return;
    let r = e.getParser();
    for (let t = 0; t < r.itemCount; t++) {
      let i = r.getItemData(t);
      if (i != null) {
        this._roomCreator?.updateObjectWallItemState(this._currentRoomId, i.id, i.state, i.itemData);
      }
    }
  }
  onItemDataUpdate(e) {
    if (!(e instanceof ItemDataUpdateMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectWallItemData(this._currentRoomId, r.id, r.itemData);
  }
  addWallItem(e, r) {
    if (r == null || this._roomCreator == null) return;
    let t = this._roomCreator.getLegacyGeometry(e);
    if (t == null) return;
    let i = r.isOldFormat
      ? t.getLocationOldFormat(r.y, r.z, r.dir)
      : t.getLocation(r.wallX, r.wallY, r.localX, r.localY, r.dir);
    let s = new Vector3d(t.getDirection(r.dir));
    this._roomCreator.addObjectWallItem(
      e,
      r.id,
      r.type,
      i,
      s,
      r.state,
      r.data,
      r.usagePolicy,
      r.ownerId,
      r.ownerName,
      r.secondsToExpiration,
    );
  }
  onUsers(e) {
    if (!(e instanceof UsersMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    for (let t = 0; t < r.getUserCount(); t++) {
      let i = r.getUser(t);
      if (i == null) continue;
      let s = new Vector3d(i.x, i.y, i.z);
      let o = new Vector3d(i.dir);
      let d = i.userType;
      this._roomCreator.addObjectUser(this._currentRoomId, i.roomIndex, s, o, i.dir, d, i.figure);
      if (i.webID === this._sessionUserId) {
        this._roomCreator.setOwnUserId(this._currentRoomId, i.roomIndex);
        this._roomCreator.updateObjectUserOwnUserAvatar(this._currentRoomId, i.roomIndex);
      }
      this._roomCreator.updateObjectUserFigure(
        this._currentRoomId,
        i.roomIndex,
        i.figure,
        i.sex,
        i.subType,
        i.isRiding,
      );
      if (
        RoomObjectUserTypes.getName(d) === RoomObjectUserTypes.PET &&
        this._roomCreator.getPetTypeId(i.figure) === PetTypeEnum.MONSTERPLANT
      ) {
        this._roomCreator.updateObjectUserPosture(this._currentRoomId, i.roomIndex, i.petPosture);
      }
      if (this._roomCreator.configuration?.getBoolean("avatar.ignored.bubble.enabled")) {
        this._roomCreator.updateObjectUserAction(
          this._currentRoomId,
          i.roomIndex,
          RoomObjectVariableEnum.AVATAR_IS_MUTED,
          Number(this._roomCreator.sessionDataManager?.isIgnored(i.webID) ?? false),
        );
      }
    }
    this.updateGuideMarker();
  }
  onUserUpdate(e) {
    if (!(e instanceof UserUpdateMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    let t = this._roomCreator.getRoom(this._currentRoomId);
    if (t == null) return;
    let i = t.getNumber(RoomVariableEnum.ROOM_Z_SCALE);
    for (let s = 0; s < r.userUpdateCount; s++) {
      let o = r.getUserUpdateData(s);
      if (o == null) continue;
      let d = o.localZ;
      if (i !== 0) {
        d /= i;
      }
      let c = new Vector3d(o.x, o.y, o.z + d);
      let f = new Vector3d(o.dir);
      let l = o.isMoving ? new Vector3d(o.targetX, o.targetY, o.targetZ) : null;
      this._roomCreator.updateObjectUser(
        this._currentRoomId,
        o.id,
        c,
        l,
        o.canStandUp,
        d,
        f,
        o.dirHead,
        Number.NaN,
        o.skipPositionUpdate,
        o.isMoving ? o.jumpingPower : 0,
      );
      let b = true;
      let _ = false;
      let u = RoomObjectVariableEnum.AVATAR_POSTURE_DEFAULT;
      let p = "";
      let m = false;
      let v = false;
      this._roomCreator.updateObjectUserFlatControl(this._currentRoomId, o.id, null);
      let w = o.actions.length;
      for (let I of o.actions)
        switch (I.actionType) {
          case "flatctrl":
            this._roomCreator.updateObjectUserFlatControl(this._currentRoomId, o.id, I.actionParameter);
            break;
          case "sign":
            if (w === 1) {
              b = false;
            }
            this._roomCreator.updateObjectUserAction(
              this._currentRoomId,
              o.id,
              RoomObjectVariableEnum.AVATAR_SIGN,
              Number.parseInt(I.actionParameter, 10),
            );
            break;
          case "gst":
            if (w === 1) {
              b = false;
            }
            this._roomCreator.updateObjectPetGesture(this._currentRoomId, o.id, I.actionParameter);
            break;
          case "wav":
          case "mv":
            v = true;
            _ = true;
            u = I.actionType;
            p = I.actionParameter;
            break;
          case "swim":
            m = true;
            _ = true;
            u = I.actionType;
            p = I.actionParameter;
            break;
          case "wf":
            break;
          case "trd":
            break;
          default:
            _ = true;
            u = I.actionType;
            p = I.actionParameter;
            break;
        }
      if (!v && m) {
        _ = true;
        u = "float";
      }
      if (_) {
        this._roomCreator.updateObjectUserPosture(this._currentRoomId, o.id, u, p);
      } else {
        if (b) {
          this._roomCreator.updateObjectUserPosture(
            this._currentRoomId,
            o.id,
            RoomObjectVariableEnum.AVATAR_POSTURE_DEFAULT,
            "",
          );
        }
      }
    }
    this.updateGuideMarker();
  }
  onUserRemove(e) {
    if (!(!(e instanceof UserRemoveMessageEvent) || this._roomCreator == null)) {
      this._roomCreator.disposeObjectUser(this._currentRoomId, e.getParser().id);
      this.updateGuideMarker();
    }
  }
  onUserChange(e) {
    if (e instanceof UserChangeMessageEvent) {
      this._roomCreator?.updateObjectUserFigure(this._currentRoomId, e.id, e.figure, e.sex);
    }
  }
  onPetFigureUpdate(e) {
    if (!(e instanceof PetFigureUpdateEvent)) return;
    let r = e.getParser();
    let t = r.figureData?.figureString ?? "";
    this._roomCreator?.updateObjectUserFigure(this._currentRoomId, r.roomIndex, t, "", "", r.isRiding);
  }
  onExpression(e) {
    if (!(e instanceof ExpressionMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      r.userId,
      RoomObjectVariableEnum.AVATAR_EXPRESSION,
      r.expressionType,
    );
  }
  onDance(e) {
    if (!(e instanceof DanceMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      r.userId,
      RoomObjectVariableEnum.AVATAR_DANCE,
      r.danceStyle,
    );
  }
  onAvatarEffect(e) {
    if (!(e instanceof AvatarEffectMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectUserEffect(this._currentRoomId, r.userId, r.effectId, r.delayMilliSeconds);
  }
  onAvatarSleep(e) {
    if (!(e instanceof SleepMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      r.userId,
      RoomObjectVariableEnum.AVATAR_SLEEP,
      r.sleeping ? 1 : 0,
    );
  }
  onCarryObject(e) {
    if (!(e instanceof CarryObjectMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      r.userId,
      RoomObjectVariableEnum.AVATAR_CARRY_OBJECT,
      r.itemType,
    );
  }
  onUseObject(e) {
    if (!(e instanceof UseObjectMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      r.userId,
      RoomObjectVariableEnum.AVATAR_USE_OBJECT,
      r.itemType,
    );
  }
  onSlideUpdate(e) {
    if (!(e instanceof SlideObjectBundleMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateObjectFurniture(this._currentRoomId, r.id, null, null, 1, null);
    this._roomCreator.updateObjectFurniture(this._currentRoomId, r.id, null, null, 2, null);
    for (let t of r.objectList)
      if (t != null) {
        this._roomCreator.updateObjectFurnitureLocation(this._currentRoomId, t.id, t.loc, null, t.target);
      }
    if (r.avatar != null) {
      this._roomCreator.updateObjectUser(this._currentRoomId, r.avatar.id, r.avatar.loc, r.avatar.target);
      this.setUserMovePosture(r.avatar.id, r.avatar.moveType);
    }
  }
  onWiredMovements(e) {
    if (this._roomCreator == null || !(e instanceof WiredMovementsMessageEvent)) return;
    let r = e.getParser();
    for (let t of r.userMoves) this.onWiredUserMove(t);
    for (let t of r.furniMoves) this.onWiredFurniMove(t);
    for (let t of r.wallItemMoves) this.onWiredWallItemMove(t);
    for (let t of r.userDirectionUpdates) this.onUserDirectionUpdate(t);
  }
  onVariableFxConfigs(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateVariableFxConfigs(this._currentRoomId, r.configs);
  }
  onVariableFxConfigsRemoved(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.removeVariableFxConfigs(this._currentRoomId, r.configIds);
  }
  onVariableFxStatus(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateVariableFxStatuses(this._currentRoomId, r.statuses);
  }
  onVariableFxStatusRemoved(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.removeVariableFxStatuses(this._currentRoomId, r.statuses);
  }
  onWiredFurniTransparency(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateWiredFurniTransparency(
      this._currentRoomId,
      r.furniIds,
      r.transparency,
      r.allowClickThrough,
      r.easingMode,
    );
  }
  onWiredFurniHighlight(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateWiredFurniHighlight(
      this._currentRoomId,
      r.furniIds,
      r.highlightType,
      r.strength,
      r.color,
      r.animationMode,
      r.easingMode,
    );
  }
  onWiredFurniVisualizationState(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.initializeWiredFurniVisualizationStates(this._currentRoomId, r.transparencies, r.highlights);
  }
  onWiredUserTransparency(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateWiredUserTransparency(
      this._currentRoomId,
      r.roomIndices,
      r.transparency,
      r.allowClickThrough,
      r.easingMode,
    );
  }
  onWiredUserHighlight(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateWiredUserHighlight(
      this._currentRoomId,
      r.roomIndices,
      r.highlightType,
      r.strength,
      r.color,
      r.animationMode,
      r.easingMode,
    );
  }
  onWiredUserVisualizationState(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.initializeWiredUserVisualizationStates(this._currentRoomId, r.transparencies, r.highlights);
  }
  onFurnitureLabelsAndRegions(e) {
    if (this._roomCreator != null) {
      this._roomCreator.replaceFurnitureLabelsAndRegions(this._currentRoomId, e.getParser().entries);
    }
  }
  onFurnitureLabelsAndRegionsUpdate(e) {
    if (this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateFurnitureLabelsAndRegions(this._currentRoomId, r.addedOrUpdated, r.removedIds);
  }
  onWiredFurniMove(e) {
    let r = new Vector3d((e.rotation % 8) * 45);
    this._roomCreator?.updateObjectFurnitureLocation(
      this._currentRoomId,
      e.furniId,
      this.roundLocation(e.source),
      r,
      this.roundLocation(e.target),
      e.animationTime,
      e.overshootingDistance,
      e.curveStrength,
    );
  }
  roundLocation(e) {
    let r = this._roomCreator?.getRoomGeometry(this._currentRoomId);
    if (r == null) return e;
    let t = r.getScreenPosition(e);
    if (t == null) return e;
    let i = new Vector3d(e.x, e.y, e.z + 0.01);
    let s = r.getScreenPosition(i);
    if (s == null) return e;
    let o = t.y;
    let d = (o - s.y) * 100;
    let c = o - Math.round(o);
    let f = e.z + c / d;
    return new Vector3d(e.x, e.y, f);
  }
  onWiredWallItemMove(e) {
    let r = this._roomCreator?.getLegacyGeometry(this._currentRoomId);
    if (r == null) return;
    let t = e.isDirectionRight ? LegacyWallGeometry.DIRECTION_RIGHT : LegacyWallGeometry.DIRECTION_LEFT;
    let i = r.getLocation(e.oldWallX, e.oldWallY, e.oldOffsetX, e.oldOffsetY, t);
    let s = r.getLocation(e.newWallX, e.newWallY, e.newOffsetX, e.newOffsetY, t);
    this._roomCreator?.updateObjectWallItemLocation(
      this._currentRoomId,
      e.itemId,
      this.roundLocation(i),
      this.roundLocation(s),
      e.animationTime,
    );
  }
  onWiredUserMove(e) {
    let r = false;
    if (e.moveType === SlideObjectMessageData.MOVE_TYPE_SLIDE) {
      r =
        ((
          this._roomCreator
            ?.getRoom(this._currentRoomId)
            ?.getObject(e.userIndex, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null
        )
          ?.getModel()
          ?.getNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP) ?? 0) > 0;
    }
    let t = new Vector3d((e.bodyDirection % 8) * 45);
    let i = (e.headDirection % 8) * 45;
    this._roomCreator?.updateObjectUser(
      this._currentRoomId,
      e.userIndex,
      this.roundLocation(e.source),
      this.roundLocation(e.target),
      r,
      0,
      t,
      i,
      e.animationTime,
      false,
      e.jumpPower,
    );
    this.setUserMovePosture(e.userIndex, e.moveType);
  }
  onUserDirectionUpdate(e) {
    let r = new Vector3d((e.bodyDirection % 8) * 45);
    let t = (e.bodyDirection % 8) * 45;
    this._roomCreator?.updateObjectUserDir(this._currentRoomId, e.userIndex, r, t);
  }
  setUserMovePosture(e, r) {
    let i =
      this._roomCreator?.getRoom(this._currentRoomId)?.getObject(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ??
      null;
    if (i == null || i.getType() === RoomObjectUserTypes.MONSTERPLANT) return;
    let s = i.getModel();
    let o = null;
    switch (r) {
      case SlideObjectMessageData.MOVE_TYPE_MOVE:
        o = "mv";
        break;
      case SlideObjectMessageData.MOVE_TYPE_SLIDE: {
        let d = s?.getString(RoomObjectVariableEnum.AVATAR_POSTURE) ?? "";
        o = d === "mv" ? "std" : d;
        break;
      }
    }
    if (o != null) {
      this._roomCreator?.updateObjectUserPosture(this._currentRoomId, e, o);
    }
  }
  styleIsNotification(e) {
    return (
      e === RoomMessageHandler.NOTIFICATION_STYLE_ID ||
      (e >= RoomMessageHandler.NOTIFICATION_RANGE_START && e < RoomMessageHandler.NOTIFICATION_STYLE_END)
    );
  }
  onChat(e) {
    if (this._roomCreator == null) return;
    let r = null;
    let t = this._roomCreator.roomSessionManager?.getSession(this._currentRoomId) ?? null;
    if (e instanceof ChatMessageEvent) r = e.getParser();
    else if (e instanceof WhisperMessageEvent) {
      r = e.getParser();
      if (r != null && t != null && r.userId === t.ownUserRoomId) return;
    } else if (e instanceof ShoutMessageEvent) {
      r = e.getParser();
    }
    if (!(r == null || r.userId < 0 || this.styleIsNotification(r.styleId))) {
      this._roomCreator.updateObjectUserGesture(this._currentRoomId, r.userId, r.gesture);
      this._roomCreator.updateObjectUserAction(
        this._currentRoomId,
        r.userId,
        RoomObjectVariableEnum.AVATAR_TALK,
        Math.ceil(r.text.length / 10),
      );
    }
  }
  onTypingStatus(e) {
    if (!(e instanceof UserTypingMessageEvent)) return;
    let r = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      r.userId,
      RoomObjectVariableEnum.AVATAR_IS_TYPING,
      r.isTyping ? 1 : 0,
    );
  }
  onPetExperience(e) {
    let r = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      r.petRoomIndex,
      RoomObjectVariableEnum.AVATAR_GAINED_EXPERIENCE,
      r.gainedExperience,
    );
  }
  onDiceValue(e) {
    if (!(e instanceof DiceValueMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateObjectFurniture(this._currentRoomId, r.id, null, null, r.value, new LegacyStuffData());
  }
  onOneWayDoorStatus(e) {
    if (!(e instanceof OneWayDoorStatusMessageEvent) || this._roomCreator == null) return;
    let r = e.getParser();
    this._roomCreator.updateObjectFurniture(this._currentRoomId, r.id, null, null, r.status, new LegacyStuffData());
  }
  onPlayingGame(e) {
    this._roomCreator?.setIsPlayingGame(this._currentRoomId, e.getParser().isPlaying);
  }
  onYouAreNotSpectator(e) {
    if (e.getParser().flatId !== this._currentRoomId) return;
    let t = this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId) ?? null;
    if (!(t == null || !t.isSpectatorMode)) {
      t.isSpectatorMode = false;
      this._roomCreator?.leaveSpectate();
    }
  }
  onConfigurationItemStates(e) {
    let r = e.getParser();
    this._roomCreator?.setHanditemControlBlocked(this._currentRoomId, r.isHanditemControlBlocked);
    this._roomCreator?.setChooserDisabled(this._currentRoomId, r.chooserDisabled);
    this._roomCreator?.setFreeFurniMovementsMode(this._currentRoomId, r.freeFurniMovementsEnabled);
    this._roomCreator?.setInvisibleFurni(this._currentRoomId, r.invisibleFurni);
  }
  onGamePlayerNumberValue(e) {
    if (!(e instanceof GamePlayerValueMessageEvent)) return;
    let r = e.getParser();
    let t = this.getRoomId(0);
    this._roomCreator?.updateObjectUserAction(t, r.userId, RoomObjectVariableEnum.AVATAR_NUMBER_VALUE, r.value);
  }
  onIgnoreResult(e) {
    if (
      !(e instanceof IgnoreResultMessageEvent) ||
      !this._roomCreator?.configuration?.getBoolean("avatar.ignored.bubble.enabled")
    )
      return;
    let t =
      (this._roomCreator.roomSessionManager?.getSession(this._currentRoomId) ?? null)?.userDataManager?.getUserData(
        e.userId,
      ) ?? null;
    if (t != null)
      switch (e.result) {
        case 1:
        case 2:
          this._roomCreator.updateObjectUserAction(
            this._currentRoomId,
            t.roomObjectId,
            RoomObjectVariableEnum.AVATAR_IS_MUTED,
            1,
          );
          break;
        case 3:
          this._roomCreator.updateObjectUserAction(
            this._currentRoomId,
            t.roomObjectId,
            RoomObjectVariableEnum.AVATAR_IS_MUTED,
            0,
          );
          break;
      }
  }
  onGuideSessionStarted(e) {
    if (!(e instanceof GuideSessionStartedMessageEvent)) return;
    let r = e.getParser();
    this._guideId = r.guideUserId;
    this._guideRequesterId = r.requesterUserId;
    this.updateGuideMarker();
  }
  onGuideSessionEnded(e) {
    this.removeGuideMarker();
  }
  onGuideSessionError(e) {
    this.removeGuideMarker();
  }
  onSpecialRoomEvent(e) {
    if (!(e instanceof SpecialRoomEffectMessageEvent) || this._roomCreator == null) return;
    switch (e.getParser().effectId) {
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
        let t = 0;
        let i = [29371, 16731195, 16764980, 10092288, 29371, 16731195, 16764980, 10092288, 0];
        let s = new Timer(1e3, i.length + 1);
        s.addEventListener(TimerEvent.TIMER, () => {
          let o = i[t++];
          this._roomCreator?.updateObjectRoomColor(this._currentRoomId, o, 176, t === i.length);
        });
        s.start();
        break;
      }
    }
  }
  updateGuideMarker() {
    let e = this._roomCreator?.sessionDataManager?.userId ?? -1;
    this.setUserGuideStatus(
      this._guideId,
      this._guideRequesterId === e ? AvatarGuideStatus.GUIDE : AvatarGuideStatus.NONE,
    );
    this.setUserGuideStatus(
      this._guideRequesterId,
      this._guideId === e ? AvatarGuideStatus.REQUESTER : AvatarGuideStatus.NONE,
    );
  }
  removeGuideMarker() {
    this.setUserGuideStatus(this._guideId, AvatarGuideStatus.NONE);
    this.setUserGuideStatus(this._guideRequesterId, AvatarGuideStatus.NONE);
    this._guideId = -1;
    this._guideRequesterId = -1;
  }
  setUserGuideStatus(e, r) {
    let i =
      (
        this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId) ?? null
      )?.userDataManager?.getUserDataByType(e, RoomObjectTypeEnum.OBJECT_TYPE_USER) ?? null;
    if (i != null) {
      this._roomCreator?.updateObjectUserAction(
        this._currentRoomId,
        i.roomObjectId,
        RoomObjectVariableEnum.AVATAR_GUIDE_STATUS,
        r,
      );
    }
  }
  onBlockUserUpdate(e) {
    if (!(e instanceof BlockUserUpdateMessageEvent)) return;
    let t =
      (this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId) ?? null)?.userDataManager?.getUserData(
        e.userId,
      ) ?? null;
    if (t != null) {
      this._roomCreator?.updateObjectUserBlocked(
        this._currentRoomId,
        t.roomObjectId,
        e.result === BlockUserUpdateMessageEvent.BLOCKED,
      );
    }
  }
};
