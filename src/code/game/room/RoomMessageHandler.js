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
    return (...t) => {
      e(t[0]);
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
    let t = e.getParser();
    let r = new PickupObjectMessageComposer(t.id, t.category, true);
    this._roomCreator?.windowManager?.confirm("${" + t.confirmTitle + "}", "${" + t.confirmBody + "}", 0, (a, s) => {
      a.dispose();
      if (s.type === WindowEvent.WINDOW_EVENT_OK) {
        e.connection?.send(r);
      }
    });
  }
  onBCPlacementWarning(e) {
    if (!(e instanceof BuildersClubPlacementWarningMessageEvent)) return;
    let t = e.getParser();
    if (t == null) return;
    let r =
      t.typeCode === BuildersClubPlacementWarningMessageParser.PLACEMENT_TYPE_FLOOR
        ? new BuildersClubPlaceRoomItemMessageComposer(t.pageId, t.offerId, t.extraParam, t.x, t.y, t.direction, true)
        : new BuildersClubPlaceWallItemMessageComposer(t.pageId, t.offerId, t.extraParam, t.wallLocation, true);
    this._roomCreator?.windowManager?.confirm("${generic.alert.title}", "${room.confirm.hide_room}", 0, (a, s) => {
      a.dispose();
      if (s.type === WindowEvent.WINDOW_EVENT_OK) {
        e.connection?.send(r);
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
    let t = e.getParser();
    if (this._currentRoomId !== t.roomId || this._roomCreator?.getRoom(t.roomId) != null) {
      this.setCurrentRoom(t.roomId);
    }
    this._roomCreator?.setWorldType(t.roomId, t.roomType);
  }
  onFurnitureAliases(e) {
    if (!(e instanceof FurnitureAliasesMessageEvent)) return;
    let t = e.getParser();
    for (let r = 0; r < t.aliasCount; r++) {
      let a = t.getName(r);
      let s = t.getAlias(r);
      if (a != null && s != null) {
        this._roomCreator?.setRoomObjectAlias(a, s);
      }
    }
  }
  onHeightMap(e) {
    if (!(e instanceof HeightMapMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    let r = new FurniStackingHeightMap(t.width, t.height);
    let a = this._roomCreator.configuration?.getInteger("room.stacking_blocked_mask_bit", 14) ?? 14;
    t.stackingBlockedMaskBit = a;
    for (let s = 0; s < t.height; s++)
      for (let o = 0; o < t.width; o++) {
        r.setTileHeight(o, s, t.getTileHeight(o, s));
        r.setStackingBlocked(o, s, t.getStackingBlocked(o, s));
        r.setIsRoomTile(o, s, t.isRoomTile(o, s));
      }
    this._roomCreator.setFurniStackingHeightMap(this._currentRoomId, r);
  }
  onHeightMapUpdate(e) {
    if (!(e instanceof HeightMapUpdateMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    let r = this._roomCreator.getFurniStackingHeightMap(this._currentRoomId);
    if (r == null) return;
    let a = this._roomCreator.configuration?.getInteger("room.stacking_blocked_mask_bit", 14) ?? 14;
    for (t.stackingBlockedMaskBit = a; t.next();) {
      r.setTileHeight(t.x, t.y, t.tileHeight);
      r.setStackingBlocked(t.x, t.y, t.isStackingBlocked);
      r.setIsRoomTile(t.x, t.y, t.isRoomTile);
    }
    this._roomCreator.refreshTileObjectMap(this._currentRoomId, "RoomMessageHandler.onHeightMapUpdate()");
  }
  onRoomVisualizationSettings(e) {
    if (!(e instanceof RoomVisualizationSettingsEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectRoomVisibilities(this._currentRoomId, !t.wallsHidden, true);
    this._roomCreator?.updateObjectRoomPlaneThicknesses(
      this._currentRoomId,
      t.wallThicknessMultiplier,
      t.floorThicknessMultiplier,
    );
  }
  onAreaHide(e) {
    if (!(e instanceof AreaHideMessageEvent)) return;
    let t = e.getParser().areaHideMessageData;
    if (t != null) {
      this._roomCreator?.updateAreaHide(
        this._currentRoomId,
        t.furniId,
        t.on,
        t.rootX,
        t.rootY,
        t.width,
        t.length,
        t.invert,
      );
    }
  }
  onRoomProperty(e) {
    if (!(e instanceof RoomPropertyMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectRoom(this._currentRoomId, t.floorType, t.wallType, t.landscapeType);
  }
  onEntryTileData(e) {
    if (e instanceof RoomEntryTileMessageEvent) {
      this._latestEntryTileEvent = e;
    }
  }
  onFloorHeightMap(e) {
    if (!(e instanceof FloorHeightMapMessageEvent) || this._roomCreator == null || this._roomPlaneParser == null)
      return;
    let t = e.getParser();
    let r = this._roomCreator.getLegacyGeometry(this._currentRoomId);
    if (r == null) return;
    this._roomPlaneParser.reset();
    this._roomPlaneParser.initializeTileMap(t.width, t.height);
    let a = -1;
    let s = -1;
    let o = 0;
    let d = 0;
    let c = this._latestEntryTileEvent?.getParser() ?? null;
    if (this._roomCreator.getFurniStackingHeightMap(this._currentRoomId) == null) return;
    for (let u = 0; u < t.height; u++)
      for (let p = 0; p < t.width; p++) {
        let m = t.getTileHeight(p, u);
        if (
          ((u > 0 && u < t.height - 1) || (p > 0 && p < t.width - 1)) &&
          m !== RoomPlaneParser.TILE_BLOCKED &&
          (c == null || (p === c.x && u === c.y))
        ) {
          if (
            t.getTileHeight(p, u - 1) === RoomPlaneParser.TILE_BLOCKED &&
            t.getTileHeight(p - 1, u) === RoomPlaneParser.TILE_BLOCKED &&
            t.getTileHeight(p, u + 1) === RoomPlaneParser.TILE_BLOCKED
          ) {
            a = p + 0.5;
            s = u;
            o = m;
            d = 90;
          }
          if (
            t.getTileHeight(p, u - 1) === RoomPlaneParser.TILE_BLOCKED &&
            t.getTileHeight(p - 1, u) === RoomPlaneParser.TILE_BLOCKED &&
            t.getTileHeight(p + 1, u) === RoomPlaneParser.TILE_BLOCKED
          ) {
            a = p;
            s = u + 0.5;
            o = m;
            d = 180;
          }
        }
        this._roomPlaneParser.setTileHeight(p, u, m);
      }
    this._roomPlaneParser.setTileHeight(Math.floor(a), Math.floor(s), o);
    this._roomPlaneParser.initializeFromTileData(t.fixedWallsHeight);
    this._roomPlaneParser.setTileHeight(Math.floor(a), Math.floor(s), o + this._roomPlaneParser.wallHeight);
    r.scale = t.scale;
    r.initialize(t.width, t.height, this._roomPlaneParser.floorHeight);
    for (let u = t.height - 1; u >= 0; u--)
      for (let p = t.width - 1; p >= 0; p--) r.setTileHeight(p, u, this._roomPlaneParser.getTileHeight(p, u));
    let l = this._roomPlaneParser.getXML();
    let b = createXmlElement("doors");
    b.appendChildElement("door", { x: a, y: s, z: o, dir: d });
    l.appendChild(b);
    let _ = new Vector3d(t.cameraInitX, t.cameraInitY, t.cameraInitZ);
    this._roomCreator.initializeRoom(this._currentRoomId, l, _, t.areaHideData);
  }
  onObjects(e) {
    if (!(e instanceof ObjectsMessageEvent)) return;
    let t = e.getParser();
    for (let r = 0; r < t.getObjectCount(); r++) this.addActiveObject(this._currentRoomId, t.getObject(r));
  }
  onObjectAdd(e) {
    if (e instanceof ObjectAddMessageEvent) {
      this.addActiveObject(this._currentRoomId, e.getParser().data);
    }
  }
  onObjectUpdate(e) {
    if (!(e instanceof ObjectUpdateMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser().data;
    if (t == null) return;
    let r = new Vector3d(t.x, t.y, t.z);
    let a = new Vector3d(t.dir);
    this._roomCreator.updateObjectFurniture(this._currentRoomId, t.id, r, a, t.state, t.data, t.extra);
    this._roomCreator.updateObjectFurnitureHeight(this._currentRoomId, t.id, t.sizeZ);
    this._roomCreator.updateObjectFurnitureExpiryTime(this._currentRoomId, t.id, t.expiryTime);
  }
  onObjectDataUpdate(e) {
    if (!(e instanceof ObjectDataUpdateMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateObjectFurniture(this._currentRoomId, t.id, null, null, t.state, t.data);
  }
  onObjectsDataUpdate(e) {
    if (!(e instanceof ObjectsDataUpdateMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    for (let r = 0; r < t.objectCount; r++) {
      let a = t.getObjectData(r);
      if (a != null) {
        this._roomCreator.updateObjectFurniture(this._currentRoomId, a.id, null, null, a.state, a.data);
      }
    }
  }
  onFurniRecolorUpdate(e) {
    if (this._roomCreator != null)
      for (let t of e.getParser().updates)
        this._roomCreator.updateFurnitureColor(this._currentRoomId, t.furniIds, t.red, t.green, t.blue);
  }
  onObjectRemove(e) {
    if (!(e instanceof ObjectRemoveMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    let r = this._currentRoomId;
    let a = t.id;
    let s = t.delay;
    let o = t.isExpired ? -1 : t.pickerId;
    let d = t.byInvisibleFurniManager;
    if (s > 0) {
      setTimeout(() => {
        this._roomCreator.disposeObjectFurniture(r, a, o, true, d);
      }, s);
    } else {
      this._roomCreator.disposeObjectFurniture(r, a, o, true, d);
    }
  }
  onObjectRemoveMultiple(e) {
    if (!(e instanceof ObjectRemoveMultipleMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    for (let r of t.ids)
      this._roomCreator.disposeObjectFurniture(this._currentRoomId, r, t.pickerId, false, t.byInvisibleFurniManager);
    this._roomCreator.refreshTileObjectMap(this._currentRoomId, "RoomEngine.onObjectRemoveMultiple()");
  }
  addActiveObject(e, t) {
    if (t == null || this._roomCreator == null) return;
    let r = new Vector3d(t.x, t.y, t.z);
    let a = new Vector3d(t.dir);
    if (t.staticClass != null) {
      this._roomCreator.addObjectFurnitureByName(e, t.id, t.staticClass, r, a, t.state, t.data, t.extra);
    } else {
      this._roomCreator.addObjectFurniture(
        e,
        t.id,
        t.type,
        r,
        a,
        t.state,
        t.data,
        t.extra,
        t.expiryTime,
        t.usagePolicy,
        t.ownerId,
        t.ownerName,
        true,
        true,
        t.sizeZ,
      );
    }
  }
  onItems(e) {
    if (!(e instanceof ItemsMessageEvent)) return;
    let t = e.getParser();
    for (let r = 0; r < t.getItemCount(); r++) this.addWallItem(this._currentRoomId, t.getItem(r));
  }
  onItemAdd(e) {
    if (e instanceof ItemAddMessageEvent) {
      this.addWallItem(this._currentRoomId, e.getParser().data);
    }
  }
  onItemRemove(e) {
    if (!(e instanceof ItemRemoveMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.disposeObjectWallItem(this._currentRoomId, t.itemId, t.pickerId, t.byInvisibleFurniManager);
  }
  onItemRemoveMultiple(e) {
    if (!(e instanceof ItemRemoveMultipleMessageEvent)) return;
    let t = e.getParser();
    for (let r of t.itemIds)
      this._roomCreator?.disposeObjectWallItem(this._currentRoomId, r, t.pickerId, t.byInvisibleFurniManager);
  }
  onItemUpdate(e) {
    if (!(e instanceof ItemUpdateMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    let r = this._roomCreator.getLegacyGeometry(this._currentRoomId);
    if (r == null) return;
    let a = t.data;
    if (a == null) return;
    let s = r.getLocation(a.wallX, a.wallY, a.localX, a.localY, a.dir);
    let o = new Vector3d(r.getDirection(a.dir));
    this._roomCreator.updateObjectWallItem(this._currentRoomId, a.id, s, o, a.state, a.data);
    this._roomCreator.updateObjectWallItemExpiryTime(this._currentRoomId, a.id, a.secondsToExpiration);
  }
  onItemStateUpdate(e) {
    if (!(e instanceof ItemStateUpdateMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectWallItemState(this._currentRoomId, t.id, t.state, t.itemData);
  }
  onItemsStateUpdate(e) {
    if (!(e instanceof ItemsStateUpdateMessageEvent)) return;
    let t = e.getParser();
    for (let r = 0; r < t.itemCount; r++) {
      let a = t.getItemData(r);
      if (a != null) {
        this._roomCreator?.updateObjectWallItemState(this._currentRoomId, a.id, a.state, a.itemData);
      }
    }
  }
  onItemDataUpdate(e) {
    if (!(e instanceof ItemDataUpdateMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectWallItemData(this._currentRoomId, t.id, t.itemData);
  }
  addWallItem(e, t) {
    if (t == null || this._roomCreator == null) return;
    let r = this._roomCreator.getLegacyGeometry(e);
    if (r == null) return;
    let a = t.isOldFormat
      ? r.getLocationOldFormat(t.y, t.z, t.dir)
      : r.getLocation(t.wallX, t.wallY, t.localX, t.localY, t.dir);
    let s = new Vector3d(r.getDirection(t.dir));
    this._roomCreator.addObjectWallItem(
      e,
      t.id,
      t.type,
      a,
      s,
      t.state,
      t.data,
      t.usagePolicy,
      t.ownerId,
      t.ownerName,
      t.secondsToExpiration,
    );
  }
  onUsers(e) {
    if (!(e instanceof UsersMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    for (let r = 0; r < t.getUserCount(); r++) {
      let a = t.getUser(r);
      if (a == null) continue;
      let s = new Vector3d(a.x, a.y, a.z);
      let o = new Vector3d(a.dir);
      let d = a.userType;
      this._roomCreator.addObjectUser(this._currentRoomId, a.roomIndex, s, o, a.dir, d, a.figure);
      if (a.webID === this._sessionUserId) {
        this._roomCreator.setOwnUserId(this._currentRoomId, a.roomIndex);
        this._roomCreator.updateObjectUserOwnUserAvatar(this._currentRoomId, a.roomIndex);
      }
      this._roomCreator.updateObjectUserFigure(
        this._currentRoomId,
        a.roomIndex,
        a.figure,
        a.sex,
        a.subType,
        a.isRiding,
      );
      if (
        RoomObjectUserTypes.getName(d) === RoomObjectUserTypes.PET &&
        this._roomCreator.getPetTypeId(a.figure) === PetTypeEnum.MONSTERPLANT
      ) {
        this._roomCreator.updateObjectUserPosture(this._currentRoomId, a.roomIndex, a.petPosture);
      }
      if (this._roomCreator.configuration?.getBoolean("avatar.ignored.bubble.enabled")) {
        this._roomCreator.updateObjectUserAction(
          this._currentRoomId,
          a.roomIndex,
          RoomObjectVariableEnum.AVATAR_IS_MUTED,
          Number(this._roomCreator.sessionDataManager?.isIgnored(a.webID) ?? false),
        );
      }
    }
    this.updateGuideMarker();
  }
  onUserUpdate(e) {
    if (!(e instanceof UserUpdateMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    let r = this._roomCreator.getRoom(this._currentRoomId);
    if (r == null) return;
    let a = r.getNumber(RoomVariableEnum.ROOM_Z_SCALE);
    for (let s = 0; s < t.userUpdateCount; s++) {
      let o = t.getUserUpdateData(s);
      if (o == null) continue;
      let d = o.localZ;
      if (a !== 0) {
        d /= a;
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
    let t = e.getParser();
    let r = t.figureData?.figureString ?? "";
    this._roomCreator?.updateObjectUserFigure(this._currentRoomId, t.roomIndex, r, "", "", t.isRiding);
  }
  onExpression(e) {
    if (!(e instanceof ExpressionMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      t.userId,
      RoomObjectVariableEnum.AVATAR_EXPRESSION,
      t.expressionType,
    );
  }
  onDance(e) {
    if (!(e instanceof DanceMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      t.userId,
      RoomObjectVariableEnum.AVATAR_DANCE,
      t.danceStyle,
    );
  }
  onAvatarEffect(e) {
    if (!(e instanceof AvatarEffectMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectUserEffect(this._currentRoomId, t.userId, t.effectId, t.delayMilliSeconds);
  }
  onAvatarSleep(e) {
    if (!(e instanceof SleepMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      t.userId,
      RoomObjectVariableEnum.AVATAR_SLEEP,
      t.sleeping ? 1 : 0,
    );
  }
  onCarryObject(e) {
    if (!(e instanceof CarryObjectMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      t.userId,
      RoomObjectVariableEnum.AVATAR_CARRY_OBJECT,
      t.itemType,
    );
  }
  onUseObject(e) {
    if (!(e instanceof UseObjectMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      t.userId,
      RoomObjectVariableEnum.AVATAR_USE_OBJECT,
      t.itemType,
    );
  }
  onSlideUpdate(e) {
    if (!(e instanceof SlideObjectBundleMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateObjectFurniture(this._currentRoomId, t.id, null, null, 1, null);
    this._roomCreator.updateObjectFurniture(this._currentRoomId, t.id, null, null, 2, null);
    for (let r of t.objectList)
      if (r != null) {
        this._roomCreator.updateObjectFurnitureLocation(this._currentRoomId, r.id, r.loc, null, r.target);
      }
    if (t.avatar != null) {
      this._roomCreator.updateObjectUser(this._currentRoomId, t.avatar.id, t.avatar.loc, t.avatar.target);
      this.setUserMovePosture(t.avatar.id, t.avatar.moveType);
    }
  }
  onWiredMovements(e) {
    if (this._roomCreator == null || !(e instanceof WiredMovementsMessageEvent)) return;
    let t = e.getParser();
    for (let r of t.userMoves) this.onWiredUserMove(r);
    for (let r of t.furniMoves) this.onWiredFurniMove(r);
    for (let r of t.wallItemMoves) this.onWiredWallItemMove(r);
    for (let r of t.userDirectionUpdates) this.onUserDirectionUpdate(r);
  }
  onVariableFxConfigs(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateVariableFxConfigs(this._currentRoomId, t.configs);
  }
  onVariableFxConfigsRemoved(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.removeVariableFxConfigs(this._currentRoomId, t.configIds);
  }
  onVariableFxStatus(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateVariableFxStatuses(this._currentRoomId, t.statuses);
  }
  onVariableFxStatusRemoved(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.removeVariableFxStatuses(this._currentRoomId, t.statuses);
  }
  onWiredFurniTransparency(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateWiredFurniTransparency(
      this._currentRoomId,
      t.furniIds,
      t.transparency,
      t.allowClickThrough,
      t.easingMode,
    );
  }
  onWiredFurniHighlight(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateWiredFurniHighlight(
      this._currentRoomId,
      t.furniIds,
      t.highlightType,
      t.strength,
      t.color,
      t.animationMode,
      t.easingMode,
    );
  }
  onWiredFurniVisualizationState(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.initializeWiredFurniVisualizationStates(this._currentRoomId, t.transparencies, t.highlights);
  }
  onWiredUserTransparency(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateWiredUserTransparency(
      this._currentRoomId,
      t.roomIndices,
      t.transparency,
      t.allowClickThrough,
      t.easingMode,
    );
  }
  onWiredUserHighlight(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateWiredUserHighlight(
      this._currentRoomId,
      t.roomIndices,
      t.highlightType,
      t.strength,
      t.color,
      t.animationMode,
      t.easingMode,
    );
  }
  onWiredUserVisualizationState(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.initializeWiredUserVisualizationStates(this._currentRoomId, t.transparencies, t.highlights);
  }
  onFurnitureLabelsAndRegions(e) {
    if (this._roomCreator != null) {
      this._roomCreator.replaceFurnitureLabelsAndRegions(this._currentRoomId, e.getParser().entries);
    }
  }
  onFurnitureLabelsAndRegionsUpdate(e) {
    if (this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateFurnitureLabelsAndRegions(this._currentRoomId, t.addedOrUpdated, t.removedIds);
  }
  onWiredFurniMove(e) {
    let t = new Vector3d((e.rotation % 8) * 45);
    this._roomCreator?.updateObjectFurnitureLocation(
      this._currentRoomId,
      e.furniId,
      this.roundLocation(e.source),
      t,
      this.roundLocation(e.target),
      e.animationTime,
      e.overshootingDistance,
      e.curveStrength,
    );
  }
  roundLocation(e) {
    let t = this._roomCreator?.getRoomGeometry(this._currentRoomId);
    if (t == null) return e;
    let r = t.getScreenPosition(e);
    if (r == null) return e;
    let a = new Vector3d(e.x, e.y, e.z + 0.01);
    let s = t.getScreenPosition(a);
    if (s == null) return e;
    let o = r.y;
    let d = (o - s.y) * 100;
    let c = o - Math.round(o);
    let f = e.z + c / d;
    return new Vector3d(e.x, e.y, f);
  }
  onWiredWallItemMove(e) {
    let t = this._roomCreator?.getLegacyGeometry(this._currentRoomId);
    if (t == null) return;
    let r = e.isDirectionRight ? LegacyWallGeometry.DIRECTION_RIGHT : LegacyWallGeometry.DIRECTION_LEFT;
    let a = t.getLocation(e.oldWallX, e.oldWallY, e.oldOffsetX, e.oldOffsetY, r);
    let s = t.getLocation(e.newWallX, e.newWallY, e.newOffsetX, e.newOffsetY, r);
    this._roomCreator?.updateObjectWallItemLocation(
      this._currentRoomId,
      e.itemId,
      this.roundLocation(a),
      this.roundLocation(s),
      e.animationTime,
    );
  }
  onWiredUserMove(e) {
    let t = false;
    if (e.moveType === SlideObjectMessageData.MOVE_TYPE_SLIDE) {
      t =
        ((
          this._roomCreator
            ?.getRoom(this._currentRoomId)
            ?.getObject(e.userIndex, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null
        )
          ?.getModel()
          ?.getNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP) ?? 0) > 0;
    }
    let r = new Vector3d((e.bodyDirection % 8) * 45);
    let a = (e.headDirection % 8) * 45;
    this._roomCreator?.updateObjectUser(
      this._currentRoomId,
      e.userIndex,
      this.roundLocation(e.source),
      this.roundLocation(e.target),
      t,
      0,
      r,
      a,
      e.animationTime,
      false,
      e.jumpPower,
    );
    this.setUserMovePosture(e.userIndex, e.moveType);
  }
  onUserDirectionUpdate(e) {
    let t = new Vector3d((e.bodyDirection % 8) * 45);
    let r = (e.bodyDirection % 8) * 45;
    this._roomCreator?.updateObjectUserDir(this._currentRoomId, e.userIndex, t, r);
  }
  setUserMovePosture(e, t) {
    let a =
      this._roomCreator?.getRoom(this._currentRoomId)?.getObject(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ??
      null;
    if (a == null || a.getType() === RoomObjectUserTypes.MONSTERPLANT) return;
    let s = a.getModel();
    let o = null;
    switch (t) {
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
    let t = null;
    let r = this._roomCreator.roomSessionManager?.getSession(this._currentRoomId) ?? null;
    if (e instanceof ChatMessageEvent) t = e.getParser();
    else if (e instanceof WhisperMessageEvent) {
      t = e.getParser();
      if (t != null && r != null && t.userId === r.ownUserRoomId) return;
    } else if (e instanceof ShoutMessageEvent) {
      t = e.getParser();
    }
    if (!(t == null || t.userId < 0 || this.styleIsNotification(t.styleId))) {
      this._roomCreator.updateObjectUserGesture(this._currentRoomId, t.userId, t.gesture);
      this._roomCreator.updateObjectUserAction(
        this._currentRoomId,
        t.userId,
        RoomObjectVariableEnum.AVATAR_TALK,
        Math.ceil(t.text.length / 10),
      );
    }
  }
  onTypingStatus(e) {
    if (!(e instanceof UserTypingMessageEvent)) return;
    let t = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      t.userId,
      RoomObjectVariableEnum.AVATAR_IS_TYPING,
      t.isTyping ? 1 : 0,
    );
  }
  onPetExperience(e) {
    let t = e.getParser();
    this._roomCreator?.updateObjectUserAction(
      this._currentRoomId,
      t.petRoomIndex,
      RoomObjectVariableEnum.AVATAR_GAINED_EXPERIENCE,
      t.gainedExperience,
    );
  }
  onDiceValue(e) {
    if (!(e instanceof DiceValueMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateObjectFurniture(this._currentRoomId, t.id, null, null, t.value, new LegacyStuffData());
  }
  onOneWayDoorStatus(e) {
    if (!(e instanceof OneWayDoorStatusMessageEvent) || this._roomCreator == null) return;
    let t = e.getParser();
    this._roomCreator.updateObjectFurniture(this._currentRoomId, t.id, null, null, t.status, new LegacyStuffData());
  }
  onPlayingGame(e) {
    this._roomCreator?.setIsPlayingGame(this._currentRoomId, e.getParser().isPlaying);
  }
  onYouAreNotSpectator(e) {
    if (e.getParser().flatId !== this._currentRoomId) return;
    let r = this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId) ?? null;
    if (!(r == null || !r.isSpectatorMode)) {
      r.isSpectatorMode = false;
      this._roomCreator?.leaveSpectate();
    }
  }
  onConfigurationItemStates(e) {
    let t = e.getParser();
    let r = this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId);
    if (r != null) {
      r.isHanditemControlBlocked = t.isHanditemControlBlocked;
    }
    this._roomCreator?.setHanditemControlBlocked(this._currentRoomId, t._rb0d6635af85979);
    this._roomCreator?.setChooserDisabled(this._currentRoomId, t.chooserDisabled);
    this._roomCreator?.setFreeFurniMovementsMode(this._currentRoomId, t.invisibleFurni);
    this._roomCreator?.setInvisibleFurni(this._currentRoomId, t._r66d4e54c93dc5e);
  }
  onGamePlayerNumberValue(e) {
    if (!(e instanceof GamePlayerValueMessageEvent)) return;
    let t = e.getParser();
    let r = this.getRoomId(0);
    this._roomCreator?.updateObjectUserAction(r, t.userId, RoomObjectVariableEnum.AVATAR_NUMBER_VALUE, t.value);
  }
  onIgnoreResult(e) {
    if (
      !(e instanceof IgnoreResultMessageEvent) ||
      !this._roomCreator?.configuration?.getBoolean("avatar.ignored.bubble.enabled")
    )
      return;
    let r =
      (this._roomCreator.roomSessionManager?.getSession(this._currentRoomId) ?? null)?.userDataManager?.getUserData(
        e.userId,
      ) ?? null;
    if (r != null)
      switch (e.result) {
        case 1:
        case 2:
          this._roomCreator.updateObjectUserAction(
            this._currentRoomId,
            r.roomObjectId,
            RoomObjectVariableEnum.AVATAR_IS_MUTED,
            1,
          );
          break;
        case 3:
          this._roomCreator.updateObjectUserAction(
            this._currentRoomId,
            r.roomObjectId,
            RoomObjectVariableEnum.AVATAR_IS_MUTED,
            0,
          );
          break;
      }
  }
  onGuideSessionStarted(e) {
    if (!(e instanceof GuideSessionStartedMessageEvent)) return;
    let t = e.getParser();
    this._guideId = t.guideUserId;
    this._guideRequesterId = t.requesterUserId;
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
        let r = 0;
        let a = [29371, 16731195, 16764980, 10092288, 29371, 16731195, 16764980, 10092288, 0];
        let s = new Timer(1e3, a.length + 1);
        s.addEventListener(TimerEvent.TIMER, () => {
          let o = a[r++];
          this._roomCreator?.updateObjectRoomColor(this._currentRoomId, o, 176, r === a.length);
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
  setUserGuideStatus(e, t) {
    let a =
      (
        this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId) ?? null
      )?.userDataManager?.getUserDataByType(e, RoomObjectTypeEnum.OBJECT_TYPE_USER) ?? null;
    if (a != null) {
      this._roomCreator?.updateObjectUserAction(
        this._currentRoomId,
        a.roomObjectId,
        RoomObjectVariableEnum.AVATAR_GUIDE_STATUS,
        t,
      );
    }
  }
  onBlockUserUpdate(e) {
    if (!(e instanceof BlockUserUpdateMessageEvent)) return;
    let r =
      (this._roomCreator?.roomSessionManager?.getSession(this._currentRoomId) ?? null)?.userDataManager?.getUserData(
        e.userId,
      ) ?? null;
    if (r != null) {
      this._roomCreator?.updateObjectUserBlocked(
        this._currentRoomId,
        r.roomObjectId,
        e.result === BlockUserUpdateMessageEvent.BLOCKED,
      );
    }
  }
};
