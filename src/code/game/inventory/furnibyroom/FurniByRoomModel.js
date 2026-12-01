var furniByRoomFilters = [
  ["all", "inventory.furni.filter.main.all", "All"],
  ["own", "inventory.furnibyroom.filter.own", "Your rooms"],
  ["other", "inventory.furnibyroom.filter.other", "Other rooms"],
];
var FurniByRoomModel = class FurniByRoomModel {
  constructor(e, t) {
    this._inventory = e;
    this._communication = t;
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
    let { data: t, enterRoom: r, roomForward: a } = e.getParser();
    if (!(r || a || t == null || !this._previewRequestTimes.delete(t.flatId))) {
      this._previews.set(t.flatId, {
        description: t.description,
        ownerId: t.showOwner ? t.ownerId : 0,
        doorMode: t.doorMode,
      });
      if (this._container != null && this._selection?.room.roomId === t.flatId) {
        this.updateRoomPreview(this._container, this._selection.room);
      }
    }
  });
  _pickUpAllItemsResultEvent = new PickUpAllItemsFromRoomResultEvent((e) => {
    if (e instanceof PickUpAllItemsFromRoomResultEvent) {
      let { roomId: t, success: r } = e.getParser();
      this.onPickupAllResult(t, r);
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
      let e = this._inventory.view?.getView(InventoryCategory.FURNI_BY_ROOM);
      if (!(e instanceof ContainerController)) return null;
      this._container = e;
      let t = this.list;
      let r = t?.removeListItemAt(0);
      if (r instanceof RegionController) {
        this._rowTemplate = r;
      }
      let a = e.findChildByName("room_list_header");
      if (t != null && a != null) {
        let c = t.scrollableWindow;
        a.width = c.width;
        c.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, () => {
          a.width = c.width;
          for (let f = 0; f < t.numListItems; f++) {
            let l = t.getListItemAt(f);
            if (l != null) {
              l.width = c.width;
            }
          }
        });
      }
      this.setCaption(e, "room_header", this.text("inventory.furnibyroom.roomname", "Room name"));
      this.setCaption(e, "items_header", this.text("inventory.furnibyroom.items", "Items"));
      this.initFilters(e);
      let s = e.findChildByName("visit_room");
      if (s != null) {
        s.caption = this.text("inventory.furni.gotoroom", "Go to room");
        s.addEventListener(WindowMouseEvent.CLICK, () => {
          if (this._selection != null) {
            this._inventory.context.createLinkEvent(`navigator/goto/${this._selection.room.roomId}`);
          }
        });
      }
      let o = e.findChildByName("room_owner_link");
      if (o instanceof RegionController) {
        o.toolTipCaption = this.text("navigator.tooltip.roominfo.owner", "Room owner");
        o.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.ARROW_LINK);
        o.addEventListener(WindowMouseEvent.CLICK, () => {
          if (this._selection != null) {
            let c = this._previews.get(this._selection.room.roomId)?.ownerId ?? 0;
            if (c > 0) {
              this._communication.connection?.send(new GetExtendedProfileMessageComposer(c));
            }
          }
        });
      }
      let d = e.findChildByName("pickup_furni");
      if (d != null) {
        d.caption = this.text("inventory.furnibyroom.pickupfurnifromhere", "Pick up furni from here");
        d.addEventListener(WindowMouseEvent.CLICK, () => this.onPickupFurniClick());
      }
    }
    return this._container;
  }
  initFilters(e) {
    let t = e.findChildByName("room_ownership");
    if (t instanceof DropMenuController) {
      t.populate(furniByRoomFilters.map(([, o, d]) => this.text(o, d)));
      t.selection = 0;
      t.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, () => {
        let o = furniByRoomFilters[t.selection]?.[0] ?? "all";
        if (o !== this._ownershipFilter) {
          this._ownershipFilter = o;
          this.updateView();
        }
      });
    }
    let r = e.findChildByName("room_search");
    let a = e.findChildByName("clear_room_search");
    let s = e.findChildByName("room_search_hint");
    if (r instanceof TextFieldController && a != null && s != null) {
      s.caption = this.text("navigator.filter.input.placeholder", "Filter rooms by\u2026");
      let o = __name(() => {
        r.text = "";
        r.requestChangeEvent();
      }, "clearRoomSearch");
      r.toolTipCaption = this.text("generic.search", "Search");
      r.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, () => {
        a.visible = r.text.length > 0;
        s.visible = !a.visible;
        let d = r.text.trim().toLowerCase();
        if (d !== this._searchFilter) {
          this._searchFilter = d;
          this.updateView();
        }
      });
      r.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, (d) => {
        if (d instanceof WindowKeyboardEvent && d.keyCode === 27) {
          o();
        }
      });
      a.addEventListener(WindowMouseEvent.CLICK, o);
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
  setRequestFailed(e) {
    if (e !== this._requestFailed) {
      this._requestFailed = e;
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
    let e = this.getWindowContainer();
    let t = this.list;
    let r = this._rowTemplate;
    if (e == null || t == null || r == null) return;
    let a = this._selection?.room.roomId;
    clearTimeout(this._previewRequestTimer);
    this._selection = null;
    t.destroyListItems();
    let s = e.findChildByName("room_list_status");
    let o = this.getVisibleRooms();
    t.visible = o.length > 0;
    let d = e.findChildByName("room_details");
    let c = e.findChildByName("room_table");
    if (d != null) {
      d.visible = t.visible;
    }
    if (c != null) {
      c.visible = t.visible;
    }
    if (s != null) {
      s.visible = !t.visible;
      if (this._requestFailed) {
        s.caption = this.text(
          "inventory.furnibyroom.load.failed",
          "Could not load rooms. Reopen By Room to try again.",
        );
      } else {
        if (this._rooms == null) {
          s.caption = this.text("generic.loading", "Loading\u2026");
        } else {
          if (this._rooms.length === 0) {
            s.caption = this.text("inventory.furnibyroom.empty", "None of your furniture is in a room.");
          } else {
            s.caption = this.text("navigator.no_rooms", "No rooms found");
          }
        }
      }
    }
    let f = o.find((l) => l.roomId === a) ?? o[0];
    for (let [l, b] of o.entries()) {
      let _ = r.clone();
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
      _.addEventListener(WindowMouseEvent.CLICK, () => this.selectRoom(e, b, _));
      t.addListItem(_);
      _.width = t.scrollableWindow.width;
      if (b === f) {
        this.selectRoom(e, b, _);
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
    let a = this._selection?.row.findChildByName("selection");
    if (a != null) {
      a.visible = false;
    }
    let s = r.findChildByName("selection");
    if (s != null) {
      s.visible = true;
    }
    this._selection = { room: t, row: r };
    this.setCaption(e, "selected_room_name", t.roomName);
    this.setCaption(e, "room_owner", t.ownerName);
    this.updateRoomPreview(e, t);
    this.requestRoomPreview(t.roomId);
    let o = e.findChildByName("room_thumbnail");
    let d = this._inventory.getProperty("navigator.thumbnail.url_base");
    let c = d ? `${d}${t.roomId}.png` : "";
    if (o instanceof StaticBitmapWrapperController && o.assetUri !== c) {
      o.assetUri = "";
      o.assetUri = c;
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
    let a = e.findChildByName("room_owner_link");
    let s = e.findChildByName("room_owner");
    let o = (r?.ownerId ?? 0) > 0;
    a?.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, o);
    if (s instanceof TextController) {
      s.underline = o;
    }
    let d = e.findChildByName("pickup_furni");
    if (this._pendingPickup == null) {
      d?.enable();
    } else {
      d?.disable();
    }
  }
  onPickupFurniClick() {
    let e = this._selection?.room;
    let t = this._inventory.windowManager;
    if (e == null || t == null || this._pickupConfirm != null || this._pendingPickup != null) return;
    if (this.isFrozen(e)) {
      this.showFurniByRoomError(
        this.text("inventory.furnibyroom.frozen", "This room is closed to any sort of activity."),
      );
      return;
    }
    let r = this.text("inventory.furnibyroom.pickupfurnifromhere", "Pick up furni from here");
    let a =
      this._inventory.localization?.getLocalizationWithParams(
        "inventory.furnibyroom.pickupall.description",
        "",
        "roomname",
        e.roomName,
      ) || `Are you sure you want to pick up all your furni from ${e.roomName}?`;
    let s =
      HabboAlertDialogFlag.TEXT_TITLE |
      HabboAlertDialogFlag.TEXT_SUMMARY |
      HabboAlertDialogFlag.BUTTON_OK |
      HabboAlertDialogFlag.BUTTON_CANCEL;
    this._pickupConfirm = t.confirm(r, a, s, (o, d) => {
      if (o === this._pickupConfirm) {
        this._pickupConfirm?.dispose();
        this._pickupConfirm = null;
        if (d instanceof WindowEvent && d.type === WindowEvent.WINDOW_EVENT_OK) {
          this.pickUpAllFurni(e);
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
    let e = this._container?.findChildByName("room_list");
    return e instanceof ScrollableItemListWindow ? e : null;
  }
  setCaption(e, t, r) {
    let a = e.findChildByName(t);
    if (a != null) {
      a.caption = r;
    }
  }
  text(e, t) {
    return this._inventory.localization?.getLocalization(e, t) ?? t;
  }
};
