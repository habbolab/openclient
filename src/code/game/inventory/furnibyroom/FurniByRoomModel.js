var furniByRoomFilters = [
  ["all", "inventory.furni.filter.main.all", "All"],
  ["own", "inventory.furnibyroom.filter.own", "Your rooms"],
  ["other", "inventory.furnibyroom.filter.other", "Other rooms"],
];
var FurniByRoomModel = class FurniByRoomModel {
  constructor(inventory, communication) {
    this._inventory = inventory;
    this._communication = communication;
    this._communication.addHabboConnectionMessageEvent(this._furniByRoomInventoryEvent);
    this._communication.addHabboConnectionMessageEvent(this._furniByRoomGuestRoomResultEvent);
    this._communication.addHabboConnectionMessageEvent(this._pickUpAllItemsResultEvent);
  }
  static {
    __name(this, "FurniByRoomModel");
  }
  static REQUEST_COOLDOWN_MS = 2e4;
  static PREVIEW_REQUEST_DELAY_MS = 300;
  static PREVIEW_REQUEST_COOLDOWN_MS = 5e3;
  static PICKUP_TIMEOUT_MS = 15e3;
  _furniByRoomInventoryEvent = new FurniByRoomInventoryEvent((e) => {
    if (e instanceof FurniByRoomInventoryEvent) {
      this._nextRequestAllowedAt = Date.now() + FurniByRoomModel.REQUEST_COOLDOWN_MS;
      if (this._refreshState === "scheduled") {
        this.scheduleRefresh();
      } else {
        this.cancelRefresh();
      }
      this._rooms = [...e.getParser().rooms].sort((t, r) => r.furniCount - t.furniCount);
      this._previews.clear();
      this._requestFailed = false;
      this._inventory.setInventoryCategoryInit(InventoryCategory.FURNI_BY_ROOM);
      this.updateView();
    }
  });
  _furniByRoomGuestRoomResultEvent = new GetGuestRoomResultEvent((e) => {
    if (!(e instanceof GetGuestRoomResultEvent)) return;
    let { data: parser, enterRoom: parser2, roomForward: parser3 } = e.getParser();
    if (!(parser2 || parser3 || parser == null || !this._previewRequestTimes.delete(parser.flatId))) {
      this._previews.set(parser.flatId, {
        description: parser.description,
        ownerId: parser.showOwner ? parser.ownerId : 0,
        doorMode: parser.doorMode,
      });
      if (this._container != null && this._selection?.room.roomId === parser.flatId) {
        this.updateRoomPreview(this._container, this._selection.room);
      }
    }
  });
  _pickUpAllItemsResultEvent = new PickUpAllItemsFromRoomResultEvent((e) => {
    if (e instanceof PickUpAllItemsFromRoomResultEvent) {
      let { roomId: parser, success: parser2 } = e.getParser();
      this.onPickupAllResult(parser, parser2);
    }
  });
  _previews = new Map();
  _previewRequestTimes = new Map();
  _rooms = null;
  _nextRequestAllowedAt = Number.NEGATIVE_INFINITY;
  _refreshState = null;
  _refreshTimer;
  _requestFailed = false;
  _container = null;
  _rowTemplate = null;
  _selection = null;
  _searchFilter = "";
  _ownershipFilter = "all";
  _previewRequestTimer;
  _pickupConfirm = null;
  _pendingPickup = null;
  getWindowContainer() {
    if (this._container == null) {
      let view = this._inventory.view?.getView(InventoryCategory.FURNI_BY_ROOM);
      if (!(view instanceof ContainerController)) return null;
      this._container = view;
      let list = this.list;
      let r = list?.removeListItemAt(0);
      if (r instanceof RegionController) {
        this._rowTemplate = r;
      }
      let childByName = view.findChildByName("room_list_header");
      if (list != null && childByName != null) {
        let scrollableWindow = list.scrollableWindow;
        childByName.width = scrollableWindow.width;
        scrollableWindow.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, () => {
          childByName.width = scrollableWindow.width;
          for (let i = 0; i < list.numListItems; i++) {
            let l = list.getListItemAt(i);
            if (l != null) {
              l.width = scrollableWindow.width;
            }
          }
        });
      }
      this.setCaption(view, "room_header", this.text("inventory.furnibyroom.roomname", "Room name"));
      this.setCaption(view, "items_header", this.text("inventory.furnibyroom.items", "Items"));
      this.initFilters(view);
      let childByName2 = view.findChildByName("visit_room");
      if (childByName2 != null) {
        childByName2.caption = this.text("inventory.furni.gotoroom", "Go to room");
        childByName2.addEventListener(WindowMouseEvent.CLICK, () => {
          if (this._selection != null) {
            this._inventory.context.createLinkEvent(`navigator/goto/${this._selection.room.roomId}`);
          }
        });
      }
      let childByName3 = view.findChildByName("room_owner_link");
      if (childByName3 instanceof RegionController) {
        childByName3.toolTipCaption = this.text("navigator.tooltip.roominfo.owner", "Room owner");
        childByName3.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.ARROW_LINK);
        childByName3.addEventListener(WindowMouseEvent.CLICK, () => {
          if (this._selection != null) {
            let ownerId = this._previews.get(this._selection.room.roomId)?.ownerId ?? 0;
            if (ownerId > 0) {
              this._communication.connection?.send(new GetExtendedProfileMessageComposer(ownerId));
            }
          }
        });
      }
      let d = view.findChildByName("pickup_furni");
      if (d != null) {
        d.caption = this.text("inventory.furnibyroom.pickupfurnifromhere", "Pick up furni from here");
        d.addEventListener(WindowMouseEvent.CLICK, () => this.onPickupFurniClick());
      }
    }
    return this._container;
  }
  initFilters(e) {
    let childByName = e.findChildByName("room_ownership");
    if (childByName instanceof DropMenuController) {
      childByName.populate(furniByRoomFilters.map(([, o, d]) => this.text(o, d)));
      childByName.selection = 0;
      childByName.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, () => {
        let o = furniByRoomFilters[childByName.selection]?.[0] ?? "all";
        if (o !== this._ownershipFilter) {
          this._ownershipFilter = o;
          this.updateView();
        }
      });
    }
    let childByName2 = e.findChildByName("room_search");
    let childByName3 = e.findChildByName("clear_room_search");
    let s = e.findChildByName("room_search_hint");
    if (childByName2 instanceof TextFieldController && childByName3 != null && s != null) {
      s.caption = this.text("navigator.filter.input.placeholder", "Filter rooms by\u2026");
      let o = __name(() => {
        childByName2.text = "";
        childByName2.requestChangeEvent();
      }, "clearRoomSearch");
      childByName2.toolTipCaption = this.text("generic.search", "Search");
      childByName2.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, () => {
        childByName3.visible = childByName2.text.length > 0;
        s.visible = !childByName3.visible;
        let d = childByName2.text.trim().toLowerCase();
        if (d !== this._searchFilter) {
          this._searchFilter = d;
          this.updateView();
        }
      });
      childByName2.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, (d) => {
        if (d instanceof WindowKeyboardEvent && d.keyCode === 27) {
          o();
        }
      });
      childByName3.addEventListener(WindowMouseEvent.CLICK, o);
    }
  }
  categorySwitch(e) {
    if (!(e !== InventoryCategory.FURNI_BY_ROOM || !this._inventory.furniByRoomEnabled)) {
      this.requestRooms();
    }
  }
  requestRooms() {
    let e = Date.now();
    if (e < this._nextRequestAllowedAt) return;
    let t = this._communication.connection?.send(new GetFurniByRoomInventoryComposer()) !== true;
    if (t) {
      this.cancelRefresh();
    } else {
      this._nextRequestAllowedAt = e + FurniByRoomModel.REQUEST_COOLDOWN_MS;
      if (this._refreshState != null) {
        this._refreshState = this._refreshState === "scheduled" ? "requested" : "retried";
        this.scheduleRefresh();
      }
    }
    this.setRequestFailed(t);
  }
  setRequestFailed(requestFailed) {
    if (requestFailed !== this._requestFailed) {
      this._requestFailed = requestFailed;
      this.updateView();
    }
  }
  scheduleRefresh() {
    clearTimeout(this._refreshTimer);
    let e = Math.max(0, this._nextRequestAllowedAt - Date.now());
    this._refreshTimer = setTimeout(() => {
      if (Date.now() < this._nextRequestAllowedAt) {
        this.scheduleRefresh();
      } else {
        if (this._refreshState === "retried") {
          this.cancelRefresh();
          this.setRequestFailed(true);
        } else {
          this.requestRooms();
        }
      }
    }, e);
  }
  cancelRefresh() {
    clearTimeout(this._refreshTimer);
    this._refreshTimer = void 0;
    this._refreshState = null;
  }
  updateView() {
    let windowContainer = this.getWindowContainer();
    let list = this.list;
    let rowTemplate = this._rowTemplate;
    if (windowContainer == null || list == null || rowTemplate == null) return;
    let roomId = this._selection?.room.roomId;
    clearTimeout(this._previewRequestTimer);
    this._selection = null;
    list.destroyListItems();
    let childByName = windowContainer.findChildByName("room_list_status");
    let visibleRooms = this.getVisibleRooms();
    list.visible = visibleRooms.length > 0;
    let childByName2 = windowContainer.findChildByName("room_details");
    let childByName3 = windowContainer.findChildByName("room_table");
    if (childByName2 != null) {
      childByName2.visible = list.visible;
    }
    if (childByName3 != null) {
      childByName3.visible = list.visible;
    }
    if (childByName != null) {
      childByName.visible = !list.visible;
      if (this._requestFailed) {
        childByName.caption = this.text(
          "inventory.furnibyroom.load.failed",
          "Could not load rooms. Reopen By Room to try again.",
        );
      } else {
        if (this._rooms == null) {
          childByName.caption = this.text("generic.loading", "Loading\u2026");
        } else {
          if (this._rooms.length === 0) {
            childByName.caption = this.text("inventory.furnibyroom.empty", "None of your furniture is in a room.");
          } else {
            childByName.caption = this.text("navigator.no_rooms", "No rooms found");
          }
        }
      }
    }
    let f = visibleRooms.find((l) => l.roomId === roomId) ?? visibleRooms[0];
    for (let [l, b] of visibleRooms.entries()) {
      let _ = rowTemplate.clone();
      if (!(_ instanceof RegionController)) {
        _.dispose();
        continue;
      }
      let u = l % 2 === 0 ? 4294769655 : 4293848550;
      _.color = u;
      _.addEventListener(WindowMouseEvent.OVER, () => {
        _.color = 4292930543;
      });
      _.addEventListener(WindowMouseEvent.OUT, () => {
        _.color = u;
      });
      this.setCaption(_, "room_name", b.roomName);
      this.setCaption(_, "row_owner", b.ownerName);
      this.setCaption(_, "furni_count", String(b.furniCount));
      _.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.ARROW_LINK);
      _.addEventListener(WindowMouseEvent.CLICK, () => this.selectRoom(windowContainer, b, _));
      list.addListItem(_);
      _.width = list.scrollableWindow.width;
      if (b === f) {
        this.selectRoom(windowContainer, b, _);
      }
    }
  }
  getVisibleRooms() {
    if (this._requestFailed || this._rooms == null) return [];
    let e = this._inventory.sessionData?.userName.toLowerCase() ?? "";
    return this._rooms.filter((t) => {
      let r = t.ownerName.toLowerCase();
      let a = r === e;
      return (
        (this._ownershipFilter === "all" || (e !== "" && a === (this._ownershipFilter === "own"))) &&
        (t.roomName.toLowerCase().includes(this._searchFilter) || r.includes(this._searchFilter))
      );
    });
  }
  dispose() {
    for (let e of [
      this._furniByRoomInventoryEvent,
      this._furniByRoomGuestRoomResultEvent,
      this._pickUpAllItemsResultEvent,
    ]) {
      this._communication.removeHabboConnectionMessageEvent(e);
      e.dispose();
    }
    clearTimeout(this._previewRequestTimer);
    this.cancelRefresh();
    clearTimeout(this._pendingPickup?.timer);
    this._pendingPickup = null;
    this._pickupConfirm?.dispose();
    this._pickupConfirm = null;
    this._previews.clear();
    this._previewRequestTimes.clear();
    this._rowTemplate?.dispose();
    this._rowTemplate = null;
    this._selection = null;
    this._container?.dispose();
    this._container = null;
  }
  selectRoom(e, t, r) {
    let childByName = this._selection?.row.findChildByName("selection");
    if (childByName != null) {
      childByName.visible = false;
    }
    let childByName2 = r.findChildByName("selection");
    if (childByName2 != null) {
      childByName2.visible = true;
    }
    this._selection = { room: t, row: r };
    this.setCaption(e, "selected_room_name", t.roomName);
    this.setCaption(e, "room_owner", t.ownerName);
    this.updateRoomPreview(e, t);
    this.requestRoomPreview(t.roomId);
    let childByName3 = e.findChildByName("room_thumbnail");
    let property = this._inventory.getProperty("navigator.thumbnail.url_base");
    let c = property ? `${property}${t.roomId}.png` : "";
    if (childByName3 instanceof StaticBitmapWrapperController && childByName3.assetUri !== c) {
      childByName3.assetUri = "";
      childByName3.assetUri = c;
    }
  }
  requestRoomPreview(e) {
    clearTimeout(this._previewRequestTimer);
    !this._previews.has(e) &&
      (this._previewRequestTimer = setTimeout(() => {
        let t = this._previewRequestTimes.get(e) ?? Number.NEGATIVE_INFINITY;
        if (
          this._inventory.view?.getCategoryViewId() === InventoryCategory.FURNI_BY_ROOM &&
          this._container?.visible &&
          this._selection?.room.roomId === e &&
          Date.now() - t >= FurniByRoomModel.PREVIEW_REQUEST_COOLDOWN_MS &&
          this._communication.connection?.send(new GetGuestRoomMessageComposer(e, false, false))
        ) {
          this._previewRequestTimes.set(e, Date.now());
        }
      }, FurniByRoomModel.PREVIEW_REQUEST_DELAY_MS));
  }
  updateRoomPreview(e, t) {
    let r = this._previews.get(t.roomId);
    this.setCaption(e, "room_description", r?.description ?? "");
    let childByName = e.findChildByName("room_owner_link");
    let childByName2 = e.findChildByName("room_owner");
    let o = (r?.ownerId ?? 0) > 0;
    childByName?.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, o);
    if (childByName2 instanceof TextController) {
      childByName2.underline = o;
    }
    let childByName3 = e.findChildByName("pickup_furni");
    if (this._pendingPickup == null) {
      childByName3?.enable();
    } else {
      childByName3?.disable();
    }
  }
  onPickupFurniClick() {
    let room = this._selection?.room;
    let windowManager = this._inventory.windowManager;
    if (room == null || windowManager == null || this._pickupConfirm != null || this._pendingPickup != null) return;
    if (this.isFrozen(room)) {
      this.showFurniByRoomError(
        this.text("inventory.furnibyroom.frozen", "This room is closed to any sort of activity."),
      );
      return;
    }
    let r = this.text("inventory.furnibyroom.pickupfurnifromhere", "Pick up furni from here");
    let localizationWithParams =
      this._inventory.localization?.getLocalizationWithParams(
        "inventory.furnibyroom.pickupall.description",
        "",
        "roomname",
        room.roomName,
      ) || `Are you sure you want to pick up all your furni from ${room.roomName}?`;
    let s =
      HabboAlertDialogFlag.TEXT_TITLE |
      HabboAlertDialogFlag.TEXT_SUMMARY |
      HabboAlertDialogFlag.BUTTON_OK |
      HabboAlertDialogFlag.BUTTON_CANCEL;
    this._pickupConfirm = windowManager.confirm(r, localizationWithParams, s, (o, d) => {
      if (o === this._pickupConfirm) {
        this._pickupConfirm?.dispose();
        this._pickupConfirm = null;
        if (d instanceof WindowEvent && d.type === WindowEvent.WINDOW_EVENT_OK) {
          this.pickUpAllFurni(room);
        }
      }
    });
  }
  isFrozen(e) {
    return (this._previews.get(e.roomId)?.doorMode ?? e.doorMode) === RoomSettingsData.DOORMODE_FROZEN;
  }
  pickUpAllFurni(e) {
    if (
      !this._rooms?.some((r) => r.roomId === e.roomId) ||
      this.isFrozen(e) ||
      this._communication.connection?.send(new PickUpAllItemsFromRoomComposer(e.roomId)) !== true
    ) {
      this.showFurniByRoomError(this.text("generic.error", "Something went wrong."));
      return;
    }
    let t = setTimeout(() => this.onPickupAllResult(e.roomId, false), FurniByRoomModel.PICKUP_TIMEOUT_MS);
    this._pendingPickup = { roomId: e.roomId, timer: t };
    this._container?.findChildByName("pickup_furni")?.disable();
  }
  onPickupAllResult(e, t) {
    if (this._pendingPickup?.roomId === e) {
      clearTimeout(this._pendingPickup.timer);
      this._pendingPickup = null;
      this._container?.findChildByName("pickup_furni")?.enable();
      if (t) {
        this._refreshState = "scheduled";
        this.scheduleRefresh();
      } else {
        this.showFurniByRoomError(this.text("generic.error", "Something went wrong."));
      }
    }
  }
  showFurniByRoomError(e) {
    this._inventory.windowManager?.alert(this.text("generic.error_title", "Oops!"), e, 0, null);
  }
  get list() {
    let childByName = this._container?.findChildByName("room_list");
    return childByName instanceof ScrollableItemListWindow ? childByName : null;
  }
  setCaption(e, t, r) {
    let childByName = e.findChildByName(t);
    if (childByName != null) {
      childByName.caption = r;
    }
  }
  text(e, t) {
    return this._inventory.localization?.getLocalization(e, t) ?? t;
  }
};
