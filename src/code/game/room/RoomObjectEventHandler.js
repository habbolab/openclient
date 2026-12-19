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
  constructor(e) {
    this._roomEngine = e;
  }
  dispose() {
    this._mouseEventIds.dispose();
    this._roomEngine = null;
  }
  initializeRoomObjectInsert(e, t, r, a, s, o = null, d = null, c = -1, f = -1, l = null, b = false) {
    this._objectPlacementSource = e;
    this._repeatedPlacement = b;
    let _ = new Vector3d(-100, -100);
    let u = new Vector3d(0);
    if (
      b &&
      a === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
      s === this._repeatedPlacementTypeId &&
      this._repeatedPlacementDirection >= 0
    ) {
      u = new Vector3d(this._repeatedPlacementDirection);
    } else {
      this.clearRepeatedPlacementData();
    }
    this.setSelectedObjectData(t, r, a, _, u, RoomObjectOperationEnum.OBJECT_PLACE, s, o, d, c, f, l);
    this._roomEngine?.setObjectMoverIconSprite(s, a, false, o, d, c, f, l);
    this._roomEngine?.setObjectMoverIconSpriteVisible(false);
    if (b) {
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
  setSelectedObjectData(e, t, r, a, s, o, d = 0, c = null, f = null, l = -1, b = -1, _ = null) {
    this.resetSelectedObjectData(e);
    this.startOrStopMoveOrPlacing(o);
    if (this._roomEngine == null) return;
    let u = new SelectedRoomObjectData(t, r, o, a, s, d, c, f, l, b, _);
    this._roomEngine.setSelectedObjectData(e, u);
  }
  updateSelectedObjectData(e, t, r, a, s, o, d = 0, c = null, f = null, l = -1, b = -1, _ = null) {
    if (this._roomEngine == null) return;
    this.startOrStopMoveOrPlacing(o);
    let u = new SelectedRoomObjectData(t, r, o, a, s, d, c, f, l, b, _);
    this._roomEngine.setSelectedObjectData(e, u);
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
    let t = this.getSelectedObjectData(e);
    if (t != null) {
      if (
        t.operation === RoomObjectOperationEnum.OBJECT_MOVE ||
        t.operation === RoomObjectOperationEnum.OBJECT_MOVE_TO
      ) {
        let r = this._roomEngine.getRoomObject(e, t.id, t.category);
        if (r != null && t.operation !== RoomObjectOperationEnum.OBJECT_MOVE_TO) {
          if (t.loc != null) {
            r.setLocation(t.loc);
          }
          if (t.dir != null) {
            r.setDirection(t.dir);
          }
        }
        this.setObjectAlphaMultiplier(r, 1);
        if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          this._roomEngine.updateObjectRoomWindow(e, t.id, true);
        }
        this.updateSelectedObjectData(
          e,
          t.id,
          t.category,
          t.loc ?? new Vector3d(),
          t.dir ?? new Vector3d(),
          RoomObjectOperationEnum.OBJECT_MOVE,
          t.typeId,
          t.instanceData,
          t.stuffData,
          t.state,
          t.animFrame,
          t.posture,
        );
      }
      if (t.operation === RoomObjectOperationEnum.OBJECT_PLACE)
        switch (t.category) {
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
            this._roomEngine.disposeObjectFurniture(e, t.id);
            break;
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
            this._roomEngine.disposeObjectWallItem(e, t.id);
            break;
          case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
            this._roomEngine.disposeObjectUser(e, t.id);
            break;
        }
      this.stopMoveOrPlacing();
      this._roomEngine.setSelectedObjectData(e, null);
    }
  }
  setSelectedObject(e, t, r, a = false) {
    if (this._roomEngine == null) return;
    let s = this._roomEngine.events;
    if (s != null)
      switch (r) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER:
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            this.deselectObject(e);
            this.setSelectedAvatar(e, t, true);
          } else if ((this.setSelectedAvatar(e, 0, false), t !== this._selectedObjectId)) {
            this.deselectObject(e);
            let o = this._roomEngine.getRoomObject(e, t, r);
            if (o?.getEventHandler() != null) {
              o.getEventHandler()?.processUpdateMessage(new RoomObjectSelectedMessage(true));
              this._selectedObjectId = t;
              this._selectedObjectCategory = r;
            }
          }
          s.dispatchEvent?.(new RoomEngineObjectEvent(RoomEngineObjectEvent.SELECTED, e, t, r, false, false, a));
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
    let t = this._roomEngine.getRoomObject(e, this._selectedObjectId, this._selectedObjectCategory);
    if (t?.getEventHandler() != null) {
      t.getEventHandler()?.processUpdateMessage(new RoomObjectSelectedMessage(false));
      this._selectedObjectId = -1;
      this._selectedObjectCategory = RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    }
  }
  processRoomCanvasMouseEvent(e, t, r) {
    if (RoomEnterEffect.isRunning() || e == null || t == null || this._roomEngine == null) return;
    let a = t.getType();
    let s = this._roomEngine.getRoomObjectCategory(a);
    let o = e.type === FlashMouseEvent.CLICK || e.type === FlashMouseEvent.DOUBLE_CLICK;
    let d =
      a === RoomObjectUserTypes.USER &&
      o &&
      !e.ctrlKey &&
      !e.altKey &&
      !e.shiftKey &&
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
    if (this.getMouseEventId(s, e.type) === e.eventId) {
      if (
        e.type === FlashMouseEvent.CLICK ||
        e.type === FlashMouseEvent.DOUBLE_CLICK ||
        e.type === FlashMouseEvent.MOUSE_DOWN ||
        e.type === FlashMouseEvent.MOUSE_UP ||
        e.type === FlashMouseEvent.MOUSE_MOVE
      )
        return;
    } else if (e.eventId != null) {
      this.setMouseEventId(s, e.type, e.eventId);
    }
    t.getMouseHandler()?.mouseEvent(e, r);
  }
  setMouseEventId(e, t, r) {
    this._mouseEventIds.setProperty(`${e}_${t}`, r);
  }
  getMouseEventId(e, t) {
    return this._mouseEventIds.getValue(`${e}_${t}`) ?? null;
  }
  handleRoomObjectEvent(e, t) {
    if (e != null) {
      if (e instanceof RoomObjectMouseEvent) {
        this.handleRoomObjectMouseEvent(e, t);
        return;
      }
      switch (e.type) {
        case RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE:
          this.handleObjectStateChange(e, t);
          break;
        case RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_RANDOM:
          this.handleObjectRandomStateChange(e, t);
          break;
        case RoomObjectDimmerStateUpdateEvent.DIMMER_STATE:
          this.handleObjectDimmerStateEvent(e, t);
          break;
        case RoomObjectMoveEvent.POSITION_CHANGED:
          this.handleSelectedObjectMove(e, t);
          break;
        case RoomObjectMoveEvent.OBJECT_REMOVED:
          this.handleSelectedObjectRemove(e, t);
          break;
        case RoomObjectMoveEvent.SLIDE_ANIMATION:
          this.handleObjectSlide(e, t);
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
          this.handleObjectWidgetRequestEvent(e, t);
          break;
        case RoomObjectFurnitureActionEvent.DICE_ACTIVATE:
        case RoomObjectFurnitureActionEvent.DICE_OFF:
        case RoomObjectFurnitureActionEvent.USE_HABBOWHEEL:
        case RoomObjectFurnitureActionEvent.STICKIE:
        case RoomObjectFurnitureActionEvent.ENTER_ONEWAYDOOR:
        case RoomObjectFurnitureActionEvent.NFT_REWARD_BOX:
          this.handleObjectActionEvent(e, t);
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_INIT:
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_START:
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_STOP:
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_DISPOSE:
          this.handleObjectSoundMachineEvent(e, t);
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_INIT:
        case RoomObjectFurnitureActionEvent.JUKEBOX_START:
        case RoomObjectFurnitureActionEvent.JUKEBOX_MACHINE_STOP:
        case RoomObjectFurnitureActionEvent.JUKEBOX_DISPOSE:
          this.handleObjectJukeboxEvent(e, t);
          break;
        case RoomObjectFloorHoleEvent.ADD_HOLE:
        case RoomObjectFloorHoleEvent.REMOVE_HOLE:
          this.handleObjectFloorHoleEvent(e, t);
          break;
        case RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK:
        case RoomObjectRoomAdEvent.ROOM_AD_FURNI_DOUBLE_CLICK:
        case RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_SHOW:
        case RoomObjectRoomAdEvent.ROOM_AD_TOOLTIP_HIDE:
        case RoomObjectRoomAdEvent.ROOM_AD_LOAD_IMAGE:
          this.handleObjectRoomAdEvent(e, t);
          break;
        case RoomObjectBadgeAssetEvent.LOAD_BADGE:
          this.handleObjectGroupBadgeEvent(e, t);
          break;
        case RoomObjectFurniIconAssetEvent.LOAD_FURNI_ICON:
          this.handleObjectFurniIconAssetEvent(e, t);
          break;
        case RoomObjectFurnitureActionEvent.CURSOR_REQUEST_ARROW:
        case RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON:
          this.handleRoomActionMouseRequestEvent(e, t);
          break;
        case RoomObjectPlaySoundIdEvent.PLAY_SOUND:
        case RoomObjectPlaySoundIdEvent.PLAY_SOUND_AT_PITCH:
          this.handleRoomObjectPlaySoundEvent(e, t);
          break;
        case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED:
        case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED:
        case RoomObjectSamplePlaybackEvent.PLAY_SAMPLE:
          this.handleRoomObjectSamplePlaybackEvent(e, t);
          break;
        case RoomObjectHSLColorEnableEvent.ROOM_BACKGROUND_COLOR:
          this.handleRoomObjectHSLColorEnableEvent(e, t);
          break;
        case RoomObjectDataRequestEvent.CURRENT_USER_ID:
        case RoomObjectDataRequestEvent.URL_PREFIX:
          this.handleRoomObjectDataRequestEvent(e, t);
          break;
        default:
          break;
      }
    }
  }
  handleRoomObjectMouseEvent(e, t) {
    switch (
      (e instanceof RoomObjectTileMouseEvent && this.roomEngine?.areaSelectionManager?.handleTileMouseEvent(e), e.type)
    ) {
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK:
        this.handleRoomObjectMouseClick(e, t);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE:
        this.handleRoomObjectMouseMove(e, t);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN:
        this.handleRoomObjectMouseDown(e, t);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_ENTER:
        this.handleRoomObjectMouseEnter(e, t);
        break;
      case RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_LEAVE:
        this.handleRoomObjectMouseLeave(e, t);
        break;
    }
  }
  clickRoomObject(e, t) {
    if (e.altKey || e.ctrlKey || e.shiftKey || this._roomEngine?.connection == null) return;
    let r = e.objectId;
    let a = e.objectType ?? "";
    let s = this._roomEngine.getRoomObjectCategory(a);
    if (s === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      this._roomEngine.connection.send(new ClickFurniMessageComposer(r));
    } else {
      if (s === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
        this._roomEngine.connection.send(new ClickFurniMessageComposer(-r));
      } else {
        if (s === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this._roomEngine.connection.send(new ClickCharacterComposer(r));
        }
      }
    }
  }
  handleRoomObjectMouseClick(e, t) {
    if (e == null || this._roomEngine == null) return;
    this.clickRoomObject(e, t);
    let r = false;
    let a = RoomObjectOperationEnum.OBJECT_UNDEFINED;
    let s = this.getSelectedObjectData(t);
    if (s != null) {
      a = s.operation;
    }
    if (this.isWhereYouClickWhereYouGo() && (a == null || a === RoomObjectOperationEnum.OBJECT_UNDEFINED)) {
      r = this.handleMoveTargetFurni(t, e);
    }
    let o = e.objectId;
    let d = e.objectType ?? "";
    let c = this._roomEngine.getRoomObjectCategory(d);
    let f = e.eventId;
    let l = e instanceof RoomObjectTileMouseEvent ? e : null;
    let b = e instanceof RoomObjectWallMouseEvent ? e : null;
    let _ = false;
    let u = this._roomEngine.events;
    switch (a) {
      case RoomObjectOperationEnum.OBJECT_MOVE:
        if (c === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          if (s != null) {
            this.modifyRoomObject(t, s.id, s.category, RoomObjectOperationEnum.OBJECT_MOVE_TO);
          }
        } else {
          if (c === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            if (s != null && (d === RoomObjectUserTypes.MONSTERPLANT || d === RoomObjectUserTypes.RENTABLE_BOT)) {
              this.modifyRoomObject(t, s.id, s.category, RoomObjectOperationEnum.OBJECT_MOVE_TO);
            }
            if (f != null) {
              this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM, FlashMouseEvent.CLICK, f);
            }
            this.placeObjectOnUser(t, o, c);
          }
        }
        _ = true;
        if (o !== -1) {
          this.setSelectedObject(t, o, c, e.altKey || e.ctrlKey || e.shiftKey);
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PLACE:
        if (c === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) this.placeObject(t, l != null, b != null);
        else if (c === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
          switch (d) {
            case RoomObjectUserTypes.MONSTERPLANT:
            case RoomObjectUserTypes.RENTABLE_BOT:
              this.placeObject(t, l != null, b != null);
              break;
            default:
              if (f != null) {
                this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM, FlashMouseEvent.CLICK, f);
              }
              this.placeObjectOnUser(t, o, c);
              break;
          }
        break;
      case RoomObjectOperationEnum.OBJECT_UNDEFINED: {
        if (c === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          if (l != null && !r) {
            this.handleClickOnTile(t, l);
          }
        } else {
          let p =
            !e.ctrlKey &&
            !e.altKey &&
            e.shiftKey &&
            c === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
            (d === RoomObjectUserTypes.RENTABLE_BOT || d === RoomObjectUserTypes.MONSTERPLANT);
          let m = false;
          if (p) {
            m = this.modifyRoomObject(t, o, c, RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE);
          }
          if (!m && (!this.roomEngine?.isAreaSelectionMode() || c === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)) {
            this.setSelectedObject(t, o, c, e.altKey || e.ctrlKey || e.shiftKey);
          } else {
            if (!m) {
              this.deselectObject(t);
              u?.dispatchEvent?.(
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
          if (c === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            if (e.ctrlKey && !e.altKey && !e.shiftKey && d === RoomObjectUserTypes.RENTABLE_BOT) {
              this.modifyRoomObject(t, o, c, RoomObjectOperationEnum.OBJECT_PICKUP_BOT);
            } else {
              if (p) {
                if (!m) {
                  this.modifyRoomObject(t, o, c, RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE);
                }
              } else {
                if (e.ctrlKey && !e.altKey && !e.shiftKey && d === RoomObjectUserTypes.MONSTERPLANT) {
                  this.modifyRoomObject(t, o, c, RoomObjectOperationEnum.OBJECT_PICKUP_PET);
                } else {
                  this.handleClickOnAvatar(o, e);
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
              (c === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
                c === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) &&
              (e.altKey || e.ctrlKey || e.shiftKey) &&
              !this._roomEngine.isGameMode
            ) {
              if (!e.ctrlKey && !e.altKey && e.shiftKey) {
                if (c === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
                  u?.dispatchEvent?.(new RoomEngineObjectEvent(RoomEngineObjectEvent.REQUEST_ROTATE, t, o, c));
                }
              } else {
                if (e.ctrlKey && !e.altKey && !e.shiftKey) {
                  u?.dispatchEvent?.(new RoomEngineObjectEvent(RoomEngineObjectEvent.REQUEST_PICKUP, t, o, c));
                }
              }
              if (this._roomEngine.getActiveRoomIsPlayingGame()) {
                v = true;
              } else {
                r = true;
              }
            }
          }
          if (f != null) {
            if (r) {
              this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM, FlashMouseEvent.CLICK, f);
            }
            if (v) {
              this.setMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED, FlashMouseEvent.CLICK, f);
            }
          }
        }
        break;
      }
    }
    if (c === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
      let p = this.getMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED, FlashMouseEvent.CLICK);
      let m = this.getMouseEventId(RoomObjectCategoryEnum.OBJECT_CATEGORY_USER, FlashMouseEvent.CLICK);
      if (p !== f && m !== f && !_) {
        this.deselectObject(t);
        u?.dispatchEvent?.(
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
      let r = this.getSelectedObjectData(e);
      if (r == null) return;
      let a = r.operation;
      if (a !== RoomObjectOperationEnum.OBJECT_MOVE && a !== RoomObjectOperationEnum.OBJECT_PLACE) return;
    }
    this.handleRoomObjectMouseMove(this._moveMouseEventCache, e);
  }
  handleRoomObjectMouseMove(e, t) {
    if (e == null || this._roomEngine == null) return;
    this._moveMouseEventCache = e;
    let r = RoomObjectOperationEnum.OBJECT_UNDEFINED;
    let a = this.getSelectedObjectData(t);
    if (a != null) {
      r = a.operation;
    }
    let s = e.objectType ?? "";
    let o = this._roomEngine.getRoomObjectCategory(s);
    let d = this._roomEngine.getTileCursor(t);
    if (d?.getEventHandler() != null) {
      let c = null;
      if (e instanceof RoomObjectTileMouseEvent) {
        c = this.handleMouseOverTile(e, t);
      } else {
        if (e.object != null && e.object.getId() !== -1) {
          if (this.isWhereYouClickWhereYouGo()) {
            c = this.handleMouseOverObject(o, t, e);
          }
        } else {
          c = new RoomObjectTileCursorUpdateMessage(null, 0, false, e.eventId);
        }
      }
      let f = d.getEventHandler();
      f?.processUpdateMessage(c);
    }
    switch (r) {
      case RoomObjectOperationEnum.OBJECT_MOVE:
        if (o === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          this.handleObjectMove(e, t);
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PLACE:
        if (o === RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM) {
          this.handleObjectPlace(e, t);
        }
        break;
    }
  }
  handleMouseOverTile(e, t) {
    if (this.isWhereYouClickWhereYouGo())
      return new RoomObjectTileCursorUpdateMessage(
        new Vector3d(e.tileXAsInt, e.tileYAsInt, e.tileZAsInt),
        0,
        true,
        e.eventId,
      );
    if (this._roomEngine?.getTileCursor(t)?.getEventHandler() == null || this._roomEngine == null) return null;
    let a = e.tileXAsInt;
    let s = e.tileYAsInt;
    let o = e.tileZAsInt;
    let d = this._roomEngine.getTileObjectMap(t);
    if (d == null) return null;
    let c = d.getObjectIntTile(a, s);
    let f = this._roomEngine.getFurniStackingHeightMap(t);
    if (f == null) return null;
    if (
      c?.getModel() != null &&
      (c.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_IS_VARIABLE_HEIGHT) ?? 0) > 0
    ) {
      let l = f.getTileHeight(a, s);
      let b = this._roomEngine.getLegacyGeometry(t)?.getTileHeight(a, s) ?? 0;
      return new RoomObjectTileCursorUpdateMessage(new Vector3d(a, s, o), l - b, true, e.eventId);
    }
    return new RoomObjectTileCursorUpdateMessage(new Vector3d(a, s, o), 0, true, e.eventId);
  }
  handleMouseOverObject(e, t, r) {
    if (this._roomEngine == null || e !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) return null;
    let a = this._roomEngine.getRoomObject(t, r.objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    if (a == null) return null;
    let s = this.getActiveSurfaceLocation(a, r);
    return s == null || this._roomEngine.getFurniStackingHeightMap(t) == null
      ? null
      : new RoomObjectTileCursorUpdateMessage(new Vector3d(s.x, s.y, a.getLocation()?.z ?? 0), s.z, true, r.eventId);
  }
  handleRoomObjectMouseEnter(e, t) {
    if (this._roomEngine == null) return;
    let r = e.objectType ?? "";
    let a = e.objectId;
    if (this._roomEngine.getRoomObjectCategory(r) === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      this.handleMouseEnterAvatar(a, e, t);
    }
    this._roomEngine.events.dispatchEvent?.(
      new RoomEngineObjectEvent(
        RoomEngineObjectEvent.MOUSE_ENTER,
        t,
        e.objectId,
        this._roomEngine.getRoomObjectCategory(e.objectType ?? ""),
      ),
    );
  }
  handleRoomObjectMouseLeave(e, t) {
    if (this._roomEngine == null) return;
    let r = e.objectType ?? "";
    if (this._roomEngine.getRoomObjectCategory(r) === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      let s = this._roomEngine.getTileCursor(t);
      if (s?.getEventHandler() != null) {
        let o = new RoomObjectDataUpdateMessage(0, new LegacyStuffData());
        let d = s.getEventHandler();
        d?.processUpdateMessage(o);
      }
    }
    this._roomEngine.events.dispatchEvent?.(
      new RoomEngineObjectEvent(
        RoomEngineObjectEvent.MOUSE_LEAVE,
        t,
        e.objectId,
        this._roomEngine.getRoomObjectCategory(e.objectType ?? ""),
      ),
    );
  }
  handleRoomObjectMouseDown(e, t) {
    if (e == null || e instanceof RoomObjectTileMouseEvent) return;
    let r = RoomObjectOperationEnum.OBJECT_UNDEFINED;
    let a = this.getSelectedObjectData(t);
    if (a != null) {
      r = a.operation;
    }
    let s = e.objectId;
    let o = e.objectType ?? "";
    let d = this._roomEngine?.getRoomObjectCategory(o) ?? RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    if (
      r === RoomObjectOperationEnum.OBJECT_UNDEFINED &&
      (d === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
        d === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM ||
        o === RoomObjectUserTypes.MONSTERPLANT ||
        o === RoomObjectUserTypes.RENTABLE_BOT) &&
      ((e.altKey && !e.ctrlKey && !e.shiftKey) || this.decorateModeMove(e)) &&
      !this._roomEngine?.isGameMode
    ) {
      this._roomEngine?.events.dispatchEvent?.(new RoomEngineObjectEvent(RoomEngineObjectEvent.REQUEST_MOVE, t, s, d));
    }
  }
  decorateModeMove(e) {
    return !!this._roomEngine?.isDecorateMode && !(e.ctrlKey || e.shiftKey);
  }
  handleObjectMove(e, t) {
    if (e == null || this._roomEngine == null || this._roomEngine.events == null) return;
    let r = this.getSelectedObjectData(t);
    if (r == null) return;
    let a = this._roomEngine.getRoomObject(t, r.id, r.category);
    if (a == null) return;
    let s = true;
    if (
      r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
      r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER
    ) {
      let o = this._roomEngine.getFurniStackingHeightMap(t);
      let d = e instanceof RoomObjectTileMouseEvent ? e : null;
      if (!(d != null && this.handleFurnitureMove(a, r, d.tileX + 0.5, d.tileY + 0.5, o))) {
        this.handleFurnitureMove(a, r, r.loc?.x ?? 0, r.loc?.y ?? 0, o);
        s = false;
      }
    } else if (r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      s = false;
      let o = e instanceof RoomObjectWallMouseEvent ? e : null;
      if (
        o != null &&
        this.handleWallItemMove(a, r, o.wallLocation, o.wallWidth, o.wallHeight, o.x, o.y, o.direction)
      ) {
        s = true;
      }
      if (!s) {
        if (r.loc != null) {
          a.setLocation(r.loc);
        }
        if (r.dir != null) {
          a.setDirection(r.dir);
        }
      }
      this._roomEngine.updateObjectRoomWindow(t, r.id, s);
    }
    if (s) {
      this.setObjectAlphaMultiplier(a, 0.5);
      this._roomEngine.setObjectMoverIconSpriteVisible(false);
    } else {
      this.setObjectAlphaMultiplier(a, 0);
      this._roomEngine.setObjectMoverIconSpriteVisible(true);
    }
  }
  handleObjectPlace(e, t) {
    if (e == null || this._roomEngine == null || this._roomEngine.events == null) return;
    let r = this.getSelectedObjectData(t);
    if (r == null) return;
    let a = this._roomEngine.getRoomObject(t, r.id, r.category);
    let s = e instanceof RoomObjectTileMouseEvent ? e : null;
    let o = e instanceof RoomObjectWallMouseEvent ? e : null;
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
        let l = this._roomEngine.getRoomObject(t, r.id, r.category)?.getModel();
        if (l != null && r.posture != null) {
          l.setString(RoomObjectVariableEnum.AVATAR_POSTURE, r.posture);
        }
      }
      a = this._roomEngine.getRoomObject(t, r.id, r.category);
      if (a != null && r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
        let f = a.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS);
        if (f != null && f.length > 0) {
          let l = f[0];
          let b = Math.trunc(r.dir?.x ?? 0);
          if (f.indexOf(b) >= 0) {
            l = b;
          }
          let _ = new Vector3d(l);
          a.setDirection(_);
          this.updateSelectedObjectData(
            t,
            r.id,
            r.category,
            r.loc ?? new Vector3d(),
            _,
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
    let c = this._roomEngine.getFurniStackingHeightMap(t);
    if (r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      if (!(s != null && this.handleFurnitureMove(a, r, s.tileX + 0.5, s.tileY + 0.5, c))) {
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
  handleMoveTargetFurni(e, t) {
    if (this._roomEngine == null) return false;
    let r = this._roomEngine.getRoomObject(e, t.objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    let a = this.getActiveSurfaceLocation(r, t);
    return a != null && !this.roomEngine?.isMoveBlocked() ? (this.walkTo(a.x, a.y), true) : false;
  }
  getActiveSurfaceLocation(e, t) {
    if (e == null || t == null || this._roomEngine?.sessionDataManager == null) return null;
    let r = this._roomEngine.sessionDataManager.getFloorItemDataByName(e.getType());
    if (r == null || !(r.canStandOn || r.canSitOn || r.canLayOn)) return null;
    let a = e.getModel();
    if (a == null) return null;
    let s = Math.trunc(e.getLocation()?.x ?? 0);
    let o = Math.trunc(e.getLocation()?.y ?? 0);
    let d = Math.trunc(a.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X));
    let c = Math.trunc(a.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y));
    let f = a.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z);
    let l = Math.trunc(e.getDirection()?.x ?? 0);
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
    let b = this._roomEngine.getActiveRoomActiveCanvas();
    if (b?.geometry == null) return null;
    let _ = b.geometry.scale;
    let u = r.canSitOn;
    let p = u ? 0.5 : 0;
    let m = (_ / 2 + t.spriteOffsetX + t.localX) / (_ / 4);
    let v = (t.spriteOffsetY + t.localY + ((f - p) * _) / 2) / (_ / 4);
    let w = (m + 2 * v) / 4;
    let I = (m - 2 * v) / 4;
    let C = Math.floor(s + w);
    let W = Math.floor(o - I + 1);
    let T = false;
    if (C < s || C >= s + d || W < o || W >= o + c) {
      T = true;
    }
    let k = u ? f - 0.5 : f;
    return T ? null : new Vector3d(C, W, k);
  }
  handleObjectStateChange(e, t) {
    if (e != null) {
      this.changeObjectState(t, e.objectId, e.objectType ?? "", e.param, false);
    }
  }
  handleObjectRandomStateChange(e, t) {
    if (e != null) {
      this.changeObjectState(t, e.objectId, e.objectType ?? "", e.param, true);
    }
  }
  handleObjectWidgetRequestEvent(e, t) {
    if (this._roomEngine == null || e == null) return;
    let r = e.objectId;
    let a = e.objectType ?? "";
    let s = this._roomEngine.getRoomObjectCategory(a);
    let o = this._roomEngine.events;
    let c = e.object?.getEventHandler();
    switch (e.type) {
      case RoomObjectWidgetRequestEvent.OPEN_WIDGET:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, t, r, s, c?.widget ?? null),
        );
        break;
      case RoomObjectWidgetRequestEvent.CLOSE_WIDGET:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET, t, r, s, c?.widget ?? null),
        );
        break;
      case RoomObjectWidgetRequestEvent.OPEN_FURNI_CONTEXT_MENU:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_OPEN_FURNI_CONTEXT_MENU,
            t,
            r,
            s,
            c?.contextMenu ?? null,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.CLOSE_FURNI_CONTEXT_MENU:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_CLOSE_FURNI_CONTEXT_MENU, t, r, s),
        );
        break;
      case RoomObjectWidgetRequestEvent.PLACEHOLDER:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_PLACEHOLDER, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.CREDITFURNI:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_CREDITFURNI, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.STICKIE:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_STICKIE, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.PRESENT:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_PRESENT, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.TROPHY:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_TROPHY, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.TEASER:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_TEASER, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.ECOTRONBOX:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_ECOTRONBOX, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.DIMMER:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_DIMMER, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.REMOVE_DIMMER:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REMOVE_DIMMER, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.CLOTHING_CHANGE:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_CLOTHING_CHANGE, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.PLAYLIST_EDITOR:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_PLAYLIST_EDITOR, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.MANNEQUIN:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_MANNEQUIN, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.PET_PRODUCT_MENU:
        o.dispatchEvent?.(new RoomEngineUseProductEvent(RoomEngineUseProductEvent.USE_PRODUCT_FROM_ROOM, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.GUILD_FURNI_CONTEXT_MENU: {
        let f = Math.trunc(
          e.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_GUILD_ID) ?? 0,
        );
        this._roomEngine.connection?.send?.(new GetGuildFurniContextMenuInfoMessageComposer(e.objectId, f));
        break;
      }
      case RoomObjectWidgetRequestEvent.MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG,
            t,
            r,
            s,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(
            RoomEngineToWidgetEvent.REQUEST_PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG,
            t,
            r,
            s,
          ),
        );
        break;
      case RoomObjectWidgetRequestEvent.BACKGROUND_COLOR:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_BACKGROUND_COLOR, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.HIDE_AREA:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_AREA_HIDE, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.MYSTERYBOX_OPEN_DIALOG:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_MYSTERYBOX_OPEN_DIALOG, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.EFFECTBOX_OPEN_DIALOG:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_EFFECTBOX_OPEN_DIALOG, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.MYSTERYTROPHY_OPEN_DIALOG:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_MYSTERYTROPHY_OPEN_DIALOG, t, r, s),
        );
        break;
      case RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_OPEN:
        this._roomEngine.connection?.send?.(new GetResolutionAchievementsMessageComposer(e.objectId, 0));
        break;
      case RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_ENGRAVING:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_ENGRAVING, t, r, s),
        );
        break;
      case RoomObjectWidgetRequestEvent.ACHIEVEMENT_RESOLUTION_FAILED:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_ACHIEVEMENT_RESOLUTION_FAILED, t, r, s),
        );
        break;
      case RoomObjectWidgetRequestEvent.FRIEND_FURNITURE_CONFIRM:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_CONFIRM, t, r, s),
        );
        break;
      case RoomObjectWidgetRequestEvent.FRIEND_FURNITURE_ENGRAVING:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_FRIEND_FURNITURE_ENGRAVING, t, r, s),
        );
        break;
      case RoomObjectWidgetRequestEvent.BADGE_DISPLAY_ENGRAVING:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_BADGE_DISPLAY_ENGRAVING, t, r, s),
        );
        break;
      case RoomObjectWidgetRequestEvent.HIGH_SCORE_DISPLAY:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_HIGH_SCORE_DISPLAY, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.HIDE_HIGH_SCORE_DISPLAY:
        o.dispatchEvent?.(
          new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_HIDE_HIGH_SCORE_DISPLAY, t, r, s),
        );
        break;
      case RoomObjectWidgetRequestEvent.INTERNAL_LINK:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_INTERNAL_LINK, t, r, s));
        break;
      case RoomObjectWidgetRequestEvent.ROOM_LINK:
        o.dispatchEvent?.(new RoomEngineToWidgetEvent(RoomEngineToWidgetEvent.REQUEST_ROOM_LINK, t, r, s));
        break;
    }
  }
  handleObjectRoomAdEvent(e, t) {
    if (this._roomEngine?.events == null || e == null) return;
    let r = e.objectId;
    let a = e.objectType ?? "";
    let s = this._roomEngine.getRoomObjectCategory(a);
    let o = e;
    let d = null;
    switch (e.type) {
      case RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK:
        this._roomEngine.events.dispatchEvent?.(e);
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
          let c = o.clickUrl;
          let f = "CATALOG_PAGE:";
          if (c != null && c.indexOf(f) === 0) {
            let l = c.substring(f.length);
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
          this._roomEngine.requestRoomAdImage(t, r, s, o.imageUrl, o.clickUrl);
        }
        break;
    }
    if (d != null) {
      this._roomEngine.events.dispatchEvent?.(new RoomEngineObjectEvent(d, t, r, s));
    }
  }
  handleObjectActionEvent(e, t) {
    if (e != null) {
      this.useObject(t, e.objectId, e.objectType ?? "", e.type);
    }
  }
  handleObjectSoundMachineEvent(e, t) {
    if (e == null || this._roomEngine == null) return;
    let r = this._roomEngine.getRoomObjectCategory(e.objectType ?? "");
    let a = this.getSelectedObjectData(t);
    if (!(a != null && a.category === r && a.id === e.objectId && a.operation === RoomObjectOperationEnum.OBJECT_PLACE))
      switch (e.type) {
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_INIT:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(RoomEngineSoundMachineEvent.SOUND_MACHINE_INIT, t, e.objectId, r),
          );
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_START:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(RoomEngineSoundMachineEvent.SOUND_MACHINE_SWITCHED_ON, t, e.objectId, r),
          );
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_STOP:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(RoomEngineSoundMachineEvent.SOUND_MACHINE_SWITCHED_OFF, t, e.objectId, r),
          );
          break;
        case RoomObjectFurnitureActionEvent.SOUND_MACHINE_DISPOSE:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(RoomEngineSoundMachineEvent.SOUND_MACHINE_DISPOSE, t, e.objectId, r),
          );
          break;
      }
  }
  handleObjectJukeboxEvent(e, t) {
    if (e == null || this._roomEngine == null) return;
    let r = this._roomEngine.getRoomObjectCategory(e.objectType ?? "");
    let a = this.getSelectedObjectData(t);
    if (!(a != null && a.category === r && a.id === e.objectId && a.operation === RoomObjectOperationEnum.OBJECT_PLACE))
      switch (e.type) {
        case RoomObjectFurnitureActionEvent.JUKEBOX_INIT:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(RoomEngineSoundMachineEvent.JUKEBOX_INIT, t, e.objectId, r),
          );
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_START:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(RoomEngineSoundMachineEvent.JUKEBOX_SWITCHED_ON, t, e.objectId, r),
          );
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_MACHINE_STOP:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(RoomEngineSoundMachineEvent.JUKEBOX_SWITCHED_OFF, t, e.objectId, r),
          );
          break;
        case RoomObjectFurnitureActionEvent.JUKEBOX_DISPOSE:
          this._roomEngine.events.dispatchEvent?.(
            new RoomEngineSoundMachineEvent(RoomEngineSoundMachineEvent.JUKEBOX_DISPOSE, t, e.objectId, r),
          );
          break;
      }
  }
  handleObjectGroupBadgeEvent(e, t) {
    if (this._roomEngine?.events == null || e == null) return;
    let r = e.objectId;
    let a = e.objectType ?? "";
    let s = this._roomEngine.getRoomObjectCategory(a);
    if (e.type === RoomObjectBadgeAssetEvent.LOAD_BADGE) {
      let o = e;
      if (o != null) {
        this._roomEngine.requestBadgeImageAsset(t, r, s, o.badgeId, o.groupBadge);
      }
    }
  }
  handleObjectFurniIconAssetEvent(e, t) {
    if (this._roomEngine?.events == null || e == null) return;
    let r = e.objectId;
    let a = e.objectType ?? "";
    let s = this._roomEngine.getRoomObjectCategory(a);
    if (e.type === RoomObjectFurniIconAssetEvent.LOAD_FURNI_ICON) {
      let o = e;
      if (o != null) {
        this._roomEngine.requestFurniIconAsset(t, r, s, o.wallItem, o.typeId, o.extra);
      }
    }
  }
  handleObjectFloorHoleEvent(e, t) {
    if (!(e == null || this._roomEngine == null))
      switch (e.type) {
        case RoomObjectFloorHoleEvent.ADD_HOLE:
          this._roomEngine.addFloorHole(t, e.objectId);
          break;
        case RoomObjectFloorHoleEvent.REMOVE_HOLE:
          this._roomEngine.removeFloorHole(t, e.objectId);
          break;
      }
  }
  handleRoomActionMouseRequestEvent(e, t) {
    this._roomEngine?.requestMouseCursor(e.type, e.objectId, e.objectType ?? "");
  }
  handleObjectDimmerStateEvent(e, t) {
    if (
      !(e == null || this._roomEngine?.connection == null) &&
      e.type === RoomObjectDimmerStateUpdateEvent.DIMMER_STATE
    ) {
      let r = e;
      if (r != null) {
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineDimmerStateEvent(
            t,
            e.objectId,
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
  handleRoomObjectPlaySoundEvent(e, t) {
    if (e == null || this._roomEngine?.connection == null) return;
    let r = this._roomEngine.getRoomObjectCategory(e.objectType ?? "");
    switch (e.type) {
      case RoomObjectPlaySoundIdEvent.PLAY_SOUND:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectPlaySoundEvent(
            RoomEngineObjectPlaySoundEvent.PLAY_SOUND,
            t,
            e.objectId,
            r,
            e.soundId,
            e.pitch,
          ),
        );
        break;
      case RoomObjectPlaySoundIdEvent.PLAY_SOUND_AT_PITCH:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectPlaySoundEvent(
            RoomEngineObjectPlaySoundEvent.PLAY_SOUND_AT_PITCH,
            t,
            e.objectId,
            r,
            e.soundId,
            e.pitch,
          ),
        );
        break;
    }
  }
  handleRoomObjectSamplePlaybackEvent(e, t) {
    if (e == null || this._roomEngine?.connection == null) return;
    let r = this._roomEngine.getRoomObjectCategory(e.objectType ?? "");
    switch (e.type) {
      case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectSamplePlaybackEvent(
            RoomEngineObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED,
            t,
            e.objectId,
            r,
            e.sampleId,
            e.pitch,
          ),
        );
        break;
      case RoomObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectSamplePlaybackEvent(
            RoomEngineObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED,
            t,
            e.objectId,
            r,
            e.sampleId,
            e.pitch,
          ),
        );
        break;
      case RoomObjectSamplePlaybackEvent.PLAY_SAMPLE:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectSamplePlaybackEvent(
            RoomEngineObjectSamplePlaybackEvent.PLAY_SAMPLE,
            t,
            e.objectId,
            r,
            e.sampleId,
            e.pitch,
          ),
        );
        break;
      case RoomObjectSamplePlaybackEvent.CHANGE_PITCH:
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineObjectSamplePlaybackEvent(
            RoomEngineObjectSamplePlaybackEvent.CHANGE_PITCH,
            t,
            e.objectId,
            r,
            e.sampleId,
            e.pitch,
          ),
        );
        break;
    }
  }
  handleRoomObjectHSLColorEnableEvent(e, t) {
    if (!(e == null || this._roomEngine?.connection == null)) {
      if (e.type === RoomObjectHSLColorEnableEvent.ROOM_BACKGROUND_COLOR) {
        this._roomEngine.events.dispatchEvent?.(
          new RoomEngineHSLColorEnableEvent(
            RoomEngineHSLColorEnableEvent.ROOM_BACKGROUND_COLOR,
            t,
            e.enable,
            e.hue,
            e.saturation,
            e.lightness,
          ),
        );
      }
    }
  }
  handleRoomObjectDataRequestEvent(e, t) {
    if (this._roomEngine == null || e == null || e.object == null) return;
    let r = e.object.getModel();
    if (r != null)
      switch (e.type) {
        case RoomObjectDataRequestEvent.CURRENT_USER_ID:
          r.setNumber(RoomObjectVariableEnum.SESSION_CURRENT_USER_ID, this._roomEngine.sessionDataManager?.userId ?? 0);
          break;
        case RoomObjectDataRequestEvent.URL_PREFIX:
          r.setString(
            RoomObjectVariableEnum.SESSION_URL_PREFIX,
            this._roomEngine.configuration?.getProperty("url.prefix") ?? "",
          );
          break;
      }
  }
  handleSelectedObjectMove(e, t) {
    if (this._roomEngine == null) return;
    let r = e.objectId;
    let a = e.objectType ?? "";
    let s = this._roomEngine.getRoomObjectCategory(a);
    let o = this._roomEngine.getRoomObject(t, r, s);
    let d = this._roomEngine.getSelectionArrow(t);
    if (o != null && d?.getEventHandler() != null) {
      let c = o.getLocation();
      let f = new RoomObjectUpdateMessage(c ?? new Vector3d(), null);
      let l = d.getEventHandler();
      l?.processUpdateMessage(f);
    }
  }
  handleSelectedObjectRemove(e, t) {
    this.setSelectedAvatar(t, 0, false);
  }
  handleObjectSlide(e, t) {
    if (this._roomEngine == null) return;
    if (
      this._roomEngine.getRoomObjectCategory(e.objectType ?? "") === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
    ) {
      this._roomEngine.updateObjectRoomWindow(t, e.objectId);
    }
  }
  handleFurnitureMove(e, t, r, a, s) {
    if (e == null || t == null) return false;
    r = Math.trunc(r);
    a = Math.trunc(a);
    let o = new Vector3d();
    o.assign(e.getDirection());
    if (t.dir != null) {
      e.setDirection(t.dir);
    }
    let d = new Vector3d(r, a, 0);
    let c = new Vector3d();
    c.assign(e.getDirection());
    let f = this.validateFurnitureLocation(e, d, t.loc, t.dir, s);
    if (f == null) {
      c.x = this.getValidRoomObjectDirection(e, true);
      e.setDirection(c);
      f = this.validateFurnitureLocation(e, d, t.loc, t.dir, s);
    }
    return f == null ? (e.setDirection(o), false) : (e.setLocation(f), e.setDirection(c), true);
  }
  handleWallItemMove(e, t, r, a, s, o, d, c) {
    if (e == null || t == null) return false;
    let f = new Vector3d(c);
    let l = this.validateWallItemLocation(e, r, a, s, o, d, t);
    return l == null ? false : (e.setLocation(l), e.setDirection(f), true);
  }
  handleUserPlace(e, t, r, a) {
    t = Math.trunc(t);
    r = Math.trunc(r);
    return a == null || !a.isRoomTile(t, r) ? false : (e.setLocation(new Vector3d(t, r, a.getTileHeight(t, r))), true);
  }
  validateFurnitureDirection(e, t, r) {
    let a = e?.getModel();
    if (a == null || t == null) return false;
    let s = e.getDirection();
    let o = e.getLocation();
    if (s == null || o == null) return false;
    if (s.x % 180 === t.x % 180) return true;
    let { width: d, height: c } = getObjectTileSize(a);
    let f = d;
    let l = c;
    let b = 0;
    let _ = ((((t.x + 45) | 0) % 360) / 90) | 0;
    if (_ === 1 || _ === 3) {
      b = d;
      d = c;
      c = b;
    }
    _ = ((((s.x + 45) | 0) % 360) / 90) | 0;
    if (_ === 1 || _ === 3) {
      b = f;
      f = l;
      l = b;
    }
    if (r != null && o != null) {
      let u = Math.trunc(o.x);
      let p = Math.trunc(o.y);
      let m = (a.getNumber(RoomObjectVariableEnum.FURNITURE_ALWAYS_STACKABLE) ?? 0) === 1;
      return r.validateLocation(u, p, d, c, u, p, f, l, m, o.z);
    }
    return false;
  }
  validateFurnitureLocation(e, t, r, a, s) {
    let o = e?.getModel();
    if (o == null || t == null || r == null || a == null) return null;
    let d = e.getDirection();
    if (d == null) return null;
    if (t.x === r.x && t.y === r.y && d.x === a.x) {
      let v = new Vector3d();
      v.assign(r);
      return v;
    }
    let { width: c, height: f } = getObjectTileSize(o);
    let l = Math.trunc(r.x);
    let b = Math.trunc(r.y);
    let _ = c;
    let u = f;
    let p = 0;
    let m = ((((d.x + 45) | 0) % 360) / 90) | 0;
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
    if (s != null) {
      let v = Math.trunc(t.x);
      let w = Math.trunc(t.y);
      let I = (e.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_ALWAYS_STACKABLE) ?? 0) === 1;
      if (s.validateLocation(v, w, c, f, l, b, _, u, I)) return new Vector3d(t.x, t.y, s.getTileHeight(v, w));
    }
    return null;
  }
  validateWallItemLocation(e, t, r, a, s, o, d) {
    if (e?.getModel() == null || t == null || r == null || a == null || d == null) return null;
    let c = e.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X) ?? 0;
    let f = e.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z) ?? 0;
    let l = e.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_CENTER_Z) ?? 0;
    if (s < c / 2 || s > r.length - c / 2 || o < l || o > a.length - (f - l)) {
      if (s < c / 2 && s <= r.length - c / 2) {
        s = c / 2;
      } else {
        if (s >= c / 2 && s > r.length - c / 2) {
          s = r.length - c / 2;
        }
      }
      if (o < l && o <= a.length - (f - l)) {
        o = l;
      } else {
        if (o >= l && o > a.length - (f - l)) {
          o = a.length - (f - l);
        }
      }
    }
    if (s < c / 2 || s > r.length - c / 2 || o < l || o > a.length - (f - l)) return null;
    let b = Vector3d.sum(Vector3d.product(r, s / r.length), Vector3d.product(a, o / a.length));
    b = Vector3d.sum(t, b);
    return b;
  }
  setObjectAlphaMultiplier(e, t) {
    if (e?.getModelController() == null) return;
    let r =
      e.getType() === RoomObjectUserTypes.RENTABLE_BOT || e.getType() === RoomObjectUserTypes.USER
        ? RoomObjectVariableEnum.AVATAR_ALPHA_MULTIPLIER
        : RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER;
    e.getModelController()?.setNumber(r, t);
  }
  setSelectedAvatar(e, t, r) {
    if (this._roomEngine == null) return;
    let a = RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
    let s = this._roomEngine.getRoomObject(e, this._selectedAvatarId, a);
    if (s?.getEventHandler() != null) {
      let c = s.getEventHandler();
      c?.processUpdateMessage(new RoomObjectAvatarSelectedMessage(false));
      this._selectedAvatarId = -1;
    }
    let o = false;
    if (r && ((s = this._roomEngine.getRoomObject(e, t, a)), s?.getEventHandler() != null)) {
      let c = s.getEventHandler();
      c?.processUpdateMessage(new RoomObjectAvatarSelectedMessage(true));
      o = true;
      this._selectedAvatarId = t;
      if (!this._roomEngine.roomEvents?.enabledAchievements?.())
        try {
          this._roomEngine.connection?.send?.(
            new LookToMessageComposer(s.getLocation()?.x ?? 0, s.getLocation()?.y ?? 0),
          );
        } catch {}
    }
    let d = this._roomEngine.getSelectionArrow(e);
    if (d?.getEventHandler() != null)
      if (o && !this._roomEngine.getActiveRoomIsPlayingGame()) {
        let c = d.getEventHandler();
        c?.processUpdateMessage(new RoomObjectVisibilityUpdateMessage(RoomObjectVisibilityUpdateMessage.ENABLED));
      } else {
        let c = d.getEventHandler();
        c?.processUpdateMessage(new RoomObjectVisibilityUpdateMessage(RoomObjectVisibilityUpdateMessage.DISABLED));
      }
  }
  getSelectedAvatarId() {
    return this._selectedAvatarId;
  }
  getValidRoomObjectDirection(e, t) {
    if (e?.getModel() == null) return 0;
    let r = null;
    let a = e.getType();
    if (a === RoomObjectUserTypes.MONSTERPLANT) {
      r = e.getModel()?.getNumberArray(RoomObjectVariableEnum.PET_ALLOWED_DIRECTIONS) ?? null;
    } else {
      if (a === RoomObjectUserTypes.RENTABLE_BOT) {
        r = RoomObjectEventHandler.USER_ALLOWED_DIRECTIONS;
      } else {
        r = e.getModel()?.getNumberArray(RoomObjectVariableEnum.FURNITURE_ALLOWED_DIRECTIONS) ?? null;
      }
    }
    let s = Math.trunc(e.getDirection()?.x ?? 0);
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
    let r = this.getSelectedObjectData(e);
    if (
      r == null ||
      this._roomEngine == null ||
      r.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
      (r.operation !== RoomObjectOperationEnum.OBJECT_MOVE && r.operation !== RoomObjectOperationEnum.OBJECT_PLACE)
    )
      return false;
    let a = this._roomEngine.getRoomObject(e, r.id, r.category);
    if (a == null) return false;
    let s = this.getValidRoomObjectDirection(a, t);
    if (s === (a.getDirection()?.x ?? 0)) return false;
    let o = new Vector3d(s);
    return this.validateFurnitureDirection(a, o, this._roomEngine.getFurniStackingHeightMap(e))
      ? (a.setDirection(o),
        this.updateSelectedObjectData(
          e,
          r.id,
          r.category,
          a.getLocation() ?? new Vector3d(),
          o,
          r.operation,
          r.typeId,
          r.instanceData,
          r.stuffData,
          r.state,
          r.animFrame,
          r.posture,
        ),
        this.recalibrateMovements(e, false),
        true)
      : false;
  }
  sendMoveUserObjectMessage(e, t, r, a, s, o) {
    if (this._roomEngine?.connection == null || t == null) return false;
    if (t.getType() === RoomObjectUserTypes.RENTABLE_BOT) {
      this._roomEngine.connection.send(new MoveEntityInFlatMessageComposer(r, a, s, o));
      return true;
    }
    if (t.getType() === RoomObjectUserTypes.MONSTERPLANT && e != null) {
      let d = e.userDataManager?.getUserDataByIndex?.(r) ?? null;
      if (d != null) {
        this._roomEngine.connection.send(new MovePetMessageComposer(d.webID, a, s, o));
        return true;
      }
    }
    return false;
  }
  modifyRoomObjectData(e, t, r, a, s) {
    if (this._roomEngine == null || this._roomEngine.getRoomObject(e, t, r) == null) return false;
    switch (a) {
      case RoomObjectOperationEnum.OBJECT_SAVE_STUFF_DATA:
        this._roomEngine.connection?.send?.(new SetObjectDataMessageComposer(t, s));
        break;
      default:
        break;
    }
    return true;
  }
  modifyRoomObject(e, t, r, a) {
    if (this._roomEngine == null) return false;
    let s = this._roomEngine.getRoomObject(e, t, r);
    if (s == null) return false;
    let o = 0;
    let d = 0;
    let c = 0;
    let f = true;
    let l = false;
    let b = this._roomEngine.roomSessionManager?.getSession(e) ?? null;
    let _ = null;
    if (b != null && !this._roomEngine.activeRoomHasFreeFurniMovementsMode && b.playTestMode) return false;
    switch (a) {
      case RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE:
      case RoomObjectOperationEnum.OBJECT_ROTATE_NEGATIVE:
        if (this._roomEngine.connection != null) {
          c = this.getValidRoomObjectDirection(s, a !== RoomObjectOperationEnum.OBJECT_ROTATE_NEGATIVE);
          o = Math.trunc(s.getLocation()?.x ?? 0);
          d = Math.trunc(s.getLocation()?.y ?? 0);
          if (this.validateFurnitureDirection(s, new Vector3d(c), this._roomEngine.getFurniStackingHeightMap(e))) {
            c = Math.trunc(c / 45);
            if (s.getType() === RoomObjectUserTypes.MONSTERPLANT || s.getType() === RoomObjectUserTypes.RENTABLE_BOT) {
              l = this.sendMoveUserObjectMessage(b, s, t, o, d, c);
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
        if (this._roomEngine.connection != null && b != null) {
          _ = b.userDataManager?.getUserDataByIndex?.(t) ?? null;
          if (_ != null) {
            b.pickUpPet?.(_.webID);
            l = true;
          }
        }
        break;
      case RoomObjectOperationEnum.OBJECT_PICKUP_BOT:
        if (this._roomEngine.connection != null && b != null) {
          _ = b.userDataManager?.getUserDataByIndex?.(t) ?? null;
          if (_ != null) {
            this._roomEngine.connection.send(new RemoveBotFromFlatMessageComposer(_.webID));
            l = true;
          }
        }
        break;
      case RoomObjectOperationEnum.OBJECT_MOVE:
        f = false;
        this.setObjectAlphaMultiplier(s, 0.5);
        this.setSelectedObjectData(
          e,
          s.getId(),
          r,
          s.getLocation() ?? new Vector3d(),
          s.getDirection() ?? new Vector3d(),
          a,
        );
        this._roomEngine.setObjectMoverIconSprite(s.getId(), r, true);
        this._roomEngine.setObjectMoverIconSpriteVisible(false);
        l = true;
        break;
      case RoomObjectOperationEnum.OBJECT_MOVE_TO: {
        let u = this.getSelectedObjectData(e);
        if (u == null) return false;
        this.updateSelectedObjectData(
          e,
          u.id,
          u.category,
          u.loc ?? new Vector3d(),
          u.dir ?? new Vector3d(),
          RoomObjectOperationEnum.OBJECT_MOVE_TO,
          u.typeId,
          u.instanceData,
          u.stuffData,
          u.state,
          u.animFrame,
          u.posture,
        );
        this.setObjectAlphaMultiplier(s, 1);
        this._roomEngine.removeObjectMoverIconSprite();
        if (this._roomEngine.connection != null) {
          if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
            c = Math.trunc(s.getDirection()?.x ?? 0) % 360;
            o = Math.trunc(s.getLocation()?.x ?? 0);
            d = Math.trunc(s.getLocation()?.y ?? 0);
            c = Math.trunc(c / 45);
            b?.trackEventLogOncePerSession?.("Tutorial", "interaction", "furniture.move");
            this._roomEngine.connection.send(new MoveObjectMessageComposer(t, o, d, c));
            l = true;
          } else if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
            c = Math.trunc(s.getDirection()?.x ?? 0) % 360;
            o = Math.trunc(s.getLocation()?.x ?? 0);
            d = Math.trunc(s.getLocation()?.y ?? 0);
            c = Math.trunc(c / 45);
            l = this.sendMoveUserObjectMessage(b, s, t, o, d, c);
          } else if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
            c = Math.trunc(s.getDirection()?.x ?? 0) % 360;
            let m = this._roomEngine.getLegacyGeometry(e)?.getOldLocationString(s.getLocation(), c) ?? null;
            if (m != null) {
              b?.trackEventLogOncePerSession?.("Tutorial", "interaction", "furniture.move");
              this._roomEngine.connection.send(
                new MoveWallItemMessageComposer(t, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM, m),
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
    let a = this.getSelectedObjectData(e);
    if (!(a == null || this._roomEngine == null || this._roomEngine.getRoomObject(e, t, r) == null)) {
      this._roomEngine.events.dispatchEvent?.(
        new RoomEngineObjectPlacedOnUserEvent(RoomEngineObjectEvent.PLACED_ON_USER, e, t, r, a.id, a.category),
      );
    }
  }
  placeObject(e, t, r) {
    let a = this.getSelectedObjectData(e);
    if (a == null || this._roomEngine == null) return;
    let s = a.id;
    let o = a.category;
    let d = null;
    let c = "";
    let f = 0;
    let l = 0;
    let b = 0;
    let _ = 0;
    if (this._roomEngine.connection != null) {
      d = this._roomEngine.getRoomObject(e, s, o);
    }
    if (this._roomEngine.connection != null && d != null) {
      _ = Math.trunc(d.getDirection()?.x ?? 0);
      let m = d.getLocation();
      if (o === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE || o === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
        f = m?.x ?? 0;
        l = m?.y ?? 0;
        b = m?.z ?? 0;
      } else {
        if (o === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          f = m?.x ?? 0;
          l = m?.y ?? 0;
          b = m?.z ?? 0;
          c = this._roomEngine.getLegacyGeometry(e)?.getOldLocationString(m, _) ?? "";
        }
      }
      _ = ((Math.trunc(_ / 45) % 8) + 8) % 8;
      let v = this.roomEngine?.getRoom(e);
      if (
        d.getType() === "free_placement_room" &&
        (v?.getObjectCountForType("free_placement_room", RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) ?? 0) > 1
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
      if (w < 0 && o === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
        w *= -1;
      }
      if (this._objectPlacementSource === RoomObjectPlacementSource.INVENTORY) {
        if (o === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER && a.typeId === RoomObjectTypeEnum.OBJECT_TYPE_PET) {
          this._roomEngine.connection.send(new PlacePetMessageComposer(w, Math.trunc(f), Math.trunc(l)));
        } else {
          if (
            o === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
            a.typeId === RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT
          ) {
            this._roomEngine.connection.send(new PlaceBotMessageComposer(w, Math.trunc(f), Math.trunc(l)));
          } else {
            if (d.getModelController().getString(RoomObjectVariableEnum.FURNITURE_IS_STICKIE) != null) {
              this._roomEngine.connection.send(new PlacePostItMessageComposer(w, c));
            } else {
              this._roomEngine.connection.send(
                new PlaceObjectMessageComposer(w, o, c, Math.trunc(f), Math.trunc(l), _),
              );
            }
          }
        }
      }
    }
    if (this._repeatedPlacement && o === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE && d != null) {
      this._repeatedPlacementTypeId = a.typeId;
      this._repeatedPlacementDirection = Math.trunc(d.getDirection()?.x ?? 0);
    }
    let u = new SelectedRoomObjectData(a.id, a.category, "", new Vector3d(), new Vector3d());
    this._roomEngine.setPlacedObjectData(e, u);
    this.resetSelectedObjectData(e);
    let p = d != null && d.getId() === a.id;
    this._roomEngine.events.dispatchEvent?.(
      new RoomEngineObjectPlacedEvent(
        RoomEngineObjectEvent.PLACED,
        e,
        s,
        o,
        c,
        f,
        l,
        b,
        _,
        p,
        t,
        r,
        a.instanceData,
        this._objectPlacementSource,
      ),
    );
  }
  changeObjectState(e, t, r, a, s) {
    let o = this._roomEngine?.getRoomObjectCategory(r) ?? RoomObjectCategoryEnum.OBJECT_CATEGORY_UNDEFINED;
    this.changeRoomObjectState(e, t, o, a, s);
  }
  changeRoomObjectState(e, t, r, a, s) {
    if (this._roomEngine?.connection == null) return true;
    let o = this._roomEngine.roomSessionManager?.getSession(e) ?? null;
    if (
      o != null &&
      !this._roomEngine.activeRoomHasFreeFurniMovementsMode &&
      o.playTestMode &&
      (this._roomEngine.getRoomObject(e, t, r)?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_USAGE_POLICY) ??
        0) < 2
    )
      return false;
    let d = this.getSelectedObjectData(e);
    if (d == null || d.operation !== RoomObjectOperationEnum.OBJECT_PLACE) {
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
    o?.trackEventLogOncePerSession?.("Achievements", "interaction", "furniture.use");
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
  handleClickOnTile(e, t) {
    if (this._roomEngine == null || this._roomEngine.isDecorateMode || this._roomEngine.roomSessionManager == null)
      return;
    let r = this._roomEngine.roomSessionManager.getSession(e);
    if (!r?.isSpectatorMode) {
      if (this._roomEngine.isGameMode) {
        if (this._roomEngine.playerUnderCursor >= 0) {
          this._roomEngine.gameEngine?.handleClickOnHuman?.(this._roomEngine.playerUnderCursor, t.altKey, t.shiftKey);
        } else {
          this._roomEngine.gameEngine?.handleClickOnTile?.(t);
        }
      } else {
        r?.trackEventLogOncePerSession?.("Tutorial", "interaction", "avatar.move");
        if (!this.roomEngine?.isMoveBlocked()) {
          this.walkTo(t.tileXAsInt, t.tileYAsInt);
        }
      }
    }
  }
  walkTo(e, t) {
    this._roomEngine?.connection?.send?.(new MoveAvatarMessageComposer(e, t));
  }
  handleClickOnAvatar(e, t) {
    if (!(this._roomEngine == null || this.roomEngine?.isDecorateMode)) {
      if (this._roomEngine.isGameMode) {
        this._roomEngine.gameEngine?.handleClickOnHuman?.(e, t.altKey, t.shiftKey);
      }
    }
  }
  handleMouseEnterAvatar(e, t, r) {
    if (!(this._roomEngine == null || this.roomEngine?.isDecorateMode) && this._roomEngine.isGameMode) {
      let a = this._roomEngine.getTileCursor(r);
      if (a?.getEventHandler() != null) {
        let s = this._roomEngine.getRoomObject(r, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
        if (s != null) {
          let o = s.getLocation();
          let d = new RoomObjectUpdateMessage(
            new Vector3d(Math.trunc(o?.x ?? 0), Math.trunc(o?.y ?? 0), Math.trunc(o?.z ?? 0)),
            null,
          );
          let c = a.getEventHandler();
          c?.processUpdateMessage(d);
        }
      }
      this._roomEngine.gameEngine?.handleMouseOverOnHuman?.(e, t.altKey, t.shiftKey);
    }
  }
  isWhereYouClickWhereYouGo() {
    return !!this.roomEngine?.isWhereYouClickWhereYouGo();
  }
};
