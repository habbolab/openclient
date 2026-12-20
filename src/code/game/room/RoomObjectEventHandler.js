var RoomObjectEventHandler = class RoomObjectEventHandler {
  static {
    __name(this, "RoomObjectEventHandler");
  }
  static USER_ALLOWED_DIRECTIONS = [0, 45, 90, 135, 180, 225, 270, 315];
  static ROOM_OBJECT_EVENT_HANDLER_ID = "object_handler";
  _roomEngine = null;
  _mouseEventIds = new HabboMap();
  _selectedAvatarId = -1;
  _selectedObjectId = -1;
  _selectedObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
  _objectPlacementSource = null;
  _moveMouseEventCache = null;
  _movingOrPlacing = false;
  _repeatedPlacement = false;
  _repeatedPlacementTypeId = -1;
  _repeatedPlacementDirection = -1;
  get roomEngine() {
    return this._roomEngine;
  }
  constructor(roomEngine) {
    this._roomEngine = roomEngine;
  }
  dispose() {
    this._mouseEventIds.dispose();
    this._roomEngine = null;
  }
  initializeRoomObjectInsert(
    objectPlacementSource,
    roomId,
    objectId,
    category,
    typeId,
    instanceData = null,
    stuffData = null,
    state = -1,
    animFrame = -1,
    posture = null,
    repeatedPlacement = false,
  ) {
    this._objectPlacementSource = objectPlacementSource;
    this._repeatedPlacement = repeatedPlacement;
    let vector3d = new Vector3d(-100, -100);
    let direction = new Vector3d(0);
    if (
      repeatedPlacement &&
      category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      typeId === this._repeatedPlacementTypeId &&
      this._repeatedPlacementDirection >= 0
    ) {
      direction = new Vector3d(this._repeatedPlacementDirection);
    } else {
      this.clearRepeatedPlacementData();
    }
    this.setSelectedObjectData(
      roomId,
      objectId,
      category,
      vector3d,
      direction,
      RoomObjectOperationEnum.OBJECT_PLACE,
      typeId,
      instanceData,
      stuffData,
      state,
      animFrame,
      posture,
    );
    this._roomEngine?.setObjectMoverIconSprite(
      typeId,
      category,
      false,
      instanceData,
      stuffData,
      state,
      animFrame,
      posture,
    );
    this._roomEngine?.setObjectMoverIconSpriteVisible(false);
    if (repeatedPlacement) {
      this.recalibrateMovements(roomId, false);
    }
    return true;
  }
  cancelRoomObjectInsert(roomId) {
    this._repeatedPlacement = false;
    this.clearRepeatedPlacementData();
    this.resetSelectedObjectData(roomId);
    return true;
  }
  getSelectedObjectData(roomId) {
    return this._roomEngine?.getSelectedObjectData(roomId);
  }
  clearRepeatedPlacementData() {
    this._repeatedPlacementTypeId = -1;
    this._repeatedPlacementDirection = -1;
  }
  setSelectedObjectData(
    roomId,
    objectId,
    category,
    location,
    direction,
    operation,
    typeId = 0,
    instanceData = null,
    stuffData = null,
    state = -1,
    animFrame = -1,
    posture = null,
  ) {
    this.resetSelectedObjectData(roomId);
    this.startOrStopMoveOrPlacing(operation);
    if (this._roomEngine == null) return;
    let selectedRoomObjectData = new SelectedRoomObjectData(
      objectId,
      category,
      operation,
      location,
      direction,
      typeId,
      instanceData,
      stuffData,
      state,
      animFrame,
      posture,
    );
    this._roomEngine.setSelectedObjectData(roomId, selectedRoomObjectData);
  }
  updateSelectedObjectData(
    roomId,
    objectId,
    category,
    location,
    direction,
    operation,
    typeId = 0,
    instanceData = null,
    stuffData = null,
    state = -1,
    animFrame = -1,
    posture = null,
  ) {
    if (this._roomEngine == null) return;
    this.startOrStopMoveOrPlacing(operation);
    let selectedRoomObjectData = new SelectedRoomObjectData(
      objectId,
      category,
      operation,
      location,
      direction,
      typeId,
      instanceData,
      stuffData,
      state,
      animFrame,
      posture,
    );
    this._roomEngine.setSelectedObjectData(roomId, selectedRoomObjectData);
  }
  startOrStopMoveOrPlacing(operation) {
    if (operation === RoomObjectOperationEnum.OBJECT_MOVE || operation === RoomObjectOperationEnum.OBJECT_PLACE) {
      this.startMoveOrPlacing();
    } else {
      this.stopMoveOrPlacing();
    }
  }
  startMoveOrPlacing() {
    this._movingOrPlacing = true;
    this._roomEngine?.setClickSettings(RoomObjectEventHandler.ROOM_OBJECT_EVENT_HANDLER_ID, true, false);
  }
  stopMoveOrPlacing() {
    if (this._movingOrPlacing) {
      this._movingOrPlacing = false;
      this._roomEngine?.setClickSettings(RoomObjectEventHandler.ROOM_OBJECT_EVENT_HANDLER_ID, false, false);
    }
  }
  resetSelectedObjectData(roomId) {
    if (this._roomEngine == null) return;
    this._roomEngine.removeObjectMoverIconSprite();
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (selectedObjectData != null) {
      if (
        selectedObjectData.operation === RoomObjectOperationEnum.OBJECT_MOVE ||
        selectedObjectData.operation === RoomObjectOperationEnum.OBJECT_MOVE_TO
      ) {
        let roomObject = this._roomEngine.getRoomObject(roomId, selectedObjectData.id, selectedObjectData.category);
        if (roomObject != null && selectedObjectData.operation !== RoomObjectOperationEnum.OBJECT_MOVE_TO) {
          if (selectedObjectData.loc != null) {
            roomObject.setLocation(selectedObjectData.loc);
          }
          if (selectedObjectData.dir != null) {
            roomObject.setDirection(selectedObjectData.dir);
          }
        }
        this.setObjectAlphaMultiplier(roomObject, 1);
        if (selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          this._roomEngine.updateObjectRoomWindow(roomId, selectedObjectData.id, true);
        }
        this.updateSelectedObjectData(
          roomId,
          selectedObjectData.id,
          selectedObjectData.category,
          selectedObjectData.loc ?? new Vector3d(),
          selectedObjectData.dir ?? new Vector3d(),
          RoomObjectOperationEnum.OBJECT_MOVE,
          selectedObjectData.typeId,
          selectedObjectData.instanceData,
          selectedObjectData.stuffData,
          selectedObjectData.state,
          selectedObjectData.animFrame,
          selectedObjectData.posture,
        );
      }
      if (selectedObjectData.operation === RoomObjectOperationEnum.OBJECT_PLACE)
        switch (selectedObjectData.category) {
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
            this._roomEngine.disposeObjectFurniture(roomId, selectedObjectData.id);
            break;
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
            this._roomEngine.disposeObjectWallItem(roomId, selectedObjectData.id);
            break;
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
            this._roomEngine.disposeObjectUser(roomId, selectedObjectData.id);
            break;
        }
      this.stopMoveOrPlacing();
      this._roomEngine.setSelectedObjectData(roomId, null);
    }
  }
  setSelectedObject(roomId, selectedObjectId, selectedObjectCategory, modifierKey = false) {
    if (this._roomEngine == null) return;
    let events = this._roomEngine.events;
    if (events != null)
      switch (selectedObjectCategory) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          if (selectedObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            this.deselectObject(roomId);
            this.setSelectedAvatar(roomId, selectedObjectId, true);
          } else if ((this.setSelectedAvatar(roomId, 0, false), selectedObjectId !== this._selectedObjectId)) {
            this.deselectObject(roomId);
            let roomObject = this._roomEngine.getRoomObject(roomId, selectedObjectId, selectedObjectCategory);
            if (roomObject?.getEventHandler() != null) {
              roomObject.getEventHandler()?.processUpdateMessage(new RoomObjectSelectedMessage(true));
              this._selectedObjectId = selectedObjectId;
              this._selectedObjectCategory = selectedObjectCategory;
            }
          }
          events.dispatchEvent?.(
            new RoomEngineObjectEvent(
              RoomEngineObjectEvent.SELECTED,
              roomId,
              selectedObjectId,
              selectedObjectCategory,
              false,
              false,
              modifierKey,
            ),
          );
          break;
      }
  }
  enterNewRoom() {
    this._selectedAvatarId = -1;
    this._selectedObjectId = -1;
    this._selectedObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    this._objectPlacementSource = null;
    this.stopMoveOrPlacing();
  }
  deselectObject(roomId) {
    if (this._selectedObjectId === -1 || this._roomEngine == null) return;
    let roomObject = this._roomEngine.getRoomObject(roomId, this._selectedObjectId, this._selectedObjectCategory);
    if (roomObject?.getEventHandler() != null) {
      roomObject.getEventHandler()?.processUpdateMessage(new RoomObjectSelectedMessage(false));
      this._selectedObjectId = -1;
      this._selectedObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    }
  }
  processRoomCanvasMouseEvent(roomSpriteMouseEvent, roomObject, roomGeometry) {
    if (RoomEnterEffect.isRunning() || roomSpriteMouseEvent == null || roomObject == null || this._roomEngine == null)
      return;
    let type = roomObject.getType();
    let category = this._roomEngine.getRoomObjectCategory(type);
    let isClick =
      roomSpriteMouseEvent.type === FlashMouseEvent.CLICK || roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK;
    let clickThroughAvatar =
      type === RoomObjectUserTypes.USER &&
      isClick &&
      !roomSpriteMouseEvent.ctrlKey &&
      !roomSpriteMouseEvent.altKey &&
      !roomSpriteMouseEvent.shiftKey &&
      avatarContextMenuSettings.collapsed &&
      !this._roomEngine.getActiveRoomIsPlayingGame() &&
      (this._roomEngine.getSelectedObjectData(this._roomEngine.activeRoomId)?.operation ??
        RoomObjectOperationEnum.OBJECT_UNDEFINED) === RoomObjectOperationEnum.OBJECT_UNDEFINED;
    if (
      (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
        (this._roomEngine.clickThroughUsers || clickThroughAvatar)) ||
      ((category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM ||
        category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) &&
        this._roomEngine.clickThroughFurni)
    )
      return;
    if (category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
      if (this._roomEngine.getActiveRoomIsPlayingGame()) {
        if (category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          category = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
        }
      } else {
        category = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
      }
    }
    if (this.getMouseEventId(category, roomSpriteMouseEvent.type) === roomSpriteMouseEvent.eventId) {
      if (
        roomSpriteMouseEvent.type === FlashMouseEvent.CLICK ||
        roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK ||
        roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_DOWN ||
        roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_UP ||
        roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_MOVE
      )
        return;
    } else if (roomSpriteMouseEvent.eventId != null) {
      this.setMouseEventId(category, roomSpriteMouseEvent.type, roomSpriteMouseEvent.eventId);
    }
    roomObject.getMouseHandler()?.mouseEvent(roomSpriteMouseEvent, roomGeometry);
  }
  setMouseEventId(category, type, eventId) {
    this._mouseEventIds.setProperty(`${category}_${type}`, eventId);
  }
  getMouseEventId(category, type) {
    return this._mouseEventIds.getValue(`${category}_${type}`) ?? null;
  }
  handleRoomObjectEvent(roomObjectEvent, roomId) {
    if (roomObjectEvent != null) {
      if (roomObjectEvent instanceof RoomObjectMouseEvent) {
        this.handleRoomObjectMouseEvent(roomObjectEvent, roomId);
        return;
      }
      switch (roomObjectEvent.type) {
        case RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE:
          this.handleObjectStateChange(roomObjectEvent, roomId);
          break;
        case RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_RANDOM:
          this.handleObjectRandomStateChange(roomObjectEvent, roomId);
          break;
        case RoomObjectDimmerStateUpdateEvent.DIMMER_STATE:
          this.handleObjectDimmerStateEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectMoveEvent.POSITION_CHANGED:
          this.handleSelectedObjectMove(roomObjectEvent, roomId);
          break;
        case RoomObjectMoveEvent.OBJECT_REMOVED:
          this.handleSelectedObjectRemove(roomObjectEvent, roomId);
          break;
        case RoomObjectMoveEvent.SLIDE_ANIMATION:
          this.handleObjectSlide(roomObjectEvent, roomId);
          break;
        case RoomObjectWidgetRequestEvent.OPEN_WIDGET:
        case RoomObjectWidgetRequestEvent.CLOSE_WIDGET:
        case RoomObjectWidgetRequestEvent.OPEN_FURNI_CONTEXT_MENU:
        case RoomObjectWidgetRequestEvent.CLOSE_FURNI_CONTEXT_MENU:
        case RoomObjectWidgetRequestEvent.PLACEHOLDER:
        case RoomObjectWidgetRequestEvent.CREDITFURNI:
        case RoomObjectWidgetRequestEvent.STICKIE:
        case RoomObjectWidgetRequestEvent.PRESENT:
        case RoomObjectWidgetRequestEvent.TROPHY:
        case RoomObjectWidgetRequestEvent.TEASER:
        case RoomObjectWidgetRequestEvent.ECOTRONBOX:
        case RoomObjectWidgetRequestEvent.DIMMER:
        case RoomObjectWidgetRequestEvent.REMOVE_DIMMER:
        case RoomObjectWidgetRequestEvent.CLOTHING_CHANGE:
        case RoomObjectWidgetRequestEvent.PLAYLIST_EDITOR:
        case RoomObjectWidgetRequestEvent.MANNEQUIN:
        case RoomObjectWidgetRequestEvent.PET_PRODUCT_MENU:
        case RoomObjectWidgetRequestEvent.GUILD_FURNI_CONTEXT_MENU:
        case RoomObjectWidgetRequestEvent.MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG:
        case RoomObjectWidgetRequestEvent.PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG:
        case RoomObjectWidgetRequestEvent.BACKGROUND_COLOR:
        case RoomObjectWidgetRequestEvent.HIDE_AREA:
        case RoomObjectWidgetRequestEvent.MYSTERYBOX_OPEN_DIALOG:
        case RoomObjectWidgetRequestEvent.EFFECTBOX_OPEN_DIALOG:
        case RoomObjectWidgetRequestEvent.MYSTERYTROPHY_OPEN_DIALOG:
        case RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_OPEN:
        case RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_ENGRAVING:
        case RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_FAILED:
        case RoomObjectWidgetRequestEvent.FRIEND_FURNITURE_CONFIRM:
        case RoomObjectWidgetRequestEvent.FRIEND_FURNITURE_ENGRAVING:
        case RoomObjectWidgetRequestEvent.BADGE_DISPLAY_ENGRAVING:
        case RoomObjectWidgetRequestEvent.HIGH_SCORE_DISPLAY:
        case RoomObjectWidgetRequestEvent.HIDE_HIGH_SCORE_DISPLAY:
        case RoomObjectWidgetRequestEvent.INTERNAL_LINK:
        case RoomObjectWidgetRequestEvent.ROOM_LINK:
          this.handleObjectWidgetRequestEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectFurnitureActionEvent.DICE_ACTIVATE:
        case RoomObjectFurnitureActionEvent.DICE_OFF:
        case RoomObjectFurnitureActionEvent.USE_HABBOWHEEL:
        case RoomObjectFurnitureActionEvent.STICKIE:
        case RoomObjectFurnitureActionEvent.ENTER_ONEWAYDOOR:
        case RoomObjectFurnitureActionEvent.NFT_REWARD_BOX:
          this.handleObjectActionEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_INIT:
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_START:
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_STOP:
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_DISPOSE:
          this.handleObjectSoundMachineEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_INIT:
        case RoomObjectFurnitureActionEvent.JUKEBOX_START:
        case RoomObjectFurnitureActionEvent.JUKEBOX_MACHINE_STOP:
        case RoomObjectFurnitureActionEvent.JUKEBOX_DISPOSE:
          this.handleObjectJukeboxEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectFloorHoleEvent.ADD_HOLE:
        case RoomObjectFloorHoleEvent.REMOVE_HOLE:
          this.handleObjectFloorHoleEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK:
        case RoomObjectRoomAdEvent.ROOM_AD_FURNI_DOUBLE_CLICK:
        case RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_SHOW:
        case RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_HIDE:
        case RoomObjectRoomAdEvent.ROOM_AD_LOAD_IMAGE:
          this.handleObjectRoomAdEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectBadgeAssetEvent.LOAD_BADGE:
          this.handleObjectGroupBadgeEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectFurniIconAssetEvent.LOAD_FURNI_ICON:
          this.handleObjectFurniIconAssetEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectFurnitureActionEvent.CURSOR_REQUEST_ARROW:
        case RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON:
          this.handleRoomActionMouseRequestEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectPlaySoundIdEvent.PLAY_SOUND:
        case RoomObjectPlaySoundIdEvent.PLAY_SOUND_AT_PITCH:
          this.handleRoomObjectPlaySoundEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED:
        case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED:
        case RoomObjectSamplePlaybackEvent.PLAY_SAMPLE:
          this.handleRoomObjectSamplePlaybackEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectHSLColorEnableEvent.ROOM_BACKGROUND_COLOR:
          this.handleRoomObjectHSLColorEnableEvent(roomObjectEvent, roomId);
          break;
        case RoomObjectDataRequestEvent.CURRENT_USER_ID:
        case RoomObjectDataRequestEvent.URL_PREFIX:
          this.handleRoomObjectDataRequestEvent(roomObjectEvent, roomId);
          break;
        default:
          break;
      }
    }
  }
  handleRoomObjectMouseEvent(roomObjectMouseEvent, roomId) {
    switch (
      (roomObjectMouseEvent instanceof RoomObjectTileMouseEvent &&
        this.roomEngine?.areaSelectionManager?.handleTileMouseEvent(roomObjectMouseEvent),
      roomObjectMouseEvent.type)
    ) {
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK:
        this.handleRoomObjectMouseClick(roomObjectMouseEvent, roomId);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE:
        this.handleRoomObjectMouseMove(roomObjectMouseEvent, roomId);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN:
        this.handleRoomObjectMouseDown(roomObjectMouseEvent, roomId);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER:
        this.handleRoomObjectMouseEnter(roomObjectMouseEvent, roomId);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE:
        this.handleRoomObjectMouseLeave(roomObjectMouseEvent, roomId);
        break;
    }
  }
  clickRoomObject(roomObjectMouseEvent, roomId) {
    if (
      roomObjectMouseEvent.altKey ||
      roomObjectMouseEvent.ctrlKey ||
      roomObjectMouseEvent.shiftKey ||
      this._roomEngine?.connection == null
    )
      return;
    let objectId = roomObjectMouseEvent.objectId;
    let objectType = roomObjectMouseEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      this._roomEngine.connection.send(new ClickFurniMessageComposer(objectId));
    } else {
      if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
        this._roomEngine.connection.send(new ClickFurniMessageComposer(-objectId));
      } else {
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this._roomEngine.connection.send(new ClickCharacterComposer(objectId));
        }
      }
    }
  }
  handleRoomObjectMouseClick(roomObjectMouseEvent, roomId) {
    if (roomObjectMouseEvent == null || this._roomEngine == null) return;
    this.clickRoomObject(roomObjectMouseEvent, roomId);
    let clickHandled = false;
    let operation = RoomObjectOperationEnum.OBJECT_UNDEFINED;
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (selectedObjectData != null) {
      operation = selectedObjectData.operation;
    }
    if (
      this.isWhereYouClickWhereYouGo() &&
      (operation == null || operation === RoomObjectOperationEnum.OBJECT_UNDEFINED)
    ) {
      clickHandled = this.handleMoveTargetFurni(roomId, roomObjectMouseEvent);
    }
    let objectId = roomObjectMouseEvent.objectId;
    let objectType = roomObjectMouseEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    let eventId = roomObjectMouseEvent.eventId;
    let tileMouseEvent = roomObjectMouseEvent instanceof RoomObjectTileMouseEvent ? roomObjectMouseEvent : null;
    let wallMouseEvent = roomObjectMouseEvent instanceof RoomObjectWallMouseEvent ? roomObjectMouseEvent : null;
    let selectionHandled = false;
    let events = this._roomEngine.events;
    switch (operation) {
      case RoomObjectOperationEnum.OBJECT_MOVE:
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          if (selectedObjectData != null) {
            this.modifyRoomObject(
              roomId,
              selectedObjectData.id,
              selectedObjectData.category,
              RoomObjectOperationEnum.OBJECT_MOVE_TO,
            );
          }
        } else {
          if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            if (
              selectedObjectData != null &&
              (objectType === RoomObjectUserTypes.MONSTERPLANT || objectType === RoomObjectUserTypes.RENTABLE_BOT)
            ) {
              this.modifyRoomObject(
                roomId,
                selectedObjectData.id,
                selectedObjectData.category,
                RoomObjectOperationEnum.OBJECT_MOVE_TO,
              );
            }
            if (eventId != null) {
              this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM, FlashMouseEvent.CLICK, eventId);
            }
            this.placeObjectOnUser(roomId, objectId, roomObjectCategory);
          }
        }
        selectionHandled = true;
        if (objectId !== -1) {
          this.setSelectedObject(
            roomId,
            objectId,
            roomObjectCategory,
            roomObjectMouseEvent.altKey || roomObjectMouseEvent.ctrlKey || roomObjectMouseEvent.shiftKey,
          );
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PLACE:
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM)
          this.placeObject(roomId, tileMouseEvent != null, wallMouseEvent != null);
        else if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
          switch (objectType) {
            case RoomObjectUserTypes.MONSTERPLANT:
            case RoomObjectUserTypes.RENTABLE_BOT:
              this.placeObject(roomId, tileMouseEvent != null, wallMouseEvent != null);
              break;
            default:
              if (eventId != null) {
                this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM, FlashMouseEvent.CLICK, eventId);
              }
              this.placeObjectOnUser(roomId, objectId, roomObjectCategory);
              break;
          }
        break;
      case RoomObjectOperationEnum.OBJECT_UNDEFINED: {
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          if (tileMouseEvent != null && !clickHandled) {
            this.handleClickOnTile(roomId, tileMouseEvent);
          }
        } else {
          let isRotateModifier =
            !roomObjectMouseEvent.ctrlKey &&
            !roomObjectMouseEvent.altKey &&
            roomObjectMouseEvent.shiftKey &&
            roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
            (objectType === RoomObjectUserTypes.RENTABLE_BOT || objectType === RoomObjectUserTypes.MONSTERPLANT);
          let rotated = false;
          if (isRotateModifier) {
            rotated = this.modifyRoomObject(
              roomId,
              objectId,
              roomObjectCategory,
              RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE,
            );
          }
          if (
            !rotated &&
            (!this.roomEngine?.isAreaSelectionMode() ||
              roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
          ) {
            this.setSelectedObject(
              roomId,
              objectId,
              roomObjectCategory,
              roomObjectMouseEvent.altKey || roomObjectMouseEvent.ctrlKey || roomObjectMouseEvent.shiftKey,
            );
          } else {
            if (!rotated) {
              this.deselectObject(roomId);
              events?.dispatchEvent?.(
                new RoomEngineObjectEvent(
                  RoomEngineObjectEvent.DESELECTED,
                  roomId,
                  -1,
                  RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED,
                ),
              );
            }
          }
          let gameClickHandled = false;
          if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            if (
              roomObjectMouseEvent.ctrlKey &&
              !roomObjectMouseEvent.altKey &&
              !roomObjectMouseEvent.shiftKey &&
              objectType === RoomObjectUserTypes.RENTABLE_BOT
            ) {
              this.modifyRoomObject(roomId, objectId, roomObjectCategory, RoomObjectOperationEnum.OBJECT_PICKUP_BOT);
            } else {
              if (isRotateModifier) {
                if (!rotated) {
                  this.modifyRoomObject(
                    roomId,
                    objectId,
                    roomObjectCategory,
                    RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE,
                  );
                }
              } else {
                if (
                  roomObjectMouseEvent.ctrlKey &&
                  !roomObjectMouseEvent.altKey &&
                  !roomObjectMouseEvent.shiftKey &&
                  objectType === RoomObjectUserTypes.MONSTERPLANT
                ) {
                  this.modifyRoomObject(
                    roomId,
                    objectId,
                    roomObjectCategory,
                    RoomObjectOperationEnum.OBJECT_PICKUP_PET,
                  );
                } else {
                  this.handleClickOnAvatar(objectId, roomObjectMouseEvent);
                }
              }
            }
            if (this._roomEngine.getActiveRoomIsPlayingGame()) {
              gameClickHandled = true;
            } else {
              clickHandled = true;
            }
          } else {
            if (
              (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
                roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) &&
              (roomObjectMouseEvent.altKey || roomObjectMouseEvent.ctrlKey || roomObjectMouseEvent.shiftKey) &&
              !this._roomEngine.isGameMode
            ) {
              if (!roomObjectMouseEvent.ctrlKey && !roomObjectMouseEvent.altKey && roomObjectMouseEvent.shiftKey) {
                if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
                  events?.dispatchEvent?.(
                    new RoomEngineObjectEvent(
                      RoomEngineObjectEvent.REQUEST_ROTATE,
                      roomId,
                      objectId,
                      roomObjectCategory,
                    ),
                  );
                }
              } else {
                if (roomObjectMouseEvent.ctrlKey && !roomObjectMouseEvent.altKey && !roomObjectMouseEvent.shiftKey) {
                  events?.dispatchEvent?.(
                    new RoomEngineObjectEvent(
                      RoomEngineObjectEvent.REQUEST_PICKUP,
                      roomId,
                      objectId,
                      roomObjectCategory,
                    ),
                  );
                }
              }
              if (this._roomEngine.getActiveRoomIsPlayingGame()) {
                gameClickHandled = true;
              } else {
                clickHandled = true;
              }
            }
          }
          if (eventId != null) {
            if (clickHandled) {
              this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM, FlashMouseEvent.CLICK, eventId);
            }
            if (gameClickHandled) {
              this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED, FlashMouseEvent.CLICK, eventId);
            }
          }
        }
        break;
      }
    }
    if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
      let mouseEventId = this.getMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED, FlashMouseEvent.CLICK);
      let userClickEventId = this.getMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_USER, FlashMouseEvent.CLICK);
      if (mouseEventId !== eventId && userClickEventId !== eventId && !selectionHandled) {
        this.deselectObject(roomId);
        events?.dispatchEvent?.(
          new RoomEngineObjectEvent(
            RoomEngineObjectEvent.DESELECTED,
            roomId,
            -1,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED,
          ),
        );
        this.setSelectedAvatar(roomId, 0, false);
      }
    }
  }
  recalibrateMovements(roomId, checkOperation = true) {
    if (checkOperation) {
      let selectedObjectData = this.getSelectedObjectData(roomId);
      if (selectedObjectData == null) return;
      let operation = selectedObjectData.operation;
      if (operation !== RoomObjectOperationEnum.OBJECT_MOVE && operation !== RoomObjectOperationEnum.OBJECT_PLACE)
        return;
    }
    this.handleRoomObjectMouseMove(this._moveMouseEventCache, roomId);
  }
  handleRoomObjectMouseMove(moveMouseEventCache, roomId) {
    if (moveMouseEventCache == null || this._roomEngine == null) return;
    this._moveMouseEventCache = moveMouseEventCache;
    let operation = RoomObjectOperationEnum.OBJECT_UNDEFINED;
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (selectedObjectData != null) {
      operation = selectedObjectData.operation;
    }
    let objectType = moveMouseEventCache.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    let tileCursor = this._roomEngine.getTileCursor(roomId);
    if (tileCursor?.getEventHandler() != null) {
      let cursorMessage = null;
      if (moveMouseEventCache instanceof RoomObjectTileMouseEvent) {
        cursorMessage = this.handleMouseOverTile(moveMouseEventCache, roomId);
      } else {
        if (moveMouseEventCache.object != null && moveMouseEventCache.object.getId() !== -1) {
          if (this.isWhereYouClickWhereYouGo()) {
            cursorMessage = this.handleMouseOverObject(roomObjectCategory, roomId, moveMouseEventCache);
          }
        } else {
          cursorMessage = new RoomObjectTileCursorUpdateMessage(null, 0, false, moveMouseEventCache.eventId);
        }
      }
      let eventHandler = tileCursor.getEventHandler();
      eventHandler?.processUpdateMessage(cursorMessage);
    }
    switch (operation) {
      case RoomObjectOperationEnum.OBJECT_MOVE:
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          this.handleObjectMove(moveMouseEventCache, roomId);
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PLACE:
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          this.handleObjectPlace(moveMouseEventCache, roomId);
        }
        break;
    }
  }
  handleMouseOverTile(roomObjectTileMouseEvent, roomId) {
    if (this.isWhereYouClickWhereYouGo())
      return new RoomObjectTileCursorUpdateMessage(
        new Vector3d(
          roomObjectTileMouseEvent.tileXAsInt,
          roomObjectTileMouseEvent.tileYAsInt,
          roomObjectTileMouseEvent.tileZAsInt,
        ),
        0,
        true,
        roomObjectTileMouseEvent.eventId,
      );
    if (this._roomEngine?.getTileCursor(roomId)?.getEventHandler() == null || this._roomEngine == null) return null;
    let tileXAsInt = roomObjectTileMouseEvent.tileXAsInt;
    let tileYAsInt = roomObjectTileMouseEvent.tileYAsInt;
    let tileZAsInt = roomObjectTileMouseEvent.tileZAsInt;
    let tileObjectMap = this._roomEngine.getTileObjectMap(roomId);
    if (tileObjectMap == null) return null;
    let objectIntTile = tileObjectMap.getObjectIntTile(tileXAsInt, tileYAsInt);
    let furniStackingHeightMap = this._roomEngine.getFurniStackingHeightMap(roomId);
    if (furniStackingHeightMap == null) return null;
    if (
      objectIntTile?.getModel() != null &&
      (objectIntTile.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_IS_VARIABLE_HEIGHT) ?? 0) > 0
    ) {
      let tileHeight = furniStackingHeightMap.getTileHeight(tileXAsInt, tileYAsInt);
      let legacyTileHeight = this._roomEngine.getLegacyGeometry(roomId)?.getTileHeight(tileXAsInt, tileYAsInt) ?? 0;
      return new RoomObjectTileCursorUpdateMessage(
        new Vector3d(tileXAsInt, tileYAsInt, tileZAsInt),
        tileHeight - legacyTileHeight,
        true,
        roomObjectTileMouseEvent.eventId,
      );
    }
    return new RoomObjectTileCursorUpdateMessage(
      new Vector3d(tileXAsInt, tileYAsInt, tileZAsInt),
      0,
      true,
      roomObjectTileMouseEvent.eventId,
    );
  }
  handleMouseOverObject(category, roomId, roomObjectMouseEvent) {
    if (this._roomEngine == null || category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) return null;
    let roomObject = this._roomEngine.getRoomObject(
      roomId,
      roomObjectMouseEvent.objectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject == null) return null;
    let activeSurfaceLocation = this.getActiveSurfaceLocation(roomObject, roomObjectMouseEvent);
    return activeSurfaceLocation == null || this._roomEngine.getFurniStackingHeightMap(roomId) == null
      ? null
      : new RoomObjectTileCursorUpdateMessage(
          new Vector3d(activeSurfaceLocation.x, activeSurfaceLocation.y, roomObject.getLocation()?.z ?? 0),
          activeSurfaceLocation.z,
          true,
          roomObjectMouseEvent.eventId,
        );
  }
  handleRoomObjectMouseEnter(roomObjectMouseEvent, roomId) {
    if (this._roomEngine == null) return;
    let objectType = roomObjectMouseEvent.objectType ?? "";
    let objectId = roomObjectMouseEvent.objectId;
    if (this._roomEngine.getRoomObjectCategory(objectType) === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      this.handleMouseEnterAvatar(objectId, roomObjectMouseEvent, roomId);
    }
    this._roomEngine.events.dispatchEvent?.(
      new RoomEngineObjectEvent(
        RoomEngineObjectEvent.MOUSE_ENTER,
        roomId,
        roomObjectMouseEvent.objectId,
        this._roomEngine.getRoomObjectCategory(roomObjectMouseEvent.objectType ?? ""),
      ),
    );
  }
  handleRoomObjectMouseLeave(roomObjectMouseEvent, roomId) {
    if (this._roomEngine == null) return;
    let objectType = roomObjectMouseEvent.objectType ?? "";
    if (this._roomEngine.getRoomObjectCategory(objectType) === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      let tileCursor = this._roomEngine.getTileCursor(roomId);
      if (tileCursor?.getEventHandler() != null) {
        let roomObjectDataUpdateMessage = new RoomObjectDataUpdateMessage(0, new LegacyStuffData());
        let eventHandler = tileCursor.getEventHandler();
        eventHandler?.processUpdateMessage(roomObjectDataUpdateMessage);
      }
    }
    this._roomEngine.events.dispatchEvent?.(
      new RoomEngineObjectEvent(
        RoomEngineObjectEvent.MOUSE_LEAVE,
        roomId,
        roomObjectMouseEvent.objectId,
        this._roomEngine.getRoomObjectCategory(roomObjectMouseEvent.objectType ?? ""),
      ),
    );
  }
  handleRoomObjectMouseDown(roomObjectMouseEvent, roomId) {
    if (roomObjectMouseEvent == null || roomObjectMouseEvent instanceof RoomObjectTileMouseEvent) return;
    let operation = RoomObjectOperationEnum.OBJECT_UNDEFINED;
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (selectedObjectData != null) {
      operation = selectedObjectData.operation;
    }
    let objectId = roomObjectMouseEvent.objectId;
    let objectType = roomObjectMouseEvent.objectType ?? "";
    let roomObjectCategory =
      this._roomEngine?.getRoomObjectCategory(objectType) ?? RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    if (
      operation === RoomObjectOperationEnum.OBJECT_UNDEFINED &&
      (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
        roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM ||
        objectType === RoomObjectUserTypes.MONSTERPLANT ||
        objectType === RoomObjectUserTypes.RENTABLE_BOT) &&
      ((roomObjectMouseEvent.altKey && !roomObjectMouseEvent.ctrlKey && !roomObjectMouseEvent.shiftKey) ||
        this.decorateModeMove(roomObjectMouseEvent)) &&
      !this._roomEngine?.isGameMode
    ) {
      this._roomEngine?.events.dispatchEvent?.(
        new RoomEngineObjectEvent(RoomEngineObjectEvent.REQUEST_MOVE, roomId, objectId, roomObjectCategory),
      );
    }
  }
  decorateModeMove(roomObjectMouseEvent) {
    return !!this._roomEngine?.isDecorateMode && !(roomObjectMouseEvent.ctrlKey || roomObjectMouseEvent.shiftKey);
  }
  handleObjectMove(roomObjectMouseEvent, roomId) {
    if (roomObjectMouseEvent == null || this._roomEngine == null || this._roomEngine.events == null) return;
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (selectedObjectData == null) return;
    let roomObject = this._roomEngine.getRoomObject(roomId, selectedObjectData.id, selectedObjectData.category);
    if (roomObject == null) return;
    let canPlace = true;
    if (
      selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
      selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
    ) {
      let furniStackingHeightMap = this._roomEngine.getFurniStackingHeightMap(roomId);
      let tileMouseEvent = roomObjectMouseEvent instanceof RoomObjectTileMouseEvent ? roomObjectMouseEvent : null;
      if (!(
        tileMouseEvent != null &&
        this.handleFurnitureMove(
          roomObject,
          selectedObjectData,
          tileMouseEvent.tileX + 0.5,
          tileMouseEvent.tileY + 0.5,
          furniStackingHeightMap,
        )
      )) {
        this.handleFurnitureMove(
          roomObject,
          selectedObjectData,
          selectedObjectData.loc?.x ?? 0,
          selectedObjectData.loc?.y ?? 0,
          furniStackingHeightMap,
        );
        canPlace = false;
      }
    } else if (selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      canPlace = false;
      let wallMouseEvent = roomObjectMouseEvent instanceof RoomObjectWallMouseEvent ? roomObjectMouseEvent : null;
      if (
        wallMouseEvent != null &&
        this.handleWallItemMove(
          roomObject,
          selectedObjectData,
          wallMouseEvent.wallLocation,
          wallMouseEvent.wallWidth,
          wallMouseEvent.wallHeight,
          wallMouseEvent.x,
          wallMouseEvent.y,
          wallMouseEvent.direction,
        )
      ) {
        canPlace = true;
      }
      if (!canPlace) {
        if (selectedObjectData.loc != null) {
          roomObject.setLocation(selectedObjectData.loc);
        }
        if (selectedObjectData.dir != null) {
          roomObject.setDirection(selectedObjectData.dir);
        }
      }
      this._roomEngine.updateObjectRoomWindow(roomId, selectedObjectData.id, canPlace);
    }
    if (canPlace) {
      this.setObjectAlphaMultiplier(roomObject, 0.5);
      this._roomEngine.setObjectMoverIconSpriteVisible(false);
    } else {
      this.setObjectAlphaMultiplier(roomObject, 0);
      this._roomEngine.setObjectMoverIconSpriteVisible(true);
    }
  }
  handleObjectPlace(roomObjectMouseEvent, roomId) {
    if (roomObjectMouseEvent == null || this._roomEngine == null || this._roomEngine.events == null) return;
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (selectedObjectData == null) return;
    let roomObject = this._roomEngine.getRoomObject(roomId, selectedObjectData.id, selectedObjectData.category);
    let tileMouseEvent = roomObjectMouseEvent instanceof RoomObjectTileMouseEvent ? roomObjectMouseEvent : null;
    let wallMouseEvent = roomObjectMouseEvent instanceof RoomObjectWallMouseEvent ? roomObjectMouseEvent : null;
    if (roomObject == null) {
      if (selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE && tileMouseEvent != null)
        this._roomEngine.addObjectFurniture(
          roomId,
          selectedObjectData.id,
          selectedObjectData.typeId,
          selectedObjectData.loc ?? new Vector3d(),
          selectedObjectData.dir ?? new Vector3d(),
          selectedObjectData.state,
          selectedObjectData.stuffData ?? new LegacyStuffData(),
          Number(selectedObjectData.instanceData),
          -1,
          0,
          0,
          "",
          false,
        );
      else if (
        selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM &&
        wallMouseEvent != null
      )
        this._roomEngine.addObjectWallItem(
          roomId,
          selectedObjectData.id,
          selectedObjectData.typeId,
          selectedObjectData.loc ?? new Vector3d(),
          selectedObjectData.dir ?? new Vector3d(),
          0,
          selectedObjectData.instanceData ?? "",
          0,
        );
      else if (selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER && tileMouseEvent != null) {
        this._roomEngine.addObjectUser(
          roomId,
          selectedObjectData.id,
          new Vector3d(),
          new Vector3d(180),
          180,
          selectedObjectData.typeId,
          selectedObjectData.instanceData,
        );
        let model = this._roomEngine
          .getRoomObject(roomId, selectedObjectData.id, selectedObjectData.category)
          ?.getModel();
        if (model != null && selectedObjectData.posture != null) {
          model.setString(RoomObjectVariableEnum.AVATAR_POSTURE, selectedObjectData.posture);
        }
      }
      roomObject = this._roomEngine.getRoomObject(roomId, selectedObjectData.id, selectedObjectData.category);
      if (roomObject != null && selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
        let numberArray = roomObject.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS);
        if (numberArray != null && numberArray.length > 0) {
          let direction = numberArray[0];
          let previousDirection = Math.trunc(selectedObjectData.dir?.x ?? 0);
          if (numberArray.indexOf(previousDirection) >= 0) {
            direction = previousDirection;
          }
          let vector3d = new Vector3d(direction);
          roomObject.setDirection(vector3d);
          this.updateSelectedObjectData(
            roomId,
            selectedObjectData.id,
            selectedObjectData.category,
            selectedObjectData.loc ?? new Vector3d(),
            vector3d,
            selectedObjectData.operation,
            selectedObjectData.typeId,
            selectedObjectData.instanceData,
            selectedObjectData.stuffData,
            selectedObjectData.state,
            selectedObjectData.animFrame,
            selectedObjectData.posture,
          );
          selectedObjectData = this.getSelectedObjectData(roomId);
          if (selectedObjectData == null) return;
        }
      }
      this.setObjectAlphaMultiplier(roomObject, 0.5);
      this._roomEngine.setObjectMoverIconSpriteVisible(true);
    }
    if (roomObject == null) return;
    let placed = true;
    let furniStackingHeightMap = this._roomEngine.getFurniStackingHeightMap(roomId);
    if (selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      if (!(
        tileMouseEvent != null &&
        this.handleFurnitureMove(
          roomObject,
          selectedObjectData,
          tileMouseEvent.tileX + 0.5,
          tileMouseEvent.tileY + 0.5,
          furniStackingHeightMap,
        )
      )) {
        this._roomEngine.disposeObjectFurniture(roomId, selectedObjectData.id);
        placed = false;
      }
    } else {
      if (selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
        placed = false;
        if (
          wallMouseEvent != null &&
          this.handleWallItemMove(
            roomObject,
            selectedObjectData,
            wallMouseEvent.wallLocation,
            wallMouseEvent.wallWidth,
            wallMouseEvent.wallHeight,
            wallMouseEvent.x,
            wallMouseEvent.y,
            wallMouseEvent.direction,
          )
        ) {
          placed = true;
        }
        if (!placed) {
          this._roomEngine.disposeObjectWallItem(roomId, selectedObjectData.id);
        }
        this._roomEngine.updateObjectRoomWindow(roomId, selectedObjectData.id, placed);
      } else {
        if (selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          if (!(
            tileMouseEvent != null &&
            this.handleUserPlace(
              roomObject,
              tileMouseEvent.tileX + 0.5,
              tileMouseEvent.tileY + 0.5,
              this._roomEngine.getLegacyGeometry(roomId),
            )
          )) {
            this._roomEngine.disposeObjectUser(roomId, selectedObjectData.id);
            placed = false;
          }
        }
      }
    }
    this._roomEngine.setObjectMoverIconSpriteVisible(!placed);
  }
  handleMoveTargetFurni(roomId, roomObjectEvent) {
    if (this._roomEngine == null) return false;
    let roomObject = this._roomEngine.getRoomObject(
      roomId,
      roomObjectEvent.objectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    let activeSurfaceLocation = this.getActiveSurfaceLocation(roomObject, roomObjectEvent);
    return activeSurfaceLocation != null && !this.roomEngine?.isMoveBlocked()
      ? (this.walkTo(activeSurfaceLocation.x, activeSurfaceLocation.y), true)
      : false;
  }
  getActiveSurfaceLocation(roomObject, roomObjectMouseEvent) {
    if (roomObject == null || roomObjectMouseEvent == null || this._roomEngine?.sessionDataManager == null) return null;
    let floorItemDataByName = this._roomEngine.sessionDataManager.getFloorItemDataByName(roomObject.getType());
    if (
      floorItemDataByName == null ||
      !(floorItemDataByName.canStandOn || floorItemDataByName.canSitOn || floorItemDataByName.canLayOn)
    )
      return null;
    let model = roomObject.getModel();
    if (model == null) return null;
    let furniX = Math.trunc(roomObject.getLocation()?.x ?? 0);
    let furniY = Math.trunc(roomObject.getLocation()?.y ?? 0);
    let sizeX = Math.trunc(model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X));
    let sizeY = Math.trunc(model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y));
    let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z);
    let direction = Math.trunc(roomObject.getDirection()?.x ?? 0);
    if (direction === 90 || direction === 270) {
      let swap = sizeX;
      sizeX = sizeY;
      sizeY = swap;
    }
    if (sizeX < 1) {
      sizeX = 1;
    }
    if (sizeY < 1) {
      sizeY = 1;
    }
    let activeRoomActiveCanvas = this._roomEngine.getActiveRoomActiveCanvas();
    if (activeRoomActiveCanvas?.geometry == null) return null;
    let scale = activeRoomActiveCanvas.geometry.scale;
    let canSitOn = floorItemDataByName.canSitOn;
    let sitOffset = canSitOn ? 0.5 : 0;
    let mouseX = (scale / 2 + roomObjectMouseEvent.spriteOffsetX + roomObjectMouseEvent.localX) / (scale / 4);
    let mouseY =
      (roomObjectMouseEvent.spriteOffsetY + roomObjectMouseEvent.localY + ((number - sitOffset) * scale) / 2) /
      (scale / 4);
    let isoX = (mouseX + 2 * mouseY) / 4;
    let isoY = (mouseX - 2 * mouseY) / 4;
    let tileX = Math.floor(furniX + isoX);
    let tileY = Math.floor(furniY - isoY + 1);
    let outOfBounds = false;
    if (tileX < furniX || tileX >= furniX + sizeX || tileY < furniY || tileY >= furniY + sizeY) {
      outOfBounds = true;
    }
    let surfaceZ = canSitOn ? number - 0.5 : number;
    return outOfBounds ? null : new Vector3d(tileX, tileY, surfaceZ);
  }
  handleObjectStateChange(roomObjectStateChangeEvent, roomId) {
    if (roomObjectStateChangeEvent != null) {
      this.changeObjectState(
        roomId,
        roomObjectStateChangeEvent.objectId,
        roomObjectStateChangeEvent.objectType ?? "",
        roomObjectStateChangeEvent.param,
        false,
      );
    }
  }
  handleObjectRandomStateChange(roomObjectStateChangeEvent, roomId) {
    if (roomObjectStateChangeEvent != null) {
      this.changeObjectState(
        roomId,
        roomObjectStateChangeEvent.objectId,
        roomObjectStateChangeEvent.objectType ?? "",
        roomObjectStateChangeEvent.param,
        true,
      );
    }
  }
  handleObjectWidgetRequestEvent(roomObjectEvent, roomId) {
    if (this._roomEngine == null || roomObjectEvent == null) return;
    let objectId = roomObjectEvent.objectId;
    let objectType = roomObjectEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    let events = this._roomEngine.events;
    let eventHandler = roomObjectEvent.object?.getEventHandler();
    switch (roomObjectEvent.type) {
      case RoomObjectWidgetRequestEvent.OPEN_WIDGET:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET,
            roomId,
            objectId,
            roomObjectCategory,
            eventHandler?.widget ?? null,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.CLOSE_WIDGET:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET,
            roomId,
            objectId,
            roomObjectCategory,
            eventHandler?.widget ?? null,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.OPEN_FURNI_CONTEXT_MENU:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_OPEN_FURNI_CONTEXT_MENU,
            roomId,
            objectId,
            roomObjectCategory,
            eventHandler?.contextMenu ?? null,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.CLOSE_FURNI_CONTEXT_MENU:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_CLOSE_FURNI_CONTEXT_MENU,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.PLACEHOLDER:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_PLACEHOLDER,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.CREDITFURNI:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_CREDITFURNI,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.STICKIE:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_STICKIE, roomId, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.PRESENT:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_PRESENT, roomId, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.TROPHY:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_TROPHY, roomId, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.TEASER:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_TEASER, roomId, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.ECOTRONBOX:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_ECOTRONBOX, roomId, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.DIMMER:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_DIMMER, roomId, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.REMOVE_DIMMER:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REMOVE_DIMMER, roomId, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.CLOTHING_CHANGE:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_CLOTHING_CHANGE,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.PLAYLIST_EDITOR:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_PLAYLIST_EDITOR,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.MANNEQUIN:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_MANNEQUIN, roomId, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.PET_PRODUCT_MENU:
        events.dispatchEvent?.(
          new RoomEngineUseProductEvent(
            RoomEngineUseProductEvent.USE_PRODUCT_FROM_ROOM,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.GUILD_FURNI_CONTEXT_MENU: {
        let guildId = Math.trunc(
          roomObjectEvent.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_GUILD_ID) ??
            0,
        );
        this._roomEngine.connection?.send?.(
          new GetGuildFurniContextMenuInfoMessageComposer(roomObjectEvent.objectId, guildId),
        );
        break;
      }
      case RoomObjectWidgetRequestEvent.MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.BACKGROUND_COLOR:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_BACKGROUND_COLOR,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.HIDE_AREA:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_AREA_HIDE, roomId, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.MYSTERYBOX_OPEN_DIALOG:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_MYSTERYBOX_OPEN_DIALOG,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.EFFECTBOX_OPEN_DIALOG:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_EFFECTBOX_OPEN_DIALOG,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.MYSTERYTROPHY_OPEN_DIALOG:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_MYSTERYTROPHY_OPEN_DIALOG,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_OPEN:
        this._roomEngine.connection?.send?.(new GetResolutionAchievementsMessageComposer(roomObjectEvent.objectId, 0));
        break;
      case RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_ENGRAVING:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_FAILED:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_FAILED,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.FRIEND_FURNITURE_CONFIRM:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_CONFIRM,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.FRIEND_FURNITURE_ENGRAVING:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_ENGRAVING,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.BADGE_DISPLAY_ENGRAVING:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_BADGE_DISPLAY_ENGRAVING,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.HIGH_SCORE_DISPLAY:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_HIGH_SCORE_DISPLAY,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.HIDE_HIGH_SCORE_DISPLAY:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_HIDE_HIGH_SCORE_DISPLAY,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.INTERNAL_LINK:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_INTERNAL_LINK,
            roomId,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.ROOM_LINK:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_ROOM_LINK, roomId, objectId, roomObjectCategory),
        );
        break;
    }
  }
  handleObjectRoomAdEvent(roomObjectEvent, roomId) {
    if (this._roomEngine?.events == null || roomObjectEvent == null) return;
    let objectId = roomObjectEvent.objectId;
    let objectType = roomObjectEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    let roomAdEvent = roomObjectEvent;
    let adEventType = null;
    switch (roomObjectEvent.type) {
      case RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK:
        this._roomEngine.events.dispatchEvent?.(roomObjectEvent);
        if (roomAdEvent != null && this._roomEngine.toolbar != null) {
          if (roomAdEvent.clickUrl === "NAVIGATOR_GAMES") {
            this._roomEngine.toolbar.toggleWindowVisibility?.("GAMES");
          } else {
            if (roomAdEvent.clickUrl !== "") {
              ClassUtils.asType(this._roomEngine, Component).context.createLinkEvent(roomAdEvent.clickUrl);
            }
          }
        }
        adEventType = RoomEngineRoomAdEvent.FURNI_CLICK;
        break;
      case RoomObjectRoomAdEvent.ROOM_AD_FURNI_DOUBLE_CLICK:
        if (roomAdEvent != null && this._roomEngine.catalog != null) {
          let clickUrl = roomAdEvent.clickUrl;
          let catalogPagePrefix = "CATALOG_PAGE:";
          if (clickUrl != null && clickUrl.indexOf(catalogPagePrefix) === 0) {
            let pageName = clickUrl.substring(catalogPagePrefix.length);
            this._roomEngine.catalog.openCatalogPage?.(pageName);
          }
        }
        adEventType = RoomEngineRoomAdEvent.FURNI_DOUBLE_CLICK;
        break;
      case RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_SHOW:
        adEventType = RoomEngineRoomAdEvent.TOOLTIP_SHOW;
        break;
      case RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_HIDE:
        adEventType = RoomEngineRoomAdEvent.TOOLTIP_HIDE;
        break;
      case RoomObjectRoomAdEvent.ROOM_AD_LOAD_IMAGE:
        if (roomAdEvent != null) {
          this._roomEngine.requestRoomAdImage(
            roomId,
            objectId,
            roomObjectCategory,
            roomAdEvent.imageUrl,
            roomAdEvent.clickUrl,
          );
        }
        break;
    }
    if (adEventType != null) {
      this._roomEngine.events.dispatchEvent?.(
        new RoomEngineObjectEvent(adEventType, roomId, objectId, roomObjectCategory),
      );
    }
  }
  handleObjectActionEvent(roomObjectEvent, roomId) {
    if (roomObjectEvent != null) {
      this.useObject(roomId, roomObjectEvent.objectId, roomObjectEvent.objectType ?? "", roomObjectEvent.type);
    }
  }
  handleObjectSoundMachineEvent(roomObjectEvent, roomId) {
    if (roomObjectEvent == null || this._roomEngine == null) return;
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(roomObjectEvent.objectType ?? "");
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (!(
      selectedObjectData != null &&
      selectedObjectData.category === roomObjectCategory &&
      selectedObjectData.id === roomObjectEvent.objectId &&
      selectedObjectData.operation === RoomObjectOperationEnum.OBJECT_PLACE
    ))
      switch (roomObjectEvent.type) {
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_INIT:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.SOUND_MACHINE_INIT,
              roomId,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_START:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.SOUND_MACHINE_SWITCHED_ON,
              roomId,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_STOP:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.SOUND_MACHINE_SWITCHED_OFF,
              roomId,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_DISPOSE:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.SOUND_MACHINE_DISPOSE,
              roomId,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
      }
  }
  handleObjectJukeboxEvent(roomObjectEvent, roomId) {
    if (roomObjectEvent == null || this._roomEngine == null) return;
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(roomObjectEvent.objectType ?? "");
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (!(
      selectedObjectData != null &&
      selectedObjectData.category === roomObjectCategory &&
      selectedObjectData.id === roomObjectEvent.objectId &&
      selectedObjectData.operation === RoomObjectOperationEnum.OBJECT_PLACE
    ))
      switch (roomObjectEvent.type) {
        case RoomObjectFurnitureActionEvent.JUKEBOX_INIT:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.JUKEBOX_INIT,
              roomId,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_START:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.JUKEBOX_SWITCHED_ON,
              roomId,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_MACHINE_STOP:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.JUKEBOX_SWITCHED_OFF,
              roomId,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_DISPOSE:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.JUKEBOX_DISPOSE,
              roomId,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
      }
  }
  handleObjectGroupBadgeEvent(roomObjectEvent, roomId) {
    if (this._roomEngine?.events == null || roomObjectEvent == null) return;
    let objectId = roomObjectEvent.objectId;
    let objectType = roomObjectEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    if (roomObjectEvent.type === RoomObjectBadgeAssetEvent.LOAD_BADGE) {
      let badgeEvent = roomObjectEvent;
      if (badgeEvent != null) {
        this._roomEngine.requestBadgeImageAsset(
          roomId,
          objectId,
          roomObjectCategory,
          badgeEvent.badgeId,
          badgeEvent.groupBadge,
        );
      }
    }
  }
  handleObjectFurniIconAssetEvent(roomObjectEvent, roomId) {
    if (this._roomEngine?.events == null || roomObjectEvent == null) return;
    let objectId = roomObjectEvent.objectId;
    let objectType = roomObjectEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    if (roomObjectEvent.type === RoomObjectFurniIconAssetEvent.LOAD_FURNI_ICON) {
      let iconEvent = roomObjectEvent;
      if (iconEvent != null) {
        this._roomEngine.requestFurniIconAsset(
          roomId,
          objectId,
          roomObjectCategory,
          iconEvent.wallItem,
          iconEvent.typeId,
          iconEvent.extra,
        );
      }
    }
  }
  handleObjectFloorHoleEvent(roomObjectEvent, roomId) {
    if (!(roomObjectEvent == null || this._roomEngine == null))
      switch (roomObjectEvent.type) {
        case RoomObjectFloorHoleEvent.ADD_HOLE:
          this._roomEngine.addFloorHole(roomId, roomObjectEvent.objectId);
          break;
        case RoomObjectFloorHoleEvent.REMOVE_HOLE:
          this._roomEngine.removeFloorHole(roomId, roomObjectEvent.objectId);
          break;
      }
  }
  handleRoomActionMouseRequestEvent(roomObjectEvent, roomId) {
    this._roomEngine?.requestMouseCursor(
      roomObjectEvent.type,
      roomObjectEvent.objectId,
      roomObjectEvent.objectType ?? "",
    );
  }
  handleObjectDimmerStateEvent(roomObjectEvent, roomId) {
    if (
      !(roomObjectEvent == null || this._roomEngine?.connection == null) &&
      roomObjectEvent.type === RoomObjectDimmerStateUpdateEvent.DIMMER_STATE
    ) {
      let dimmerEvent = roomObjectEvent;
      if (dimmerEvent != null) {
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineDimmerStateEvent(
            roomId,
            roomObjectEvent.objectId,
            dimmerEvent.state,
            dimmerEvent.presetId,
            dimmerEvent.effectId,
            dimmerEvent.color,
            dimmerEvent.brightness,
            dimmerEvent.dimmerLighting,
          ),
        );
      }
    }
  }
  handleRoomObjectPlaySoundEvent(roomObjectPlaySoundIdEvent, roomId) {
    if (roomObjectPlaySoundIdEvent == null || this._roomEngine?.connection == null) return;
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(roomObjectPlaySoundIdEvent.objectType ?? "");
    switch (roomObjectPlaySoundIdEvent.type) {
      case RoomObjectPlaySoundIdEvent.PLAY_SOUND:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectPlaySoundEvent(
            RoomEngineObjectPlaySoundEvent.PLAY_SOUND,
            roomId,
            roomObjectPlaySoundIdEvent.objectId,
            roomObjectCategory,
            roomObjectPlaySoundIdEvent.soundId,
            roomObjectPlaySoundIdEvent.pitch,
          ),
        );
        break;
      case RoomObjectPlaySoundIdEvent.PLAY_SOUND_AT_PITCH:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectPlaySoundEvent(
            RoomEngineObjectPlaySoundEvent.PLAY_SOUND_AT_PITCH,
            roomId,
            roomObjectPlaySoundIdEvent.objectId,
            roomObjectCategory,
            roomObjectPlaySoundIdEvent.soundId,
            roomObjectPlaySoundIdEvent.pitch,
          ),
        );
        break;
    }
  }
  handleRoomObjectSamplePlaybackEvent(roomObjectSamplePlaybackEvent, roomId) {
    if (roomObjectSamplePlaybackEvent == null || this._roomEngine?.connection == null) return;
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(roomObjectSamplePlaybackEvent.objectType ?? "");
    switch (roomObjectSamplePlaybackEvent.type) {
      case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectSamplePlaybackEvent(
            RoomEngineObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED,
            roomId,
            roomObjectSamplePlaybackEvent.objectId,
            roomObjectCategory,
            roomObjectSamplePlaybackEvent.sampleId,
            roomObjectSamplePlaybackEvent.pitch,
          ),
        );
        break;
      case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectSamplePlaybackEvent(
            RoomEngineObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED,
            roomId,
            roomObjectSamplePlaybackEvent.objectId,
            roomObjectCategory,
            roomObjectSamplePlaybackEvent.sampleId,
            roomObjectSamplePlaybackEvent.pitch,
          ),
        );
        break;
      case RoomObjectSamplePlaybackEvent.PLAY_SAMPLE:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectSamplePlaybackEvent(
            RoomEngineObjectSamplePlaybackEvent.PLAY_SAMPLE,
            roomId,
            roomObjectSamplePlaybackEvent.objectId,
            roomObjectCategory,
            roomObjectSamplePlaybackEvent.sampleId,
            roomObjectSamplePlaybackEvent.pitch,
          ),
        );
        break;
      case RoomObjectSamplePlaybackEvent.CHANGE_PITCH:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectSamplePlaybackEvent(
            RoomEngineObjectSamplePlaybackEvent.CHANGE_PITCH,
            roomId,
            roomObjectSamplePlaybackEvent.objectId,
            roomObjectCategory,
            roomObjectSamplePlaybackEvent.sampleId,
            roomObjectSamplePlaybackEvent.pitch,
          ),
        );
        break;
    }
  }
  handleRoomObjectHSLColorEnableEvent(roomObjectHSLColorEnableEvent, roomId) {
    if (!(roomObjectHSLColorEnableEvent == null || this._roomEngine?.connection == null)) {
      if (roomObjectHSLColorEnableEvent.type === RoomObjectHSLColorEnableEvent.ROOM_BACKGROUND_COLOR) {
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineHSLColorEnableEvent(
            RoomEngineHSLColorEnableEvent.ROOM_BACKGROUND_COLOR,
            roomId,
            roomObjectHSLColorEnableEvent.enable,
            roomObjectHSLColorEnableEvent.hue,
            roomObjectHSLColorEnableEvent.saturation,
            roomObjectHSLColorEnableEvent.lightness,
          ),
        );
      }
    }
  }
  handleRoomObjectDataRequestEvent(roomObjectEvent, roomId) {
    if (this._roomEngine == null || roomObjectEvent == null || roomObjectEvent.object == null) return;
    let model = roomObjectEvent.object.getModel();
    if (model != null)
      switch (roomObjectEvent.type) {
        case RoomObjectDataRequestEvent.CURRENT_USER_ID:
          model.setNumber(
            RoomObjectVariableEnum.SESSION_CURRENT_USER_ID,
            this._roomEngine.sessionDataManager?.userId ?? 0,
          );
          break;
        case RoomObjectDataRequestEvent.URL_PREFIX:
          model.setString(
            RoomObjectVariableEnum.SESSION_URL_PREFIX,
            this._roomEngine.configuration?.getProperty("url.prefix") ?? "",
          );
          break;
      }
  }
  handleSelectedObjectMove(roomObjectEvent, roomId) {
    if (this._roomEngine == null) return;
    let objectId = roomObjectEvent.objectId;
    let objectType = roomObjectEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    let roomObject = this._roomEngine.getRoomObject(roomId, objectId, roomObjectCategory);
    let selectionArrow = this._roomEngine.getSelectionArrow(roomId);
    if (roomObject != null && selectionArrow?.getEventHandler() != null) {
      let location = roomObject.getLocation();
      let roomObjectUpdateMessage = new RoomObjectUpdateMessage(location ?? new Vector3d(), null);
      let eventHandler = selectionArrow.getEventHandler();
      eventHandler?.processUpdateMessage(roomObjectUpdateMessage);
    }
  }
  handleSelectedObjectRemove(roomObjectEvent, roomId) {
    this.setSelectedAvatar(roomId, 0, false);
  }
  handleObjectSlide(roomObjectEvent, roomId) {
    if (this._roomEngine == null) return;
    if (
      this._roomEngine.getRoomObjectCategory(roomObjectEvent.objectType ?? "") ===
      RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
    ) {
      this._roomEngine.updateObjectRoomWindow(roomId, roomObjectEvent.objectId);
    }
  }
  handleFurnitureMove(roomObjectController, selectedRoomObjectData, x, y, furniStackingHeightMap) {
    if (roomObjectController == null || selectedRoomObjectData == null) return false;
    x = Math.trunc(x);
    y = Math.trunc(y);
    let vector3d = new Vector3d();
    vector3d.assign(roomObjectController.getDirection());
    if (selectedRoomObjectData.dir != null) {
      roomObjectController.setDirection(selectedRoomObjectData.dir);
    }
    let vector3d2 = new Vector3d(x, y, 0);
    let vector3d3 = new Vector3d();
    vector3d3.assign(roomObjectController.getDirection());
    let location = this.validateFurnitureLocation(
      roomObjectController,
      vector3d2,
      selectedRoomObjectData.loc,
      selectedRoomObjectData.dir,
      furniStackingHeightMap,
    );
    if (location == null) {
      vector3d3.x = this.getValidRoomObjectDirection(roomObjectController, true);
      roomObjectController.setDirection(vector3d3);
      location = this.validateFurnitureLocation(
        roomObjectController,
        vector3d2,
        selectedRoomObjectData.loc,
        selectedRoomObjectData.dir,
        furniStackingHeightMap,
      );
    }
    return location == null
      ? (roomObjectController.setDirection(vector3d), false)
      : (roomObjectController.setLocation(location), roomObjectController.setDirection(vector3d3), true);
  }
  handleWallItemMove(
    roomObjectController,
    selectedRoomObjectData,
    wallLocation,
    wallWidth,
    wallHeight,
    x,
    y,
    direction,
  ) {
    if (roomObjectController == null || selectedRoomObjectData == null) return false;
    let vector3d = new Vector3d(direction);
    let location = this.validateWallItemLocation(
      roomObjectController,
      wallLocation,
      wallWidth,
      wallHeight,
      x,
      y,
      selectedRoomObjectData,
    );
    return location == null
      ? false
      : (roomObjectController.setLocation(location), roomObjectController.setDirection(vector3d), true);
  }
  handleUserPlace(roomObjectController, x, y, legacyWallGeometry) {
    x = Math.trunc(x);
    y = Math.trunc(y);
    return legacyWallGeometry == null || !legacyWallGeometry.isRoomTile(x, y)
      ? false
      : (roomObjectController.setLocation(new Vector3d(x, y, legacyWallGeometry.getTileHeight(x, y))), true);
  }
  validateFurnitureDirection(roomObject, vector3d, furniStackingHeightMap) {
    let model = roomObject?.getModel();
    if (model == null || vector3d == null) return false;
    let direction = roomObject.getDirection();
    let location = roomObject.getLocation();
    if (direction == null || location == null) return false;
    if (direction.x % 180 === vector3d.x % 180) return true;
    let { width, height } = getObjectTileSize(model);
    let oldWidth = width;
    let oldHeight = height;
    let swap = 0;
    let rotationIndex = ((((vector3d.x + 45) | 0) % 360) / 90) | 0;
    if (rotationIndex === 1 || rotationIndex === 3) {
      swap = width;
      width = height;
      height = swap;
    }
    rotationIndex = ((((direction.x + 45) | 0) % 360) / 90) | 0;
    if (rotationIndex === 1 || rotationIndex === 3) {
      swap = oldWidth;
      oldWidth = oldHeight;
      oldHeight = swap;
    }
    if (furniStackingHeightMap != null && location != null) {
      let x = Math.trunc(location.x);
      let y = Math.trunc(location.y);
      let alwaysStackable = (model.getNumber(RoomObjectVariableEnum.FURNITURE_ALWAYS_STACKABLE) ?? 0) === 1;
      return furniStackingHeightMap.validateLocation(
        x,
        y,
        width,
        height,
        x,
        y,
        oldWidth,
        oldHeight,
        alwaysStackable,
        location.z,
      );
    }
    return false;
  }
  validateFurnitureLocation(roomObject, location, oldLocation, oldDirection, furniStackingHeightMap) {
    let model = roomObject?.getModel();
    if (model == null || location == null || oldLocation == null || oldDirection == null) return null;
    let direction = roomObject.getDirection();
    if (direction == null) return null;
    if (location.x === oldLocation.x && location.y === oldLocation.y && direction.x === oldDirection.x) {
      let vector3d = new Vector3d();
      vector3d.assign(oldLocation);
      return vector3d;
    }
    let { width, height } = getObjectTileSize(model);
    let oldX = Math.trunc(oldLocation.x);
    let oldY = Math.trunc(oldLocation.y);
    let oldWidth = width;
    let oldHeight = height;
    let swap = 0;
    let rotationIndex = ((((direction.x + 45) | 0) % 360) / 90) | 0;
    if (rotationIndex === 1 || rotationIndex === 3) {
      swap = width;
      width = height;
      height = swap;
    }
    rotationIndex = ((((oldDirection.x + 45) | 0) % 360) / 90) | 0;
    if (rotationIndex === 1 || rotationIndex === 3) {
      swap = oldWidth;
      oldWidth = oldHeight;
      oldHeight = swap;
    }
    if (furniStackingHeightMap != null) {
      let x = Math.trunc(location.x);
      let y = Math.trunc(location.y);
      let alwaysStackable =
        (roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_ALWAYS_STACKABLE) ?? 0) === 1;
      if (
        furniStackingHeightMap.validateLocation(x, y, width, height, oldX, oldY, oldWidth, oldHeight, alwaysStackable)
      )
        return new Vector3d(location.x, location.y, furniStackingHeightMap.getTileHeight(x, y));
    }
    return null;
  }
  validateWallItemLocation(roomObject, wallLocation, wallWidth, wallHeight, x, y, selectedRoomObjectData) {
    if (
      roomObject?.getModel() == null ||
      wallLocation == null ||
      wallWidth == null ||
      wallHeight == null ||
      selectedRoomObjectData == null
    )
      return null;
    let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X) ?? 0;
    let furnitureSizeZ = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z) ?? 0;
    let furnitureCenterZ = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_CENTER_Z) ?? 0;
    if (
      x < number / 2 ||
      x > wallWidth.length - number / 2 ||
      y < furnitureCenterZ ||
      y > wallHeight.length - (furnitureSizeZ - furnitureCenterZ)
    ) {
      if (x < number / 2 && x <= wallWidth.length - number / 2) {
        x = number / 2;
      } else {
        if (x >= number / 2 && x > wallWidth.length - number / 2) {
          x = wallWidth.length - number / 2;
        }
      }
      if (y < furnitureCenterZ && y <= wallHeight.length - (furnitureSizeZ - furnitureCenterZ)) {
        y = furnitureCenterZ;
      } else {
        if (y >= furnitureCenterZ && y > wallHeight.length - (furnitureSizeZ - furnitureCenterZ)) {
          y = wallHeight.length - (furnitureSizeZ - furnitureCenterZ);
        }
      }
    }
    if (
      x < number / 2 ||
      x > wallWidth.length - number / 2 ||
      y < furnitureCenterZ ||
      y > wallHeight.length - (furnitureSizeZ - furnitureCenterZ)
    )
      return null;
    let location = Vector3d.sum(
      Vector3d.product(wallWidth, x / wallWidth.length),
      Vector3d.product(wallHeight, y / wallHeight.length),
    );
    location = Vector3d.sum(wallLocation, location);
    return location;
  }
  setObjectAlphaMultiplier(roomObjectController, alpha) {
    if (roomObjectController?.getModelController() == null) return;
    let variable =
      roomObjectController.getType() === RoomObjectUserTypes.RENTABLE_BOT ||
      roomObjectController.getType() === RoomObjectUserTypes.USER
        ? RoomObjectVariableEnum.AVATAR_ALPHA_MULTIPLIER
        : RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER;
    roomObjectController.getModelController()?.setNumber(variable, alpha);
  }
  setSelectedAvatar(roomId, selectedAvatarId, selected) {
    if (this._roomEngine == null) return;
    let OBJECT_CATEGORY_USER = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let roomObject = this._roomEngine.getRoomObject(roomId, this._selectedAvatarId, OBJECT_CATEGORY_USER);
    if (roomObject?.getEventHandler() != null) {
      let eventHandler = roomObject.getEventHandler();
      eventHandler?.processUpdateMessage(new RoomObjectAvatarSelectedMessage(false));
      this._selectedAvatarId = -1;
    }
    let wasSelected = false;
    if (
      selected &&
      ((roomObject = this._roomEngine.getRoomObject(roomId, selectedAvatarId, OBJECT_CATEGORY_USER)),
      roomObject?.getEventHandler() != null)
    ) {
      let eventHandler = roomObject.getEventHandler();
      eventHandler?.processUpdateMessage(new RoomObjectAvatarSelectedMessage(true));
      wasSelected = true;
      this._selectedAvatarId = selectedAvatarId;
      if (!this._roomEngine.roomEvents?.enabledAchievements?.())
        try {
          this._roomEngine.connection?.send?.(
            new LookToMessageComposer(roomObject.getLocation()?.x ?? 0, roomObject.getLocation()?.y ?? 0),
          );
        } catch {}
    }
    let selectionArrow = this._roomEngine.getSelectionArrow(roomId);
    if (selectionArrow?.getEventHandler() != null)
      if (wasSelected && !this._roomEngine.getActiveRoomIsPlayingGame()) {
        let eventHandler = selectionArrow.getEventHandler();
        eventHandler?.processUpdateMessage(
          new RoomObjectVisibilityUpdateMessage(RoomObjectVisibilityUpdateMessage.ENABLED),
        );
      } else {
        let eventHandler = selectionArrow.getEventHandler();
        eventHandler?.processUpdateMessage(
          new RoomObjectVisibilityUpdateMessage(RoomObjectVisibilityUpdateMessage.DISABLED),
        );
      }
  }
  getSelectedAvatarId() {
    return this._selectedAvatarId;
  }
  getValidRoomObjectDirection(roomObjectController, forward) {
    if (roomObjectController?.getModel() == null) return 0;
    let allowedDirections = null;
    let type = roomObjectController.getType();
    if (type === RoomObjectUserTypes.MONSTERPLANT) {
      allowedDirections =
        roomObjectController.getModel()?.getNumberArray(RoomObjectVariableEnum.PET_ALLOWED_DIRECTIONS) ?? null;
    } else {
      if (type === RoomObjectUserTypes.RENTABLE_BOT) {
        allowedDirections = RoomObjectEventHandler.USER_ALLOWED_DIRECTIONS;
      } else {
        allowedDirections =
          roomObjectController.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS) ?? null;
      }
    }
    let direction = Math.trunc(roomObjectController.getDirection()?.x ?? 0);
    if (allowedDirections != null && allowedDirections.length > 0) {
      let index = allowedDirections.indexOf(direction);
      if (index < 0) {
        index = 0;
        for (let i = 0; i < allowedDirections.length && !(direction <= allowedDirections[i]); i++) index++;
        index %= allowedDirections.length;
      }
      if (forward) {
        index = (index + 1) % allowedDirections.length;
      } else {
        index = (index - 1 + allowedDirections.length) % allowedDirections.length;
      }
      direction = allowedDirections[index];
    }
    return direction;
  }
  rotateActiveObjectPreview(roomId, forward) {
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (
      selectedObjectData == null ||
      this._roomEngine == null ||
      selectedObjectData.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
      (selectedObjectData.operation !== RoomObjectOperationEnum.OBJECT_MOVE &&
        selectedObjectData.operation !== RoomObjectOperationEnum.OBJECT_PLACE)
    )
      return false;
    let roomObject = this._roomEngine.getRoomObject(roomId, selectedObjectData.id, selectedObjectData.category);
    if (roomObject == null) return false;
    let validRoomObjectDirection = this.getValidRoomObjectDirection(roomObject, forward);
    if (validRoomObjectDirection === (roomObject.getDirection()?.x ?? 0)) return false;
    let vector3d = new Vector3d(validRoomObjectDirection);
    return this.validateFurnitureDirection(roomObject, vector3d, this._roomEngine.getFurniStackingHeightMap(roomId))
      ? (roomObject.setDirection(vector3d),
        this.updateSelectedObjectData(
          roomId,
          selectedObjectData.id,
          selectedObjectData.category,
          roomObject.getLocation() ?? new Vector3d(),
          vector3d,
          selectedObjectData.operation,
          selectedObjectData.typeId,
          selectedObjectData.instanceData,
          selectedObjectData.stuffData,
          selectedObjectData.state,
          selectedObjectData.animFrame,
          selectedObjectData.posture,
        ),
        this.recalibrateMovements(roomId, false),
        true)
      : false;
  }
  sendMoveUserObjectMessage(roomSession, roomObjectController, userIndex, x, y, direction) {
    if (this._roomEngine?.connection == null || roomObjectController == null) return false;
    if (roomObjectController.getType() === RoomObjectUserTypes.RENTABLE_BOT) {
      this._roomEngine.connection.send(new MoveEntityInFlatMessageComposer(userIndex, x, y, direction));
      return true;
    }
    if (roomObjectController.getType() === RoomObjectUserTypes.MONSTERPLANT && roomSession != null) {
      let userDataByIndex = roomSession.userDataManager?.getUserDataByIndex?.(userIndex) ?? null;
      if (userDataByIndex != null) {
        this._roomEngine.connection.send(new MovePetMessageComposer(userDataByIndex.webID, x, y, direction));
        return true;
      }
    }
    return false;
  }
  modifyRoomObjectData(roomId, objectId, category, operation, map) {
    if (this._roomEngine == null || this._roomEngine.getRoomObject(roomId, objectId, category) == null) return false;
    switch (operation) {
      case RoomObjectOperationEnum.OBJECT_SAVE_STUFF_DATA:
        this._roomEngine.connection?.send?.(new SetObjectDataMessageComposer(objectId, map));
        break;
      default:
        break;
    }
    return true;
  }
  modifyRoomObject(roomId, objectId, category, operation) {
    if (this._roomEngine == null) return false;
    let roomObject = this._roomEngine.getRoomObject(roomId, objectId, category);
    if (roomObject == null) return false;
    let x = 0;
    let y = 0;
    let direction = 0;
    let resetSelection = true;
    let success = false;
    let session = this._roomEngine.roomSessionManager?.getSession(roomId) ?? null;
    let userData = null;
    if (session != null && !this._roomEngine.activeRoomHasFreeFurniMovementsMode && session.playTestMode) return false;
    switch (operation) {
      case RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE:
      case RoomObjectOperationEnum.OBJECT_ROTATE_NEGATIVE:
        if (this._roomEngine.connection != null) {
          direction = this.getValidRoomObjectDirection(
            roomObject,
            operation !== RoomObjectOperationEnum.OBJECT_ROTATE_NEGATIVE,
          );
          x = Math.trunc(roomObject.getLocation()?.x ?? 0);
          y = Math.trunc(roomObject.getLocation()?.y ?? 0);
          if (
            this.validateFurnitureDirection(
              roomObject,
              new Vector3d(direction),
              this._roomEngine.getFurniStackingHeightMap(roomId),
            )
          ) {
            direction = Math.trunc(direction / 45);
            if (
              roomObject.getType() === RoomObjectUserTypes.MONSTERPLANT ||
              roomObject.getType() === RoomObjectUserTypes.RENTABLE_BOT
            ) {
              success = this.sendMoveUserObjectMessage(session, roomObject, objectId, x, y, direction);
            } else {
              this._roomEngine.connection.send(new MoveObjectMessageComposer(objectId, x, y, direction));
              success = true;
            }
          }
        }
        break;
      case RoomObjectOperationEnum.OBJECT_EJECT:
      case RoomObjectOperationEnum.OBJECT_PICKUP:
        if (this._roomEngine.connection != null) {
          this._roomEngine.connection.send(new PickupObjectMessageComposer(objectId, category));
          success = true;
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PICKUP_PET:
        if (this._roomEngine.connection != null && session != null) {
          userData = session.userDataManager?.getUserDataByIndex?.(objectId) ?? null;
          if (userData != null) {
            session.pickUpPet?.(userData.webID);
            success = true;
          }
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PICKUP_BOT:
        if (this._roomEngine.connection != null && session != null) {
          userData = session.userDataManager?.getUserDataByIndex?.(objectId) ?? null;
          if (userData != null) {
            this._roomEngine.connection.send(new RemoveBotFromFlatMessageComposer(userData.webID));
            success = true;
          }
        }
        break;
      case RoomObjectOperationEnum.OBJECT_MOVE:
        resetSelection = false;
        this.setObjectAlphaMultiplier(roomObject, 0.5);
        this.setSelectedObjectData(
          roomId,
          roomObject.getId(),
          category,
          roomObject.getLocation() ?? new Vector3d(),
          roomObject.getDirection() ?? new Vector3d(),
          operation,
        );
        this._roomEngine.setObjectMoverIconSprite(roomObject.getId(), category, true);
        this._roomEngine.setObjectMoverIconSpriteVisible(false);
        success = true;
        break;
      case RoomObjectOperationEnum.OBJECT_MOVE_TO: {
        let selectedObjectData = this.getSelectedObjectData(roomId);
        if (selectedObjectData == null) return false;
        this.updateSelectedObjectData(
          roomId,
          selectedObjectData.id,
          selectedObjectData.category,
          selectedObjectData.loc ?? new Vector3d(),
          selectedObjectData.dir ?? new Vector3d(),
          RoomObjectOperationEnum.OBJECT_MOVE_TO,
          selectedObjectData.typeId,
          selectedObjectData.instanceData,
          selectedObjectData.stuffData,
          selectedObjectData.state,
          selectedObjectData.animFrame,
          selectedObjectData.posture,
        );
        this.setObjectAlphaMultiplier(roomObject, 1);
        this._roomEngine.removeObjectMoverIconSprite();
        if (this._roomEngine.connection != null) {
          if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
            direction = Math.trunc(roomObject.getDirection()?.x ?? 0) % 360;
            x = Math.trunc(roomObject.getLocation()?.x ?? 0);
            y = Math.trunc(roomObject.getLocation()?.y ?? 0);
            direction = Math.trunc(direction / 45);
            session?.trackEventLogOncePerSession?.("Tutorial", "interaction", "furniture.move");
            this._roomEngine.connection.send(new MoveObjectMessageComposer(objectId, x, y, direction));
            success = true;
          } else if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            direction = Math.trunc(roomObject.getDirection()?.x ?? 0) % 360;
            x = Math.trunc(roomObject.getLocation()?.x ?? 0);
            y = Math.trunc(roomObject.getLocation()?.y ?? 0);
            direction = Math.trunc(direction / 45);
            success = this.sendMoveUserObjectMessage(session, roomObject, objectId, x, y, direction);
          } else if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
            direction = Math.trunc(roomObject.getDirection()?.x ?? 0) % 360;
            let oldLocationString =
              this._roomEngine.getLegacyGeometry(roomId)?.getOldLocationString(roomObject.getLocation(), direction) ??
              null;
            if (oldLocationString != null) {
              session?.trackEventLogOncePerSession?.("Tutorial", "interaction", "furniture.move");
              this._roomEngine.connection.send(
                new MoveWallItemMessageComposer(
                  objectId,
                  RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
                  oldLocationString,
                ),
              );
              success = true;
            }
          }
        }
        break;
      }
    }
    if (resetSelection) {
      this.resetSelectedObjectData(roomId);
    }
    return success;
  }
  placeObjectOnUser(roomId, objectId, category) {
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (!(
      selectedObjectData == null ||
      this._roomEngine == null ||
      this._roomEngine.getRoomObject(roomId, objectId, category) == null
    )) {
      this._roomEngine.events.dispatchEvent?.(
        new RoomEngineObjectPlacedOnUserEvent(
          RoomEngineObjectEvent.PLACED_ON_USER,
          roomId,
          objectId,
          category,
          selectedObjectData.id,
          selectedObjectData.category,
        ),
      );
    }
  }
  placeObject(roomId, isTile, isWall) {
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (selectedObjectData == null || this._roomEngine == null) return;
    let objectId = selectedObjectData.id;
    let category = selectedObjectData.category;
    let roomObject = null;
    let wallLocation = "";
    let x = 0;
    let y = 0;
    let z = 0;
    let direction = 0;
    if (this._roomEngine.connection != null) {
      roomObject = this._roomEngine.getRoomObject(roomId, objectId, category);
    }
    if (this._roomEngine.connection != null && roomObject != null) {
      direction = Math.trunc(roomObject.getDirection()?.x ?? 0);
      let location = roomObject.getLocation();
      if (
        category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
        category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
      ) {
        x = location?.x ?? 0;
        y = location?.y ?? 0;
        z = location?.z ?? 0;
      } else {
        if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          x = location?.x ?? 0;
          y = location?.y ?? 0;
          z = location?.z ?? 0;
          wallLocation = this._roomEngine.getLegacyGeometry(roomId)?.getOldLocationString(location, direction) ?? "";
        }
      }
      direction = ((Math.trunc(direction / 45) % 8) + 8) % 8;
      let room = this.roomEngine?.getRoom(roomId);
      if (
        roomObject.getType() === "free_placement_room" &&
        (room?.getObjectCountForType("free_placement_room", RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) ?? 0) > 1
      ) {
        this.roomEngine?.windowManager?.alert?.(
          "One free placement furni already in room!",
          "There can be only one free_placement_room furni in a room. See intraweb for instructions on how to use it.",
          0,
          null,
        );
        return;
      }
      let placeId = objectId;
      if (placeId < 0 && category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
        placeId *= -1;
      }
      if (this._objectPlacementSource === RoomObjectPlacementSource.INVENTORY) {
        if (
          category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
          selectedObjectData.typeId === RoomObjectTypeEnum.OBJECT_TYPE_PET
        ) {
          this._roomEngine.connection.send(new PlacePetMessageComposer(placeId, Math.trunc(x), Math.trunc(y)));
        } else {
          if (
            category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
            selectedObjectData.typeId === RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT
          ) {
            this._roomEngine.connection.send(new PlaceBotMessageComposer(placeId, Math.trunc(x), Math.trunc(y)));
          } else {
            if (roomObject.getModelController().getString(RoomObjectVariableEnum.FURNITURE_IS_STICKIE) != null) {
              this._roomEngine.connection.send(new PlacePostItMessageComposer(placeId, wallLocation));
            } else {
              this._roomEngine.connection.send(
                new PlaceObjectMessageComposer(
                  placeId,
                  category,
                  wallLocation,
                  Math.trunc(x),
                  Math.trunc(y),
                  direction,
                ),
              );
            }
          }
        }
      }
    }
    if (
      this._repeatedPlacement &&
      category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      roomObject != null
    ) {
      this._repeatedPlacementTypeId = selectedObjectData.typeId;
      this._repeatedPlacementDirection = Math.trunc(roomObject.getDirection()?.x ?? 0);
    }
    let selectedRoomObjectData = new SelectedRoomObjectData(
      selectedObjectData.id,
      selectedObjectData.category,
      "",
      new Vector3d(),
      new Vector3d(),
    );
    this._roomEngine.setPlacedObjectData(roomId, selectedRoomObjectData);
    this.resetSelectedObjectData(roomId);
    let isPlaced = roomObject != null && roomObject.getId() === selectedObjectData.id;
    this._roomEngine.events.dispatchEvent?.(
      new RoomEngineObjectPlacedEvent(
        RoomEngineObjectEvent.PLACED,
        roomId,
        objectId,
        category,
        wallLocation,
        x,
        y,
        z,
        direction,
        isPlaced,
        isTile,
        isWall,
        selectedObjectData.instanceData,
        this._objectPlacementSource,
      ),
    );
  }
  changeObjectState(roomId, objectId, objectType, param, isRandom) {
    let roomObjectCategory =
      this._roomEngine?.getRoomObjectCategory(objectType) ?? RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    this.changeRoomObjectState(roomId, objectId, roomObjectCategory, param, isRandom);
  }
  changeRoomObjectState(roomId, objectId, category, param, isRandom) {
    if (this._roomEngine?.connection == null) return true;
    let session = this._roomEngine.roomSessionManager?.getSession(roomId) ?? null;
    if (
      session != null &&
      !this._roomEngine.activeRoomHasFreeFurniMovementsMode &&
      session.playTestMode &&
      (this._roomEngine
        .getRoomObject(roomId, objectId, category)
        ?.getModel()
        ?.getNumber(RoomObjectVariableEnum.FURNITURE_USAGE_POLICY) ?? 0) < 2
    )
      return false;
    let selectedObjectData = this.getSelectedObjectData(roomId);
    if (selectedObjectData == null || selectedObjectData.operation !== RoomObjectOperationEnum.OBJECT_PLACE) {
      if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
        if (isRandom) {
          this._roomEngine.connection.send(new SetRandomStateMessageComposer(objectId, param));
        } else {
          this._roomEngine.connection.send(new UseFurnitureMessageComposer(objectId, param));
        }
      } else {
        if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          this._roomEngine.connection.send(new UseWallItemMessageComposer(objectId, param));
        }
      }
    }
    session?.trackEventLogOncePerSession?.("Achievements", "interaction", "furniture.use");
    return true;
  }
  useObject(roomId, objectId, objectType, actionType) {
    if (this._roomEngine?.connection != null)
      switch (actionType) {
        case RoomObjectFurnitureActionEvent.DICE_ACTIVATE:
          this._roomEngine.connection.send(new ThrowDiceMessageComposer(objectId));
          break;
        case RoomObjectFurnitureActionEvent.DICE_OFF:
          this._roomEngine.connection.send(new DiceOffMessageComposer(objectId));
          break;
        case RoomObjectFurnitureActionEvent.USE_HABBOWHEEL:
          this._roomEngine.connection.send(new SpinWheelOfFortuneMessageComposer(objectId));
          break;
        case RoomObjectFurnitureActionEvent.STICKIE:
          this._roomEngine.connection.send(new GetItemDataMessageComposer(objectId));
          break;
        case RoomObjectFurnitureActionEvent.ENTER_ONEWAYDOOR:
          this._roomEngine.connection.send(new EnterOneWayDoorMessageComposer(objectId));
          break;
        case RoomObjectFurnitureActionEvent.NFT_REWARD_BOX:
          this._roomEngine.windowManager?.confirm?.(
            "${collectibles.reward_box.confirm_title}",
            "${collectibles.reward_box.confirm_description}",
            0,
            (...args) => {
              let window = args[0];
              let windowEvent = args[1];
              window?.dispose?.();
              if (windowEvent?.type === WindowEvent.WINDOW_EVENT_OK) {
                this._roomEngine?.connection?.send?.(new RedeemNftLootBoxMessageComposer(objectId));
              }
            },
          );
          break;
      }
  }
  modifyWallItemData(roomId, itemId, colorHex, data) {
    return this._roomEngine?.connection == null
      ? false
      : (this._roomEngine.connection.send(new SetItemDataMessageComposer(itemId, colorHex, data)), true);
  }
  deleteWallItem(roomId, itemId) {
    return this._roomEngine?.connection == null
      ? false
      : (this._roomEngine.connection.send(new RemoveItemMessageComposer(itemId)), true);
  }
  handleClickOnTile(roomId, roomObjectTileMouseEvent) {
    if (this._roomEngine == null || this._roomEngine.isDecorateMode || this._roomEngine.roomSessionManager == null)
      return;
    let session = this._roomEngine.roomSessionManager.getSession(roomId);
    if (!session?.isSpectatorMode) {
      if (this._roomEngine.isGameMode) {
        if (this._roomEngine.playerUnderCursor >= 0) {
          this._roomEngine.gameEngine?.handleClickOnHuman?.(
            this._roomEngine.playerUnderCursor,
            roomObjectTileMouseEvent.altKey,
            roomObjectTileMouseEvent.shiftKey,
          );
        } else {
          this._roomEngine.gameEngine?.handleClickOnTile?.(roomObjectTileMouseEvent);
        }
      } else {
        session?.trackEventLogOncePerSession?.("Tutorial", "interaction", "avatar.move");
        if (!this.roomEngine?.isMoveBlocked()) {
          this.walkTo(roomObjectTileMouseEvent.tileXAsInt, roomObjectTileMouseEvent.tileYAsInt);
        }
      }
    }
  }
  walkTo(x, y) {
    this._roomEngine?.connection?.send?.(new MoveAvatarMessageComposer(x, y));
  }
  handleClickOnAvatar(userId, roomObjectMouseEvent) {
    if (!(this._roomEngine == null || this.roomEngine?.isDecorateMode)) {
      if (this._roomEngine.isGameMode) {
        this._roomEngine.gameEngine?.handleClickOnHuman?.(
          userId,
          roomObjectMouseEvent.altKey,
          roomObjectMouseEvent.shiftKey,
        );
      }
    }
  }
  handleMouseEnterAvatar(userId, roomObjectMouseEvent, roomId) {
    if (!(this._roomEngine == null || this.roomEngine?.isDecorateMode) && this._roomEngine.isGameMode) {
      let tileCursor = this._roomEngine.getTileCursor(roomId);
      if (tileCursor?.getEventHandler() != null) {
        let roomObject = this._roomEngine.getRoomObject(roomId, userId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
        if (roomObject != null) {
          let location = roomObject.getLocation();
          let roomObjectUpdateMessage = new RoomObjectUpdateMessage(
            new Vector3d(Math.trunc(location?.x ?? 0), Math.trunc(location?.y ?? 0), Math.trunc(location?.z ?? 0)),
            null,
          );
          let eventHandler = tileCursor.getEventHandler();
          eventHandler?.processUpdateMessage(roomObjectUpdateMessage);
        }
      }
      this._roomEngine.gameEngine?.handleMouseOverOnHuman?.(
        userId,
        roomObjectMouseEvent.altKey,
        roomObjectMouseEvent.shiftKey,
      );
    }
  }
  isWhereYouClickWhereYouGo() {
    return !!this.roomEngine?.isWhereYouClickWhereYouGo();
  }
};
