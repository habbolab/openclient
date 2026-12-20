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
    t,
    r,
    a,
    s,
    o = null,
    stuffData = null,
    c = -1,
    f = -1,
    l = null,
    repeatedPlacement = false,
  ) {
    this._objectPlacementSource = objectPlacementSource;
    this._repeatedPlacement = repeatedPlacement;
    let vector3d = new Vector3d(-100, -100);
    let u = new Vector3d(0);
    if (
      repeatedPlacement &&
      a === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      s === this._repeatedPlacementTypeId &&
      this._repeatedPlacementDirection >= 0
    ) {
      u = new Vector3d(this._repeatedPlacementDirection);
    } else {
      this.clearRepeatedPlacementData();
    }
    this.setSelectedObjectData(t, r, a, vector3d, u, RoomObjectOperationEnum.OBJECT_PLACE, s, o, stuffData, c, f, l);
    this._roomEngine?.setObjectMoverIconSprite(s, a, false, o, stuffData, c, f, l);
    this._roomEngine?.setObjectMoverIconSpriteVisible(false);
    if (repeatedPlacement) {
      this.recalibrateMovements(t, false);
    }
    return true;
  }
  cancelRoomObjectInsert(e) {
    this._repeatedPlacement = false;
    this.clearRepeatedPlacementData();
    this.resetSelectedObjectData(e);
    return true;
  }
  getSelectedObjectData(e) {
    return this._roomEngine?.getSelectedObjectData(e);
  }
  clearRepeatedPlacementData() {
    this._repeatedPlacementTypeId = -1;
    this._repeatedPlacementDirection = -1;
  }
  setSelectedObjectData(e, t, r, a, s, o, d = 0, c = null, stuffData = null, l = -1, b = -1, _ = null) {
    this.resetSelectedObjectData(e);
    this.startOrStopMoveOrPlacing(o);
    if (this._roomEngine == null) return;
    let selectedRoomObjectData = new SelectedRoomObjectData(t, r, o, a, s, d, c, stuffData, l, b, _);
    this._roomEngine.setSelectedObjectData(e, selectedRoomObjectData);
  }
  updateSelectedObjectData(e, t, r, a, s, o, d = 0, c = null, stuffData = null, l = -1, b = -1, _ = null) {
    if (this._roomEngine == null) return;
    this.startOrStopMoveOrPlacing(o);
    let selectedRoomObjectData = new SelectedRoomObjectData(t, r, o, a, s, d, c, stuffData, l, b, _);
    this._roomEngine.setSelectedObjectData(e, selectedRoomObjectData);
  }
  startOrStopMoveOrPlacing(e) {
    if (e === RoomObjectOperationEnum.OBJECT_MOVE || e === RoomObjectOperationEnum.OBJECT_PLACE) {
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
  resetSelectedObjectData(e) {
    if (this._roomEngine == null) return;
    this._roomEngine.removeObjectMoverIconSprite();
    let selectedObjectData = this.getSelectedObjectData(e);
    if (selectedObjectData != null) {
      if (
        selectedObjectData.operation === RoomObjectOperationEnum.OBJECT_MOVE ||
        selectedObjectData.operation === RoomObjectOperationEnum.OBJECT_MOVE_TO
      ) {
        let roomObject = this._roomEngine.getRoomObject(e, selectedObjectData.id, selectedObjectData.category);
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
          this._roomEngine.updateObjectRoomWindow(e, selectedObjectData.id, true);
        }
        this.updateSelectedObjectData(
          e,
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
            this._roomEngine.disposeObjectFurniture(e, selectedObjectData.id);
            break;
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
            this._roomEngine.disposeObjectWallItem(e, selectedObjectData.id);
            break;
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
            this._roomEngine.disposeObjectUser(e, selectedObjectData.id);
            break;
        }
      this.stopMoveOrPlacing();
      this._roomEngine.setSelectedObjectData(e, null);
    }
  }
  setSelectedObject(e, selectedObjectId, selectedObjectCategory, a = false) {
    if (this._roomEngine == null) return;
    let events = this._roomEngine.events;
    if (events != null)
      switch (selectedObjectCategory) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          if (selectedObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            this.deselectObject(e);
            this.setSelectedAvatar(e, selectedObjectId, true);
          } else if ((this.setSelectedAvatar(e, 0, false), selectedObjectId !== this._selectedObjectId)) {
            this.deselectObject(e);
            let roomObject = this._roomEngine.getRoomObject(e, selectedObjectId, selectedObjectCategory);
            if (roomObject?.getEventHandler() != null) {
              roomObject.getEventHandler()?.processUpdateMessage(new RoomObjectSelectedMessage(true));
              this._selectedObjectId = selectedObjectId;
              this._selectedObjectCategory = selectedObjectCategory;
            }
          }
          events.dispatchEvent?.(
            new RoomEngineObjectEvent(
              RoomEngineObjectEvent.SELECTED,
              e,
              selectedObjectId,
              selectedObjectCategory,
              false,
              false,
              a,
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
  deselectObject(e) {
    if (this._selectedObjectId === -1 || this._roomEngine == null) return;
    let roomObject = this._roomEngine.getRoomObject(e, this._selectedObjectId, this._selectedObjectCategory);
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
    let s = this._roomEngine.getRoomObjectCategory(type);
    let o =
      roomSpriteMouseEvent.type === FlashMouseEvent.CLICK || roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK;
    let d =
      type === RoomObjectUserTypes.USER &&
      o &&
      !roomSpriteMouseEvent.ctrlKey &&
      !roomSpriteMouseEvent.altKey &&
      !roomSpriteMouseEvent.shiftKey &&
      avatarContextMenuSettings.collapsed &&
      !this._roomEngine.getActiveRoomIsPlayingGame() &&
      (this._roomEngine.getSelectedObjectData(this._roomEngine.activeRoomId)?.operation ??
        RoomObjectOperationEnum.OBJECT_UNDEFINED) === RoomObjectOperationEnum.OBJECT_UNDEFINED;
    if (
      (s === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER && (this._roomEngine.clickThroughUsers || d)) ||
      ((s === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM ||
        s === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) &&
        this._roomEngine.clickThroughFurni)
    )
      return;
    if (s !== RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
      if (this._roomEngine.getActiveRoomIsPlayingGame()) {
        if (s !== RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          s = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
        }
      } else {
        s = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
      }
    }
    if (this.getMouseEventId(s, roomSpriteMouseEvent.type) === roomSpriteMouseEvent.eventId) {
      if (
        roomSpriteMouseEvent.type === FlashMouseEvent.CLICK ||
        roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK ||
        roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_DOWN ||
        roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_UP ||
        roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_MOVE
      )
        return;
    } else if (roomSpriteMouseEvent.eventId != null) {
      this.setMouseEventId(s, roomSpriteMouseEvent.type, roomSpriteMouseEvent.eventId);
    }
    roomObject.getMouseHandler()?.mouseEvent(roomSpriteMouseEvent, roomGeometry);
  }
  setMouseEventId(e, t, r) {
    this._mouseEventIds.setProperty(`${e}_${t}`, r);
  }
  getMouseEventId(e, t) {
    return this._mouseEventIds.getValue(`${e}_${t}`) ?? null;
  }
  handleRoomObjectEvent(roomObjectEvent, t) {
    if (roomObjectEvent != null) {
      if (roomObjectEvent instanceof RoomObjectMouseEvent) {
        this.handleRoomObjectMouseEvent(roomObjectEvent, t);
        return;
      }
      switch (roomObjectEvent.type) {
        case RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE:
          this.handleObjectStateChange(roomObjectEvent, t);
          break;
        case RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_RANDOM:
          this.handleObjectRandomStateChange(roomObjectEvent, t);
          break;
        case RoomObjectDimmerStateUpdateEvent.DIMMER_STATE:
          this.handleObjectDimmerStateEvent(roomObjectEvent, t);
          break;
        case RoomObjectMoveEvent.POSITION_CHANGED:
          this.handleSelectedObjectMove(roomObjectEvent, t);
          break;
        case RoomObjectMoveEvent.OBJECT_REMOVED:
          this.handleSelectedObjectRemove(roomObjectEvent, t);
          break;
        case RoomObjectMoveEvent.SLIDE_ANIMATION:
          this.handleObjectSlide(roomObjectEvent, t);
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
          this.handleObjectWidgetRequestEvent(roomObjectEvent, t);
          break;
        case RoomObjectFurnitureActionEvent.DICE_ACTIVATE:
        case RoomObjectFurnitureActionEvent.DICE_OFF:
        case RoomObjectFurnitureActionEvent.USE_HABBOWHEEL:
        case RoomObjectFurnitureActionEvent.STICKIE:
        case RoomObjectFurnitureActionEvent.ENTER_ONEWAYDOOR:
        case RoomObjectFurnitureActionEvent.NFT_REWARD_BOX:
          this.handleObjectActionEvent(roomObjectEvent, t);
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_INIT:
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_START:
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_STOP:
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_DISPOSE:
          this.handleObjectSoundMachineEvent(roomObjectEvent, t);
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_INIT:
        case RoomObjectFurnitureActionEvent.JUKEBOX_START:
        case RoomObjectFurnitureActionEvent.JUKEBOX_MACHINE_STOP:
        case RoomObjectFurnitureActionEvent.JUKEBOX_DISPOSE:
          this.handleObjectJukeboxEvent(roomObjectEvent, t);
          break;
        case RoomObjectFloorHoleEvent.ADD_HOLE:
        case RoomObjectFloorHoleEvent.REMOVE_HOLE:
          this.handleObjectFloorHoleEvent(roomObjectEvent, t);
          break;
        case RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK:
        case RoomObjectRoomAdEvent.ROOM_AD_FURNI_DOUBLE_CLICK:
        case RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_SHOW:
        case RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_HIDE:
        case RoomObjectRoomAdEvent.ROOM_AD_LOAD_IMAGE:
          this.handleObjectRoomAdEvent(roomObjectEvent, t);
          break;
        case RoomObjectBadgeAssetEvent.LOAD_BADGE:
          this.handleObjectGroupBadgeEvent(roomObjectEvent, t);
          break;
        case RoomObjectFurniIconAssetEvent.LOAD_FURNI_ICON:
          this.handleObjectFurniIconAssetEvent(roomObjectEvent, t);
          break;
        case RoomObjectFurnitureActionEvent.CURSOR_REQUEST_ARROW:
        case RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON:
          this.handleRoomActionMouseRequestEvent(roomObjectEvent, t);
          break;
        case RoomObjectPlaySoundIdEvent.PLAY_SOUND:
        case RoomObjectPlaySoundIdEvent.PLAY_SOUND_AT_PITCH:
          this.handleRoomObjectPlaySoundEvent(roomObjectEvent, t);
          break;
        case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED:
        case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED:
        case RoomObjectSamplePlaybackEvent.PLAY_SAMPLE:
          this.handleRoomObjectSamplePlaybackEvent(roomObjectEvent, t);
          break;
        case RoomObjectHSLColorEnableEvent.ROOM_BACKGROUND_COLOR:
          this.handleRoomObjectHSLColorEnableEvent(roomObjectEvent, t);
          break;
        case RoomObjectDataRequestEvent.CURRENT_USER_ID:
        case RoomObjectDataRequestEvent.URL_PREFIX:
          this.handleRoomObjectDataRequestEvent(roomObjectEvent, t);
          break;
        default:
          break;
      }
    }
  }
  handleRoomObjectMouseEvent(roomObjectMouseEvent, t) {
    switch (
      (roomObjectMouseEvent instanceof RoomObjectTileMouseEvent &&
        this.roomEngine?.areaSelectionManager?.handleTileMouseEvent(roomObjectMouseEvent),
      roomObjectMouseEvent.type)
    ) {
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK:
        this.handleRoomObjectMouseClick(roomObjectMouseEvent, t);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE:
        this.handleRoomObjectMouseMove(roomObjectMouseEvent, t);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN:
        this.handleRoomObjectMouseDown(roomObjectMouseEvent, t);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER:
        this.handleRoomObjectMouseEnter(roomObjectMouseEvent, t);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE:
        this.handleRoomObjectMouseLeave(roomObjectMouseEvent, t);
        break;
    }
  }
  clickRoomObject(roomObjectMouseEvent, t) {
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
  handleRoomObjectMouseClick(roomObjectMouseEvent, t) {
    if (roomObjectMouseEvent == null || this._roomEngine == null) return;
    this.clickRoomObject(roomObjectMouseEvent, t);
    let r = false;
    let a = RoomObjectOperationEnum.OBJECT_UNDEFINED;
    let selectedObjectData = this.getSelectedObjectData(t);
    if (selectedObjectData != null) {
      a = selectedObjectData.operation;
    }
    if (this.isWhereYouClickWhereYouGo() && (a == null || a === RoomObjectOperationEnum.OBJECT_UNDEFINED)) {
      r = this.handleMoveTargetFurni(t, roomObjectMouseEvent);
    }
    let objectId = roomObjectMouseEvent.objectId;
    let objectType = roomObjectMouseEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    let eventId = roomObjectMouseEvent.eventId;
    let l = roomObjectMouseEvent instanceof RoomObjectTileMouseEvent ? roomObjectMouseEvent : null;
    let b = roomObjectMouseEvent instanceof RoomObjectWallMouseEvent ? roomObjectMouseEvent : null;
    let _ = false;
    let events = this._roomEngine.events;
    switch (a) {
      case RoomObjectOperationEnum.OBJECT_MOVE:
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          if (selectedObjectData != null) {
            this.modifyRoomObject(
              t,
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
                t,
                selectedObjectData.id,
                selectedObjectData.category,
                RoomObjectOperationEnum.OBJECT_MOVE_TO,
              );
            }
            if (eventId != null) {
              this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM, FlashMouseEvent.CLICK, eventId);
            }
            this.placeObjectOnUser(t, objectId, roomObjectCategory);
          }
        }
        _ = true;
        if (objectId !== -1) {
          this.setSelectedObject(
            t,
            objectId,
            roomObjectCategory,
            roomObjectMouseEvent.altKey || roomObjectMouseEvent.ctrlKey || roomObjectMouseEvent.shiftKey,
          );
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PLACE:
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM)
          this.placeObject(t, l != null, b != null);
        else if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
          switch (objectType) {
            case RoomObjectUserTypes.MONSTERPLANT:
            case RoomObjectUserTypes.RENTABLE_BOT:
              this.placeObject(t, l != null, b != null);
              break;
            default:
              if (eventId != null) {
                this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM, FlashMouseEvent.CLICK, eventId);
              }
              this.placeObjectOnUser(t, objectId, roomObjectCategory);
              break;
          }
        break;
      case RoomObjectOperationEnum.OBJECT_UNDEFINED: {
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          if (l != null && !r) {
            this.handleClickOnTile(t, l);
          }
        } else {
          let p =
            !roomObjectMouseEvent.ctrlKey &&
            !roomObjectMouseEvent.altKey &&
            roomObjectMouseEvent.shiftKey &&
            roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
            (objectType === RoomObjectUserTypes.RENTABLE_BOT || objectType === RoomObjectUserTypes.MONSTERPLANT);
          let m = false;
          if (p) {
            m = this.modifyRoomObject(t, objectId, roomObjectCategory, RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE);
          }
          if (
            !m &&
            (!this.roomEngine?.isAreaSelectionMode() ||
              roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
          ) {
            this.setSelectedObject(
              t,
              objectId,
              roomObjectCategory,
              roomObjectMouseEvent.altKey || roomObjectMouseEvent.ctrlKey || roomObjectMouseEvent.shiftKey,
            );
          } else {
            if (!m) {
              this.deselectObject(t);
              events?.dispatchEvent?.(
                new RoomEngineObjectEvent(
                  RoomEngineObjectEvent.DESELECTED,
                  t,
                  -1,
                  RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED,
                ),
              );
            }
          }
          let v = false;
          if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            if (
              roomObjectMouseEvent.ctrlKey &&
              !roomObjectMouseEvent.altKey &&
              !roomObjectMouseEvent.shiftKey &&
              objectType === RoomObjectUserTypes.RENTABLE_BOT
            ) {
              this.modifyRoomObject(t, objectId, roomObjectCategory, RoomObjectOperationEnum.OBJECT_PICKUP_BOT);
            } else {
              if (p) {
                if (!m) {
                  this.modifyRoomObject(
                    t,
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
                  this.modifyRoomObject(t, objectId, roomObjectCategory, RoomObjectOperationEnum.OBJECT_PICKUP_PET);
                } else {
                  this.handleClickOnAvatar(objectId, roomObjectMouseEvent);
                }
              }
            }
            if (this._roomEngine.getActiveRoomIsPlayingGame()) {
              v = true;
            } else {
              r = true;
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
                    new RoomEngineObjectEvent(RoomEngineObjectEvent.REQUEST_ROTATE, t, objectId, roomObjectCategory),
                  );
                }
              } else {
                if (roomObjectMouseEvent.ctrlKey && !roomObjectMouseEvent.altKey && !roomObjectMouseEvent.shiftKey) {
                  events?.dispatchEvent?.(
                    new RoomEngineObjectEvent(RoomEngineObjectEvent.REQUEST_PICKUP, t, objectId, roomObjectCategory),
                  );
                }
              }
              if (this._roomEngine.getActiveRoomIsPlayingGame()) {
                v = true;
              } else {
                r = true;
              }
            }
          }
          if (eventId != null) {
            if (r) {
              this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM, FlashMouseEvent.CLICK, eventId);
            }
            if (v) {
              this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED, FlashMouseEvent.CLICK, eventId);
            }
          }
        }
        break;
      }
    }
    if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
      let mouseEventId = this.getMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED, FlashMouseEvent.CLICK);
      let mouseEventId2 = this.getMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_USER, FlashMouseEvent.CLICK);
      if (mouseEventId !== eventId && mouseEventId2 !== eventId && !_) {
        this.deselectObject(t);
        events?.dispatchEvent?.(
          new RoomEngineObjectEvent(
            RoomEngineObjectEvent.DESELECTED,
            t,
            -1,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED,
          ),
        );
        this.setSelectedAvatar(t, 0, false);
      }
    }
  }
  recalibrateMovements(e, t = true) {
    if (t) {
      let selectedObjectData = this.getSelectedObjectData(e);
      if (selectedObjectData == null) return;
      let operation = selectedObjectData.operation;
      if (operation !== RoomObjectOperationEnum.OBJECT_MOVE && operation !== RoomObjectOperationEnum.OBJECT_PLACE)
        return;
    }
    this.handleRoomObjectMouseMove(this._moveMouseEventCache, e);
  }
  handleRoomObjectMouseMove(moveMouseEventCache, t) {
    if (moveMouseEventCache == null || this._roomEngine == null) return;
    this._moveMouseEventCache = moveMouseEventCache;
    let r = RoomObjectOperationEnum.OBJECT_UNDEFINED;
    let selectedObjectData = this.getSelectedObjectData(t);
    if (selectedObjectData != null) {
      r = selectedObjectData.operation;
    }
    let objectType = moveMouseEventCache.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    let tileCursor = this._roomEngine.getTileCursor(t);
    if (tileCursor?.getEventHandler() != null) {
      let c = null;
      if (moveMouseEventCache instanceof RoomObjectTileMouseEvent) {
        c = this.handleMouseOverTile(moveMouseEventCache, t);
      } else {
        if (moveMouseEventCache.object != null && moveMouseEventCache.object.getId() !== -1) {
          if (this.isWhereYouClickWhereYouGo()) {
            c = this.handleMouseOverObject(roomObjectCategory, t, moveMouseEventCache);
          }
        } else {
          c = new RoomObjectTileCursorUpdateMessage(null, 0, false, moveMouseEventCache.eventId);
        }
      }
      let eventHandler = tileCursor.getEventHandler();
      eventHandler?.processUpdateMessage(c);
    }
    switch (r) {
      case RoomObjectOperationEnum.OBJECT_MOVE:
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          this.handleObjectMove(moveMouseEventCache, t);
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PLACE:
        if (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          this.handleObjectPlace(moveMouseEventCache, t);
        }
        break;
    }
  }
  handleMouseOverTile(roomObjectTileMouseEvent, t) {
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
    if (this._roomEngine?.getTileCursor(t)?.getEventHandler() == null || this._roomEngine == null) return null;
    let tileXAsInt = roomObjectTileMouseEvent.tileXAsInt;
    let tileYAsInt = roomObjectTileMouseEvent.tileYAsInt;
    let tileZAsInt = roomObjectTileMouseEvent.tileZAsInt;
    let tileObjectMap = this._roomEngine.getTileObjectMap(t);
    if (tileObjectMap == null) return null;
    let objectIntTile = tileObjectMap.getObjectIntTile(tileXAsInt, tileYAsInt);
    let furniStackingHeightMap = this._roomEngine.getFurniStackingHeightMap(t);
    if (furniStackingHeightMap == null) return null;
    if (
      objectIntTile?.getModel() != null &&
      (objectIntTile.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_IS_VARIABLE_HEIGHT) ?? 0) > 0
    ) {
      let tileHeight = furniStackingHeightMap.getTileHeight(tileXAsInt, tileYAsInt);
      let tileHeight2 = this._roomEngine.getLegacyGeometry(t)?.getTileHeight(tileXAsInt, tileYAsInt) ?? 0;
      return new RoomObjectTileCursorUpdateMessage(
        new Vector3d(tileXAsInt, tileYAsInt, tileZAsInt),
        tileHeight - tileHeight2,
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
  handleMouseOverObject(e, t, roomObjectMouseEvent) {
    if (this._roomEngine == null || e !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) return null;
    let roomObject = this._roomEngine.getRoomObject(
      t,
      roomObjectMouseEvent.objectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject == null) return null;
    let activeSurfaceLocation = this.getActiveSurfaceLocation(roomObject, roomObjectMouseEvent);
    return activeSurfaceLocation == null || this._roomEngine.getFurniStackingHeightMap(t) == null
      ? null
      : new RoomObjectTileCursorUpdateMessage(
          new Vector3d(activeSurfaceLocation.x, activeSurfaceLocation.y, roomObject.getLocation()?.z ?? 0),
          activeSurfaceLocation.z,
          true,
          roomObjectMouseEvent.eventId,
        );
  }
  handleRoomObjectMouseEnter(roomObjectMouseEvent, t) {
    if (this._roomEngine == null) return;
    let objectType = roomObjectMouseEvent.objectType ?? "";
    let objectId = roomObjectMouseEvent.objectId;
    if (this._roomEngine.getRoomObjectCategory(objectType) === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      this.handleMouseEnterAvatar(objectId, roomObjectMouseEvent, t);
    }
    this._roomEngine.events.dispatchEvent?.(
      new RoomEngineObjectEvent(
        RoomEngineObjectEvent.MOUSE_ENTER,
        t,
        roomObjectMouseEvent.objectId,
        this._roomEngine.getRoomObjectCategory(roomObjectMouseEvent.objectType ?? ""),
      ),
    );
  }
  handleRoomObjectMouseLeave(roomObjectMouseEvent, t) {
    if (this._roomEngine == null) return;
    let objectType = roomObjectMouseEvent.objectType ?? "";
    if (this._roomEngine.getRoomObjectCategory(objectType) === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      let tileCursor = this._roomEngine.getTileCursor(t);
      if (tileCursor?.getEventHandler() != null) {
        let roomObjectDataUpdateMessage = new RoomObjectDataUpdateMessage(0, new LegacyStuffData());
        let eventHandler = tileCursor.getEventHandler();
        eventHandler?.processUpdateMessage(roomObjectDataUpdateMessage);
      }
    }
    this._roomEngine.events.dispatchEvent?.(
      new RoomEngineObjectEvent(
        RoomEngineObjectEvent.MOUSE_LEAVE,
        t,
        roomObjectMouseEvent.objectId,
        this._roomEngine.getRoomObjectCategory(roomObjectMouseEvent.objectType ?? ""),
      ),
    );
  }
  handleRoomObjectMouseDown(roomObjectMouseEvent, t) {
    if (roomObjectMouseEvent == null || roomObjectMouseEvent instanceof RoomObjectTileMouseEvent) return;
    let r = RoomObjectOperationEnum.OBJECT_UNDEFINED;
    let selectedObjectData = this.getSelectedObjectData(t);
    if (selectedObjectData != null) {
      r = selectedObjectData.operation;
    }
    let objectId = roomObjectMouseEvent.objectId;
    let objectType = roomObjectMouseEvent.objectType ?? "";
    let roomObjectCategory =
      this._roomEngine?.getRoomObjectCategory(objectType) ?? RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    if (
      r === RoomObjectOperationEnum.OBJECT_UNDEFINED &&
      (roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
        roomObjectCategory === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM ||
        objectType === RoomObjectUserTypes.MONSTERPLANT ||
        objectType === RoomObjectUserTypes.RENTABLE_BOT) &&
      ((roomObjectMouseEvent.altKey && !roomObjectMouseEvent.ctrlKey && !roomObjectMouseEvent.shiftKey) ||
        this.decorateModeMove(roomObjectMouseEvent)) &&
      !this._roomEngine?.isGameMode
    ) {
      this._roomEngine?.events.dispatchEvent?.(
        new RoomEngineObjectEvent(RoomEngineObjectEvent.REQUEST_MOVE, t, objectId, roomObjectCategory),
      );
    }
  }
  decorateModeMove(roomObjectMouseEvent) {
    return !!this._roomEngine?.isDecorateMode && !(roomObjectMouseEvent.ctrlKey || roomObjectMouseEvent.shiftKey);
  }
  handleObjectMove(roomObjectMouseEvent, t) {
    if (roomObjectMouseEvent == null || this._roomEngine == null || this._roomEngine.events == null) return;
    let selectedObjectData = this.getSelectedObjectData(t);
    if (selectedObjectData == null) return;
    let roomObject = this._roomEngine.getRoomObject(t, selectedObjectData.id, selectedObjectData.category);
    if (roomObject == null) return;
    let s = true;
    if (
      selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
      selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
    ) {
      let furniStackingHeightMap = this._roomEngine.getFurniStackingHeightMap(t);
      let d = roomObjectMouseEvent instanceof RoomObjectTileMouseEvent ? roomObjectMouseEvent : null;
      if (!(
        d != null &&
        this.handleFurnitureMove(roomObject, selectedObjectData, d.tileX + 0.5, d.tileY + 0.5, furniStackingHeightMap)
      )) {
        this.handleFurnitureMove(
          roomObject,
          selectedObjectData,
          selectedObjectData.loc?.x ?? 0,
          selectedObjectData.loc?.y ?? 0,
          furniStackingHeightMap,
        );
        s = false;
      }
    } else if (selectedObjectData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      s = false;
      let o = roomObjectMouseEvent instanceof RoomObjectWallMouseEvent ? roomObjectMouseEvent : null;
      if (
        o != null &&
        this.handleWallItemMove(
          roomObject,
          selectedObjectData,
          o.wallLocation,
          o.wallWidth,
          o.wallHeight,
          o.x,
          o.y,
          o.direction,
        )
      ) {
        s = true;
      }
      if (!s) {
        if (selectedObjectData.loc != null) {
          roomObject.setLocation(selectedObjectData.loc);
        }
        if (selectedObjectData.dir != null) {
          roomObject.setDirection(selectedObjectData.dir);
        }
      }
      this._roomEngine.updateObjectRoomWindow(t, selectedObjectData.id, s);
    }
    if (s) {
      this.setObjectAlphaMultiplier(roomObject, 0.5);
      this._roomEngine.setObjectMoverIconSpriteVisible(false);
    } else {
      this.setObjectAlphaMultiplier(roomObject, 0);
      this._roomEngine.setObjectMoverIconSpriteVisible(true);
    }
  }
  handleObjectPlace(roomObjectMouseEvent, t) {
    if (roomObjectMouseEvent == null || this._roomEngine == null || this._roomEngine.events == null) return;
    let r = this.getSelectedObjectData(t);
    if (r == null) return;
    let a = this._roomEngine.getRoomObject(t, r.id, r.category);
    let s = roomObjectMouseEvent instanceof RoomObjectTileMouseEvent ? roomObjectMouseEvent : null;
    let o = roomObjectMouseEvent instanceof RoomObjectWallMouseEvent ? roomObjectMouseEvent : null;
    if (a == null) {
      if (r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE && s != null)
        this._roomEngine.addObjectFurniture(
          t,
          r.id,
          r.typeId,
          r.loc ?? new Vector3d(),
          r.dir ?? new Vector3d(),
          r.state,
          r.stuffData ?? new LegacyStuffData(),
          Number(r.instanceData),
          -1,
          0,
          0,
          "",
          false,
        );
      else if (r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM && o != null)
        this._roomEngine.addObjectWallItem(
          t,
          r.id,
          r.typeId,
          r.loc ?? new Vector3d(),
          r.dir ?? new Vector3d(),
          0,
          r.instanceData ?? "",
          0,
        );
      else if (r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER && s != null) {
        this._roomEngine.addObjectUser(t, r.id, new Vector3d(), new Vector3d(180), 180, r.typeId, r.instanceData);
        let model = this._roomEngine.getRoomObject(t, r.id, r.category)?.getModel();
        if (model != null && r.posture != null) {
          model.setString(RoomObjectVariableEnum.AVATAR_POSTURE, r.posture);
        }
      }
      a = this._roomEngine.getRoomObject(t, r.id, r.category);
      if (a != null && r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
        let numberArray = a.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS);
        if (numberArray != null && numberArray.length > 0) {
          let l = numberArray[0];
          let b = Math.trunc(r.dir?.x ?? 0);
          if (numberArray.indexOf(b) >= 0) {
            l = b;
          }
          let vector3d = new Vector3d(l);
          a.setDirection(vector3d);
          this.updateSelectedObjectData(
            t,
            r.id,
            r.category,
            r.loc ?? new Vector3d(),
            vector3d,
            r.operation,
            r.typeId,
            r.instanceData,
            r.stuffData,
            r.state,
            r.animFrame,
            r.posture,
          );
          r = this.getSelectedObjectData(t);
          if (r == null) return;
        }
      }
      this.setObjectAlphaMultiplier(a, 0.5);
      this._roomEngine.setObjectMoverIconSpriteVisible(true);
    }
    if (a == null) return;
    let d = true;
    let furniStackingHeightMap = this._roomEngine.getFurniStackingHeightMap(t);
    if (r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      if (!(s != null && this.handleFurnitureMove(a, r, s.tileX + 0.5, s.tileY + 0.5, furniStackingHeightMap))) {
        this._roomEngine.disposeObjectFurniture(t, r.id);
        d = false;
      }
    } else {
      if (r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
        d = false;
        if (
          o != null &&
          this.handleWallItemMove(a, r, o.wallLocation, o.wallWidth, o.wallHeight, o.x, o.y, o.direction)
        ) {
          d = true;
        }
        if (!d) {
          this._roomEngine.disposeObjectWallItem(t, r.id);
        }
        this._roomEngine.updateObjectRoomWindow(t, r.id, d);
      } else {
        if (r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          if (!(
            s != null && this.handleUserPlace(a, s.tileX + 0.5, s.tileY + 0.5, this._roomEngine.getLegacyGeometry(t))
          )) {
            this._roomEngine.disposeObjectUser(t, r.id);
            d = false;
          }
        }
      }
    }
    this._roomEngine.setObjectMoverIconSpriteVisible(!d);
  }
  handleMoveTargetFurni(e, roomObjectEvent) {
    if (this._roomEngine == null) return false;
    let roomObject = this._roomEngine.getRoomObject(
      e,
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
    let s = Math.trunc(roomObject.getLocation()?.x ?? 0);
    let o = Math.trunc(roomObject.getLocation()?.y ?? 0);
    let d = Math.trunc(model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X));
    let c = Math.trunc(model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y));
    let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z);
    let l = Math.trunc(roomObject.getDirection()?.x ?? 0);
    if (l === 90 || l === 270) {
      let S = d;
      d = c;
      c = S;
    }
    if (d < 1) {
      d = 1;
    }
    if (c < 1) {
      c = 1;
    }
    let activeRoomActiveCanvas = this._roomEngine.getActiveRoomActiveCanvas();
    if (activeRoomActiveCanvas?.geometry == null) return null;
    let scale = activeRoomActiveCanvas.geometry.scale;
    let u = floorItemDataByName.canSitOn;
    let p = u ? 0.5 : 0;
    let m = (scale / 2 + roomObjectMouseEvent.spriteOffsetX + roomObjectMouseEvent.localX) / (scale / 4);
    let v =
      (roomObjectMouseEvent.spriteOffsetY + roomObjectMouseEvent.localY + ((number - p) * scale) / 2) / (scale / 4);
    let w = (m + 2 * v) / 4;
    let I = (m - 2 * v) / 4;
    let C = Math.floor(s + w);
    let W = Math.floor(o - I + 1);
    let T = false;
    if (C < s || C >= s + d || W < o || W >= o + c) {
      T = true;
    }
    let k = u ? number - 0.5 : number;
    return T ? null : new Vector3d(C, W, k);
  }
  handleObjectStateChange(roomObjectStateChangeEvent, t) {
    if (roomObjectStateChangeEvent != null) {
      this.changeObjectState(
        t,
        roomObjectStateChangeEvent.objectId,
        roomObjectStateChangeEvent.objectType ?? "",
        roomObjectStateChangeEvent.param,
        false,
      );
    }
  }
  handleObjectRandomStateChange(roomObjectStateChangeEvent, t) {
    if (roomObjectStateChangeEvent != null) {
      this.changeObjectState(
        t,
        roomObjectStateChangeEvent.objectId,
        roomObjectStateChangeEvent.objectType ?? "",
        roomObjectStateChangeEvent.param,
        true,
      );
    }
  }
  handleObjectWidgetRequestEvent(roomObjectEvent, t) {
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
            t,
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
            t,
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
            t,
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
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.PLACEHOLDER:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_PLACEHOLDER, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.CREDITFURNI:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_CREDITFURNI, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.STICKIE:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_STICKIE, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.PRESENT:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_PRESENT, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.TROPHY:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_TROPHY, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.TEASER:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_TEASER, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.ECOTRONBOX:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_ECOTRONBOX, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.DIMMER:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_DIMMER, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.REMOVE_DIMMER:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REMOVE_DIMMER, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.CLOTHING_CHANGE:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_CLOTHING_CHANGE, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.PLAYLIST_EDITOR:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_PLAYLIST_EDITOR, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.MANNEQUIN:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_MANNEQUIN, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.PET_PRODUCT_MENU:
        events.dispatchEvent?.(
          new RoomEngineUseProductEvent(
            RoomEngineUseProductEvent.USE_PRODUCT_FROM_ROOM,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.GUILD_FURNI_CONTEXT_MENU: {
        let f = Math.trunc(
          roomObjectEvent.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_GUILD_ID) ??
            0,
        );
        this._roomEngine.connection?.send?.(
          new GetGuildFurniContextMenuInfoMessageComposer(roomObjectEvent.objectId, f),
        );
        break;
      }
      case RoomObjectWidgetRequestEvent.MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.BACKGROUND_COLOR:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_BACKGROUND_COLOR,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.HIDE_AREA:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_AREA_HIDE, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.MYSTERYBOX_OPEN_DIALOG:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_MYSTERYBOX_OPEN_DIALOG,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.EFFECTBOX_OPEN_DIALOG:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_EFFECTBOX_OPEN_DIALOG,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.MYSTERYTROPHY_OPEN_DIALOG:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_MYSTERYTROPHY_OPEN_DIALOG,
            t,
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
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_FAILED:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_FAILED,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.FRIEND_FURNITURE_CONFIRM:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_CONFIRM,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.FRIEND_FURNITURE_ENGRAVING:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_ENGRAVING,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.BADGE_DISPLAY_ENGRAVING:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_BADGE_DISPLAY_ENGRAVING,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.HIGH_SCORE_DISPLAY:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_HIGH_SCORE_DISPLAY,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.HIDE_HIGH_SCORE_DISPLAY:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_HIDE_HIGH_SCORE_DISPLAY,
            t,
            objectId,
            roomObjectCategory,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.INTERNAL_LINK:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_INTERNAL_LINK, t, objectId, roomObjectCategory),
        );
        break;
      case RoomObjectWidgetRequestEvent.ROOM_LINK:
        events.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_ROOM_LINK, t, objectId, roomObjectCategory),
        );
        break;
    }
  }
  handleObjectRoomAdEvent(roomObjectEvent, t) {
    if (this._roomEngine?.events == null || roomObjectEvent == null) return;
    let objectId = roomObjectEvent.objectId;
    let objectType = roomObjectEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    let o = roomObjectEvent;
    let d = null;
    switch (roomObjectEvent.type) {
      case RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK:
        this._roomEngine.events.dispatchEvent?.(roomObjectEvent);
        if (o != null && this._roomEngine.toolbar != null) {
          if (o.clickUrl === "NAVIGATOR_GAMES") {
            this._roomEngine.toolbar.toggleWindowVisibility?.("GAMES");
          } else {
            if (o.clickUrl !== "") {
              ClassUtils.asType(this._roomEngine, Component).context.createLinkEvent(o.clickUrl);
            }
          }
        }
        d = RoomEngineRoomAdEvent.FURNI_CLICK;
        break;
      case RoomObjectRoomAdEvent.ROOM_AD_FURNI_DOUBLE_CLICK:
        if (o != null && this._roomEngine.catalog != null) {
          let clickUrl = o.clickUrl;
          let f = "CATALOG_PAGE:";
          if (clickUrl != null && clickUrl.indexOf(f) === 0) {
            let l = clickUrl.substring(f.length);
            this._roomEngine.catalog.openCatalogPage?.(l);
          }
        }
        d = RoomEngineRoomAdEvent.FURNI_DOUBLE_CLICK;
        break;
      case RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_SHOW:
        d = RoomEngineRoomAdEvent.TOOLTIP_SHOW;
        break;
      case RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_HIDE:
        d = RoomEngineRoomAdEvent.TOOLTIP_HIDE;
        break;
      case RoomObjectRoomAdEvent.ROOM_AD_LOAD_IMAGE:
        if (o != null) {
          this._roomEngine.requestRoomAdImage(t, objectId, roomObjectCategory, o.imageUrl, o.clickUrl);
        }
        break;
    }
    if (d != null) {
      this._roomEngine.events.dispatchEvent?.(new RoomEngineObjectEvent(d, t, objectId, roomObjectCategory));
    }
  }
  handleObjectActionEvent(roomObjectEvent, t) {
    if (roomObjectEvent != null) {
      this.useObject(t, roomObjectEvent.objectId, roomObjectEvent.objectType ?? "", roomObjectEvent.type);
    }
  }
  handleObjectSoundMachineEvent(roomObjectEvent, t) {
    if (roomObjectEvent == null || this._roomEngine == null) return;
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(roomObjectEvent.objectType ?? "");
    let selectedObjectData = this.getSelectedObjectData(t);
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
              t,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_START:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.SOUND_MACHINE_SWITCHED_ON,
              t,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_STOP:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.SOUND_MACHINE_SWITCHED_OFF,
              t,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_DISPOSE:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.SOUND_MACHINE_DISPOSE,
              t,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
      }
  }
  handleObjectJukeboxEvent(roomObjectEvent, t) {
    if (roomObjectEvent == null || this._roomEngine == null) return;
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(roomObjectEvent.objectType ?? "");
    let selectedObjectData = this.getSelectedObjectData(t);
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
              t,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_START:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.JUKEBOX_SWITCHED_ON,
              t,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_MACHINE_STOP:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.JUKEBOX_SWITCHED_OFF,
              t,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_DISPOSE:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(
              RoomEngineSoundMachineEvent.JUKEBOX_DISPOSE,
              t,
              roomObjectEvent.objectId,
              roomObjectCategory,
            ),
          );
          break;
      }
  }
  handleObjectGroupBadgeEvent(roomObjectEvent, t) {
    if (this._roomEngine?.events == null || roomObjectEvent == null) return;
    let objectId = roomObjectEvent.objectId;
    let objectType = roomObjectEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    if (roomObjectEvent.type === RoomObjectBadgeAssetEvent.LOAD_BADGE) {
      let o = roomObjectEvent;
      if (o != null) {
        this._roomEngine.requestBadgeImageAsset(t, objectId, roomObjectCategory, o.badgeId, o.groupBadge);
      }
    }
  }
  handleObjectFurniIconAssetEvent(roomObjectEvent, t) {
    if (this._roomEngine?.events == null || roomObjectEvent == null) return;
    let objectId = roomObjectEvent.objectId;
    let objectType = roomObjectEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    if (roomObjectEvent.type === RoomObjectFurniIconAssetEvent.LOAD_FURNI_ICON) {
      let o = roomObjectEvent;
      if (o != null) {
        this._roomEngine.requestFurniIconAsset(t, objectId, roomObjectCategory, o.wallItem, o.typeId, o.extra);
      }
    }
  }
  handleObjectFloorHoleEvent(roomObjectEvent, t) {
    if (!(roomObjectEvent == null || this._roomEngine == null))
      switch (roomObjectEvent.type) {
        case RoomObjectFloorHoleEvent.ADD_HOLE:
          this._roomEngine.addFloorHole(t, roomObjectEvent.objectId);
          break;
        case RoomObjectFloorHoleEvent.REMOVE_HOLE:
          this._roomEngine.removeFloorHole(t, roomObjectEvent.objectId);
          break;
      }
  }
  handleRoomActionMouseRequestEvent(roomObjectEvent, t) {
    this._roomEngine?.requestMouseCursor(
      roomObjectEvent.type,
      roomObjectEvent.objectId,
      roomObjectEvent.objectType ?? "",
    );
  }
  handleObjectDimmerStateEvent(roomObjectEvent, t) {
    if (
      !(roomObjectEvent == null || this._roomEngine?.connection == null) &&
      roomObjectEvent.type === RoomObjectDimmerStateUpdateEvent.DIMMER_STATE
    ) {
      let r = roomObjectEvent;
      if (r != null) {
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineDimmerStateEvent(
            t,
            roomObjectEvent.objectId,
            r.state,
            r.presetId,
            r.effectId,
            r.color,
            r.brightness,
            r.dimmerLighting,
          ),
        );
      }
    }
  }
  handleRoomObjectPlaySoundEvent(roomObjectPlaySoundIdEvent, t) {
    if (roomObjectPlaySoundIdEvent == null || this._roomEngine?.connection == null) return;
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(roomObjectPlaySoundIdEvent.objectType ?? "");
    switch (roomObjectPlaySoundIdEvent.type) {
      case RoomObjectPlaySoundIdEvent.PLAY_SOUND:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectPlaySoundEvent(
            RoomEngineObjectPlaySoundEvent.PLAY_SOUND,
            t,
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
            t,
            roomObjectPlaySoundIdEvent.objectId,
            roomObjectCategory,
            roomObjectPlaySoundIdEvent.soundId,
            roomObjectPlaySoundIdEvent.pitch,
          ),
        );
        break;
    }
  }
  handleRoomObjectSamplePlaybackEvent(roomObjectSamplePlaybackEvent, t) {
    if (roomObjectSamplePlaybackEvent == null || this._roomEngine?.connection == null) return;
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(roomObjectSamplePlaybackEvent.objectType ?? "");
    switch (roomObjectSamplePlaybackEvent.type) {
      case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectSamplePlaybackEvent(
            RoomEngineObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED,
            t,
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
            t,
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
            t,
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
            t,
            roomObjectSamplePlaybackEvent.objectId,
            roomObjectCategory,
            roomObjectSamplePlaybackEvent.sampleId,
            roomObjectSamplePlaybackEvent.pitch,
          ),
        );
        break;
    }
  }
  handleRoomObjectHSLColorEnableEvent(roomObjectHSLColorEnableEvent, t) {
    if (!(roomObjectHSLColorEnableEvent == null || this._roomEngine?.connection == null)) {
      if (roomObjectHSLColorEnableEvent.type === RoomObjectHSLColorEnableEvent.ROOM_BACKGROUND_COLOR) {
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineHSLColorEnableEvent(
            RoomEngineHSLColorEnableEvent.ROOM_BACKGROUND_COLOR,
            t,
            roomObjectHSLColorEnableEvent.enable,
            roomObjectHSLColorEnableEvent.hue,
            roomObjectHSLColorEnableEvent.saturation,
            roomObjectHSLColorEnableEvent.lightness,
          ),
        );
      }
    }
  }
  handleRoomObjectDataRequestEvent(roomObjectEvent, t) {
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
  handleSelectedObjectMove(roomObjectEvent, t) {
    if (this._roomEngine == null) return;
    let objectId = roomObjectEvent.objectId;
    let objectType = roomObjectEvent.objectType ?? "";
    let roomObjectCategory = this._roomEngine.getRoomObjectCategory(objectType);
    let roomObject = this._roomEngine.getRoomObject(t, objectId, roomObjectCategory);
    let selectionArrow = this._roomEngine.getSelectionArrow(t);
    if (roomObject != null && selectionArrow?.getEventHandler() != null) {
      let location = roomObject.getLocation();
      let roomObjectUpdateMessage = new RoomObjectUpdateMessage(location ?? new Vector3d(), null);
      let eventHandler = selectionArrow.getEventHandler();
      eventHandler?.processUpdateMessage(roomObjectUpdateMessage);
    }
  }
  handleSelectedObjectRemove(roomObjectEvent, t) {
    this.setSelectedAvatar(t, 0, false);
  }
  handleObjectSlide(roomObjectEvent, t) {
    if (this._roomEngine == null) return;
    if (
      this._roomEngine.getRoomObjectCategory(roomObjectEvent.objectType ?? "") ===
      RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
    ) {
      this._roomEngine.updateObjectRoomWindow(t, roomObjectEvent.objectId);
    }
  }
  handleFurnitureMove(roomObjectController, selectedRoomObjectData, r, a, furniStackingHeightMap) {
    if (roomObjectController == null || selectedRoomObjectData == null) return false;
    r = Math.trunc(r);
    a = Math.trunc(a);
    let vector3d = new Vector3d();
    vector3d.assign(roomObjectController.getDirection());
    if (selectedRoomObjectData.dir != null) {
      roomObjectController.setDirection(selectedRoomObjectData.dir);
    }
    let vector3d2 = new Vector3d(r, a, 0);
    let vector3d3 = new Vector3d();
    vector3d3.assign(roomObjectController.getDirection());
    let f = this.validateFurnitureLocation(
      roomObjectController,
      vector3d2,
      selectedRoomObjectData.loc,
      selectedRoomObjectData.dir,
      furniStackingHeightMap,
    );
    if (f == null) {
      vector3d3.x = this.getValidRoomObjectDirection(roomObjectController, true);
      roomObjectController.setDirection(vector3d3);
      f = this.validateFurnitureLocation(
        roomObjectController,
        vector3d2,
        selectedRoomObjectData.loc,
        selectedRoomObjectData.dir,
        furniStackingHeightMap,
      );
    }
    return f == null
      ? (roomObjectController.setDirection(vector3d), false)
      : (roomObjectController.setLocation(f), roomObjectController.setDirection(vector3d3), true);
  }
  handleWallItemMove(roomObjectController, selectedRoomObjectData, r, a, s, o, d, c) {
    if (roomObjectController == null || selectedRoomObjectData == null) return false;
    let vector3d = new Vector3d(c);
    let l = this.validateWallItemLocation(roomObjectController, r, a, s, o, d, selectedRoomObjectData);
    return l == null ? false : (roomObjectController.setLocation(l), roomObjectController.setDirection(vector3d), true);
  }
  handleUserPlace(roomObjectController, t, r, legacyWallGeometry) {
    t = Math.trunc(t);
    r = Math.trunc(r);
    return legacyWallGeometry == null || !legacyWallGeometry.isRoomTile(t, r)
      ? false
      : (roomObjectController.setLocation(new Vector3d(t, r, legacyWallGeometry.getTileHeight(t, r))), true);
  }
  validateFurnitureDirection(roomObject, vector3d, furniStackingHeightMap) {
    let model = roomObject?.getModel();
    if (model == null || vector3d == null) return false;
    let direction = roomObject.getDirection();
    let location = roomObject.getLocation();
    if (direction == null || location == null) return false;
    if (direction.x % 180 === vector3d.x % 180) return true;
    let { width: d, height: c } = getObjectTileSize(model);
    let f = d;
    let l = c;
    let b = 0;
    let _ = ((((vector3d.x + 45) | 0) % 360) / 90) | 0;
    if (_ === 1 || _ === 3) {
      b = d;
      d = c;
      c = b;
    }
    _ = ((((direction.x + 45) | 0) % 360) / 90) | 0;
    if (_ === 1 || _ === 3) {
      b = f;
      f = l;
      l = b;
    }
    if (furniStackingHeightMap != null && location != null) {
      let u = Math.trunc(location.x);
      let p = Math.trunc(location.y);
      let m = (model.getNumber(RoomObjectVariableEnum.FURNITURE_ALWAYS_STACKABLE) ?? 0) === 1;
      return furniStackingHeightMap.validateLocation(u, p, d, c, u, p, f, l, m, location.z);
    }
    return false;
  }
  validateFurnitureLocation(roomObject, t, r, a, furniStackingHeightMap) {
    let model = roomObject?.getModel();
    if (model == null || t == null || r == null || a == null) return null;
    let direction = roomObject.getDirection();
    if (direction == null) return null;
    if (t.x === r.x && t.y === r.y && direction.x === a.x) {
      let vector3d = new Vector3d();
      vector3d.assign(r);
      return vector3d;
    }
    let { width: c, height: f } = getObjectTileSize(model);
    let l = Math.trunc(r.x);
    let b = Math.trunc(r.y);
    let _ = c;
    let u = f;
    let p = 0;
    let m = ((((direction.x + 45) | 0) % 360) / 90) | 0;
    if (m === 1 || m === 3) {
      p = c;
      c = f;
      f = p;
    }
    m = ((((a.x + 45) | 0) % 360) / 90) | 0;
    if (m === 1 || m === 3) {
      p = _;
      _ = u;
      u = p;
    }
    if (furniStackingHeightMap != null) {
      let v = Math.trunc(t.x);
      let w = Math.trunc(t.y);
      let I = (roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_ALWAYS_STACKABLE) ?? 0) === 1;
      if (furniStackingHeightMap.validateLocation(v, w, c, f, l, b, _, u, I))
        return new Vector3d(t.x, t.y, furniStackingHeightMap.getTileHeight(v, w));
    }
    return null;
  }
  validateWallItemLocation(roomObject, t, r, a, s, o, selectedRoomObjectData) {
    if (roomObject?.getModel() == null || t == null || r == null || a == null || selectedRoomObjectData == null)
      return null;
    let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X) ?? 0;
    let number2 = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z) ?? 0;
    let number3 = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_CENTER_Z) ?? 0;
    if (s < number / 2 || s > r.length - number / 2 || o < number3 || o > a.length - (number2 - number3)) {
      if (s < number / 2 && s <= r.length - number / 2) {
        s = number / 2;
      } else {
        if (s >= number / 2 && s > r.length - number / 2) {
          s = r.length - number / 2;
        }
      }
      if (o < number3 && o <= a.length - (number2 - number3)) {
        o = number3;
      } else {
        if (o >= number3 && o > a.length - (number2 - number3)) {
          o = a.length - (number2 - number3);
        }
      }
    }
    if (s < number / 2 || s > r.length - number / 2 || o < number3 || o > a.length - (number2 - number3)) return null;
    let b = Vector3d.sum(Vector3d.product(r, s / r.length), Vector3d.product(a, o / a.length));
    b = Vector3d.sum(t, b);
    return b;
  }
  setObjectAlphaMultiplier(roomObjectController, t) {
    if (roomObjectController?.getModelController() == null) return;
    let r =
      roomObjectController.getType() === RoomObjectUserTypes.RENTABLE_BOT ||
      roomObjectController.getType() === RoomObjectUserTypes.USER
        ? RoomObjectVariableEnum.AVATAR_ALPHA_MULTIPLIER
        : RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER;
    roomObjectController.getModelController()?.setNumber(r, t);
  }
  setSelectedAvatar(e, selectedAvatarId, r) {
    if (this._roomEngine == null) return;
    let OBJECT_CATEGORY_USER = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let s = this._roomEngine.getRoomObject(e, this._selectedAvatarId, OBJECT_CATEGORY_USER);
    if (s?.getEventHandler() != null) {
      let eventHandler = s.getEventHandler();
      eventHandler?.processUpdateMessage(new RoomObjectAvatarSelectedMessage(false));
      this._selectedAvatarId = -1;
    }
    let o = false;
    if (
      r &&
      ((s = this._roomEngine.getRoomObject(e, selectedAvatarId, OBJECT_CATEGORY_USER)), s?.getEventHandler() != null)
    ) {
      let eventHandler = s.getEventHandler();
      eventHandler?.processUpdateMessage(new RoomObjectAvatarSelectedMessage(true));
      o = true;
      this._selectedAvatarId = selectedAvatarId;
      if (!this._roomEngine.roomEvents?.enabledAchievements?.())
        try {
          this._roomEngine.connection?.send?.(
            new LookToMessageComposer(s.getLocation()?.x ?? 0, s.getLocation()?.y ?? 0),
          );
        } catch {}
    }
    let selectionArrow = this._roomEngine.getSelectionArrow(e);
    if (selectionArrow?.getEventHandler() != null)
      if (o && !this._roomEngine.getActiveRoomIsPlayingGame()) {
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
  getValidRoomObjectDirection(roomObjectController, t) {
    if (roomObjectController?.getModel() == null) return 0;
    let r = null;
    let type = roomObjectController.getType();
    if (type === RoomObjectUserTypes.MONSTERPLANT) {
      r = roomObjectController.getModel()?.getNumberArray(RoomObjectVariableEnum.PET_ALLOWED_DIRECTIONS) ?? null;
    } else {
      if (type === RoomObjectUserTypes.RENTABLE_BOT) {
        r = RoomObjectEventHandler.USER_ALLOWED_DIRECTIONS;
      } else {
        r =
          roomObjectController.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS) ?? null;
      }
    }
    let s = Math.trunc(roomObjectController.getDirection()?.x ?? 0);
    if (r != null && r.length > 0) {
      let o = r.indexOf(s);
      if (o < 0) {
        o = 0;
        for (let d = 0; d < r.length && !(s <= r[d]); d++) o++;
        o %= r.length;
      }
      if (t) {
        o = (o + 1) % r.length;
      } else {
        o = (o - 1 + r.length) % r.length;
      }
      s = r[o];
    }
    return s;
  }
  rotateActiveObjectPreview(e, t) {
    let selectedObjectData = this.getSelectedObjectData(e);
    if (
      selectedObjectData == null ||
      this._roomEngine == null ||
      selectedObjectData.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
      (selectedObjectData.operation !== RoomObjectOperationEnum.OBJECT_MOVE &&
        selectedObjectData.operation !== RoomObjectOperationEnum.OBJECT_PLACE)
    )
      return false;
    let roomObject = this._roomEngine.getRoomObject(e, selectedObjectData.id, selectedObjectData.category);
    if (roomObject == null) return false;
    let validRoomObjectDirection = this.getValidRoomObjectDirection(roomObject, t);
    if (validRoomObjectDirection === (roomObject.getDirection()?.x ?? 0)) return false;
    let vector3d = new Vector3d(validRoomObjectDirection);
    return this.validateFurnitureDirection(roomObject, vector3d, this._roomEngine.getFurniStackingHeightMap(e))
      ? (roomObject.setDirection(vector3d),
        this.updateSelectedObjectData(
          e,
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
        this.recalibrateMovements(e, false),
        true)
      : false;
  }
  sendMoveUserObjectMessage(roomSession, roomObjectController, r, a, s, o) {
    if (this._roomEngine?.connection == null || roomObjectController == null) return false;
    if (roomObjectController.getType() === RoomObjectUserTypes.RENTABLE_BOT) {
      this._roomEngine.connection.send(new MoveEntityInFlatMessageComposer(r, a, s, o));
      return true;
    }
    if (roomObjectController.getType() === RoomObjectUserTypes.MONSTERPLANT && roomSession != null) {
      let userDataByIndex = roomSession.userDataManager?.getUserDataByIndex?.(r) ?? null;
      if (userDataByIndex != null) {
        this._roomEngine.connection.send(new MovePetMessageComposer(userDataByIndex.webID, a, s, o));
        return true;
      }
    }
    return false;
  }
  modifyRoomObjectData(e, t, r, a, map) {
    if (this._roomEngine == null || this._roomEngine.getRoomObject(e, t, r) == null) return false;
    switch (a) {
      case RoomObjectOperationEnum.OBJECT_SAVE_STUFF_DATA:
        this._roomEngine.connection?.send?.(new SetObjectDataMessageComposer(t, map));
        break;
      default:
        break;
    }
    return true;
  }
  modifyRoomObject(e, t, r, a) {
    if (this._roomEngine == null) return false;
    let roomObject = this._roomEngine.getRoomObject(e, t, r);
    if (roomObject == null) return false;
    let o = 0;
    let d = 0;
    let c = 0;
    let f = true;
    let l = false;
    let session = this._roomEngine.roomSessionManager?.getSession(e) ?? null;
    let _ = null;
    if (session != null && !this._roomEngine.activeRoomHasFreeFurniMovementsMode && session.playTestMode) return false;
    switch (a) {
      case RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE:
      case RoomObjectOperationEnum.OBJECT_ROTATE_NEGATIVE:
        if (this._roomEngine.connection != null) {
          c = this.getValidRoomObjectDirection(roomObject, a !== RoomObjectOperationEnum.OBJECT_ROTATE_NEGATIVE);
          o = Math.trunc(roomObject.getLocation()?.x ?? 0);
          d = Math.trunc(roomObject.getLocation()?.y ?? 0);
          if (
            this.validateFurnitureDirection(roomObject, new Vector3d(c), this._roomEngine.getFurniStackingHeightMap(e))
          ) {
            c = Math.trunc(c / 45);
            if (
              roomObject.getType() === RoomObjectUserTypes.MONSTERPLANT ||
              roomObject.getType() === RoomObjectUserTypes.RENTABLE_BOT
            ) {
              l = this.sendMoveUserObjectMessage(session, roomObject, t, o, d, c);
            } else {
              this._roomEngine.connection.send(new MoveObjectMessageComposer(t, o, d, c));
              l = true;
            }
          }
        }
        break;
      case RoomObjectOperationEnum.OBJECT_EJECT:
      case RoomObjectOperationEnum.OBJECT_PICKUP:
        if (this._roomEngine.connection != null) {
          this._roomEngine.connection.send(new PickupObjectMessageComposer(t, r));
          l = true;
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PICKUP_PET:
        if (this._roomEngine.connection != null && session != null) {
          _ = session.userDataManager?.getUserDataByIndex?.(t) ?? null;
          if (_ != null) {
            session.pickUpPet?.(_.webID);
            l = true;
          }
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PICKUP_BOT:
        if (this._roomEngine.connection != null && session != null) {
          _ = session.userDataManager?.getUserDataByIndex?.(t) ?? null;
          if (_ != null) {
            this._roomEngine.connection.send(new RemoveBotFromFlatMessageComposer(_.webID));
            l = true;
          }
        }
        break;
      case RoomObjectOperationEnum.OBJECT_MOVE:
        f = false;
        this.setObjectAlphaMultiplier(roomObject, 0.5);
        this.setSelectedObjectData(
          e,
          roomObject.getId(),
          r,
          roomObject.getLocation() ?? new Vector3d(),
          roomObject.getDirection() ?? new Vector3d(),
          a,
        );
        this._roomEngine.setObjectMoverIconSprite(roomObject.getId(), r, true);
        this._roomEngine.setObjectMoverIconSpriteVisible(false);
        l = true;
        break;
      case RoomObjectOperationEnum.OBJECT_MOVE_TO: {
        let selectedObjectData = this.getSelectedObjectData(e);
        if (selectedObjectData == null) return false;
        this.updateSelectedObjectData(
          e,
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
          if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
            c = Math.trunc(roomObject.getDirection()?.x ?? 0) % 360;
            o = Math.trunc(roomObject.getLocation()?.x ?? 0);
            d = Math.trunc(roomObject.getLocation()?.y ?? 0);
            c = Math.trunc(c / 45);
            session?.trackEventLogOncePerSession?.("Tutorial", "interaction", "furniture.move");
            this._roomEngine.connection.send(new MoveObjectMessageComposer(t, o, d, c));
            l = true;
          } else if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            c = Math.trunc(roomObject.getDirection()?.x ?? 0) % 360;
            o = Math.trunc(roomObject.getLocation()?.x ?? 0);
            d = Math.trunc(roomObject.getLocation()?.y ?? 0);
            c = Math.trunc(c / 45);
            l = this.sendMoveUserObjectMessage(session, roomObject, t, o, d, c);
          } else if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
            c = Math.trunc(roomObject.getDirection()?.x ?? 0) % 360;
            let oldLocationString =
              this._roomEngine.getLegacyGeometry(e)?.getOldLocationString(roomObject.getLocation(), c) ?? null;
            if (oldLocationString != null) {
              session?.trackEventLogOncePerSession?.("Tutorial", "interaction", "furniture.move");
              this._roomEngine.connection.send(
                new MoveWallItemMessageComposer(t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM, oldLocationString),
              );
              l = true;
            }
          }
        }
        break;
      }
    }
    if (f) {
      this.resetSelectedObjectData(e);
    }
    return l;
  }
  placeObjectOnUser(e, t, r) {
    let selectedObjectData = this.getSelectedObjectData(e);
    if (!(selectedObjectData == null || this._roomEngine == null || this._roomEngine.getRoomObject(e, t, r) == null)) {
      this._roomEngine.events.dispatchEvent?.(
        new RoomEngineObjectPlacedOnUserEvent(
          RoomEngineObjectEvent.PLACED_ON_USER,
          e,
          t,
          r,
          selectedObjectData.id,
          selectedObjectData.category,
        ),
      );
    }
  }
  placeObject(e, t, r) {
    let selectedObjectData = this.getSelectedObjectData(e);
    if (selectedObjectData == null || this._roomEngine == null) return;
    let s = selectedObjectData.id;
    let category = selectedObjectData.category;
    let d = null;
    let c = "";
    let f = 0;
    let l = 0;
    let b = 0;
    let _ = 0;
    if (this._roomEngine.connection != null) {
      d = this._roomEngine.getRoomObject(e, s, category);
    }
    if (this._roomEngine.connection != null && d != null) {
      _ = Math.trunc(d.getDirection()?.x ?? 0);
      let location = d.getLocation();
      if (
        category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
        category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
      ) {
        f = location?.x ?? 0;
        l = location?.y ?? 0;
        b = location?.z ?? 0;
      } else {
        if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          f = location?.x ?? 0;
          l = location?.y ?? 0;
          b = location?.z ?? 0;
          c = this._roomEngine.getLegacyGeometry(e)?.getOldLocationString(location, _) ?? "";
        }
      }
      _ = ((Math.trunc(_ / 45) % 8) + 8) % 8;
      let room = this.roomEngine?.getRoom(e);
      if (
        d.getType() === "free_placement_room" &&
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
      let w = s;
      if (w < 0 && category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
        w *= -1;
      }
      if (this._objectPlacementSource === RoomObjectPlacementSource.INVENTORY) {
        if (
          category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
          selectedObjectData.typeId === RoomObjectTypeEnum.OBJECT_TYPE_PET
        ) {
          this._roomEngine.connection.send(new PlacePetMessageComposer(w, Math.trunc(f), Math.trunc(l)));
        } else {
          if (
            category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
            selectedObjectData.typeId === RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT
          ) {
            this._roomEngine.connection.send(new PlaceBotMessageComposer(w, Math.trunc(f), Math.trunc(l)));
          } else {
            if (d.getModelController().getString(RoomObjectVariableEnum.FURNITURE_IS_STICKIE) != null) {
              this._roomEngine.connection.send(new PlacePostItMessageComposer(w, c));
            } else {
              this._roomEngine.connection.send(
                new PlaceObjectMessageComposer(w, category, c, Math.trunc(f), Math.trunc(l), _),
              );
            }
          }
        }
      }
    }
    if (this._repeatedPlacement && category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE && d != null) {
      this._repeatedPlacementTypeId = selectedObjectData.typeId;
      this._repeatedPlacementDirection = Math.trunc(d.getDirection()?.x ?? 0);
    }
    let selectedRoomObjectData = new SelectedRoomObjectData(
      selectedObjectData.id,
      selectedObjectData.category,
      "",
      new Vector3d(),
      new Vector3d(),
    );
    this._roomEngine.setPlacedObjectData(e, selectedRoomObjectData);
    this.resetSelectedObjectData(e);
    let p = d != null && d.getId() === selectedObjectData.id;
    this._roomEngine.events.dispatchEvent?.(
      new RoomEngineObjectPlacedEvent(
        RoomEngineObjectEvent.PLACED,
        e,
        s,
        category,
        c,
        f,
        l,
        b,
        _,
        p,
        t,
        r,
        selectedObjectData.instanceData,
        this._objectPlacementSource,
      ),
    );
  }
  changeObjectState(e, t, r, a, s) {
    let roomObjectCategory =
      this._roomEngine?.getRoomObjectCategory(r) ?? RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    this.changeRoomObjectState(e, t, roomObjectCategory, a, s);
  }
  changeRoomObjectState(e, t, r, a, s) {
    if (this._roomEngine?.connection == null) return true;
    let session = this._roomEngine.roomSessionManager?.getSession(e) ?? null;
    if (
      session != null &&
      !this._roomEngine.activeRoomHasFreeFurniMovementsMode &&
      session.playTestMode &&
      (this._roomEngine.getRoomObject(e, t, r)?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_USAGE_POLICY) ??
        0) < 2
    )
      return false;
    let selectedObjectData = this.getSelectedObjectData(e);
    if (selectedObjectData == null || selectedObjectData.operation !== RoomObjectOperationEnum.OBJECT_PLACE) {
      if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
        if (s) {
          this._roomEngine.connection.send(new SetRandomStateMessageComposer(t, a));
        } else {
          this._roomEngine.connection.send(new UseFurnitureMessageComposer(t, a));
        }
      } else {
        if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          this._roomEngine.connection.send(new UseWallItemMessageComposer(t, a));
        }
      }
    }
    session?.trackEventLogOncePerSession?.("Achievements", "interaction", "furniture.use");
    return true;
  }
  useObject(e, t, r, a) {
    if (this._roomEngine?.connection != null)
      switch (a) {
        case RoomObjectFurnitureActionEvent.DICE_ACTIVATE:
          this._roomEngine.connection.send(new ThrowDiceMessageComposer(t));
          break;
        case RoomObjectFurnitureActionEvent.DICE_OFF:
          this._roomEngine.connection.send(new DiceOffMessageComposer(t));
          break;
        case RoomObjectFurnitureActionEvent.USE_HABBOWHEEL:
          this._roomEngine.connection.send(new SpinWheelOfFortuneMessageComposer(t));
          break;
        case RoomObjectFurnitureActionEvent.STICKIE:
          this._roomEngine.connection.send(new GetItemDataMessageComposer(t));
          break;
        case RoomObjectFurnitureActionEvent.ENTER_ONEWAYDOOR:
          this._roomEngine.connection.send(new EnterOneWayDoorMessageComposer(t));
          break;
        case RoomObjectFurnitureActionEvent.NFT_REWARD_BOX:
          this._roomEngine.windowManager?.confirm?.(
            "${collectibles.reward_box.confirm_title}",
            "${collectibles.reward_box.confirm_description}",
            0,
            (...s) => {
              let o = s[0];
              let d = s[1];
              o?.dispose?.();
              if (d?.type === WindowEvent.WINDOW_EVENT_OK) {
                this._roomEngine?.connection?.send?.(new RedeemNftLootBoxMessageComposer(t));
              }
            },
          );
          break;
      }
  }
  modifyWallItemData(e, t, r, a) {
    return this._roomEngine?.connection == null
      ? false
      : (this._roomEngine.connection.send(new SetItemDataMessageComposer(t, r, a)), true);
  }
  deleteWallItem(e, t) {
    return this._roomEngine?.connection == null
      ? false
      : (this._roomEngine.connection.send(new RemoveItemMessageComposer(t)), true);
  }
  handleClickOnTile(e, roomObjectTileMouseEvent) {
    if (this._roomEngine == null || this._roomEngine.isDecorateMode || this._roomEngine.roomSessionManager == null)
      return;
    let session = this._roomEngine.roomSessionManager.getSession(e);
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
  walkTo(e, t) {
    this._roomEngine?.connection?.send?.(new MoveAvatarMessageComposer(e, t));
  }
  handleClickOnAvatar(e, roomObjectMouseEvent) {
    if (!(this._roomEngine == null || this.roomEngine?.isDecorateMode)) {
      if (this._roomEngine.isGameMode) {
        this._roomEngine.gameEngine?.handleClickOnHuman?.(
          e,
          roomObjectMouseEvent.altKey,
          roomObjectMouseEvent.shiftKey,
        );
      }
    }
  }
  handleMouseEnterAvatar(e, roomObjectMouseEvent, r) {
    if (!(this._roomEngine == null || this.roomEngine?.isDecorateMode) && this._roomEngine.isGameMode) {
      let tileCursor = this._roomEngine.getTileCursor(r);
      if (tileCursor?.getEventHandler() != null) {
        let roomObject = this._roomEngine.getRoomObject(r, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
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
        e,
        roomObjectMouseEvent.altKey,
        roomObjectMouseEvent.shiftKey,
      );
    }
  }
  isWhereYouClickWhereYouGo() {
    return !!this.roomEngine?.isWhereYouClickWhereYouGo();
  }
};
