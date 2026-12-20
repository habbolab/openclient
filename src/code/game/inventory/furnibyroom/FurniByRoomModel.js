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
  _furniByRoomInventoryEvent = new FurniByRoomInventoryEvent((event) => {
    if (event instanceof FurniByRoomInventoryEvent) {
      this._nextRequestAllowedAt = Date.now() + FurniByRoomModel.REQUEST_COOLDOWN_MS;
      if (this._refreshState === "scheduled") {
        this.scheduleRefresh();
      } else {
        this.cancelRefresh();
      }
      this._rooms = [...event.getParser().rooms].sort((roomA, roomB) => roomB.furniCount - roomA.furniCount);
      this._previews.clear();
      this._requestFailed = false;
      this._inventory.setInventoryCategoryInit(InventoryCategory.FURNI_BY_ROOM);
      this.updateView();
    }
  });
  _furniByRoomGuestRoomResultEvent = new GetGuestRoomResultEvent((event) => {
    if (!(event instanceof GetGuestRoomResultEvent)) return;
    let { data: parser, enterRoom: parser2, roomForward: parser3 } = event.getParser();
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
  _pickUpAllItemsResultEvent = new PickUpAllItemsFromRoomResultEvent((event) => {
    if (event instanceof PickUpAllItemsFromRoomResultEvent) {
      let { roomId: parser, success: parser2 } = event.getParser();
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
      let template = list?.removeListItemAt(0);
      if (template instanceof RegionController) {
        this._rowTemplate = template;
      }
      let childByName = view.findChildByName("room_list_header");
      if (list != null && childByName != null) {
        let scrollableWindow = list.scrollableWindow;
        childByName.width = scrollableWindow.width;
        scrollableWindow.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, () => {
          childByName.width = scrollableWindow.width;
          for (let i = 0; i < list.numListItems; i++) {
            let rowItem = list.getListItemAt(i);
            if (rowItem != null) {
              rowItem.width = scrollableWindow.width;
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
      let pickupButton = view.findChildByName("pickup_furni");
      if (pickupButton != null) {
        pickupButton.caption = this.text("inventory.furnibyroom.pickupfurnifromhere", "Pick up furni from here");
        pickupButton.addEventListener(WindowMouseEvent.CLICK, () => this.onPickupFurniClick());
      }
    }
    return this._container;
  }
  initFilters(container) {
    let childByName = container.findChildByName("room_ownership");
    if (childByName instanceof DropMenuController) {
      childByName.populate(
        furniByRoomFilters.map(([, localizationKey, defaultLabel]) => this.text(localizationKey, defaultLabel)),
      );
      childByName.selection = 0;
      childByName.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, () => {
        let filterId = furniByRoomFilters[childByName.selection]?.[0] ?? "all";
        if (filterId !== this._ownershipFilter) {
          this._ownershipFilter = filterId;
          this.updateView();
        }
      });
    }
    let childByName2 = container.findChildByName("room_search");
    let childByName3 = container.findChildByName("clear_room_search");
    let searchHint = container.findChildByName("room_search_hint");
    if (childByName2 instanceof TextFieldController && childByName3 != null && searchHint != null) {
      searchHint.caption = this.text("navigator.filter.input.placeholder", "Filter rooms by\u2026");
      let clearRoomSearch = __name(() => {
        childByName2.text = "";
        childByName2.requestChangeEvent();
      }, "clearRoomSearch");
      childByName2.toolTipCaption = this.text("generic.search", "Search");
      childByName2.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, () => {
        childByName3.visible = childByName2.text.length > 0;
        searchHint.visible = !childByName3.visible;
        let searchText = childByName2.text.trim().toLowerCase();
        if (searchText !== this._searchFilter) {
          this._searchFilter = searchText;
          this.updateView();
        }
      });
      childByName2.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, (keyEvent) => {
        if (keyEvent instanceof WindowKeyboardEvent && keyEvent.keyCode === 27) {
          clearRoomSearch();
        }
      });
      childByName3.addEventListener(WindowMouseEvent.CLICK, clearRoomSearch);
    }
  }
  categorySwitch(category) {
    if (!(category !== InventoryCategory.FURNI_BY_ROOM || !this._inventory.furniByRoomEnabled)) {
      this.requestRooms();
    }
  }
  requestRooms() {
    let now = Date.now();
    if (now < this._nextRequestAllowedAt) return;
    let requestFailed = this._communication.connection?.send(new GetFurniByRoomInventoryComposer()) !== true;
    if (requestFailed) {
      this.cancelRefresh();
    } else {
      this._nextRequestAllowedAt = now + FurniByRoomModel.REQUEST_COOLDOWN_MS;
      if (this._refreshState != null) {
        this._refreshState = this._refreshState === "scheduled" ? "requested" : "retried";
        this.scheduleRefresh();
      }
    }
    this.setRequestFailed(requestFailed);
  }
  setRequestFailed(requestFailed) {
    if (requestFailed !== this._requestFailed) {
      this._requestFailed = requestFailed;
      this.updateView();
    }
  }
  scheduleRefresh() {
    clearTimeout(this._refreshTimer);
    let delay = Math.max(0, this._nextRequestAllowedAt - Date.now());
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
    }, delay);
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
    let selectedRoom = visibleRooms.find((room) => room.roomId === roomId) ?? visibleRooms[0];
    for (let [index, room] of visibleRooms.entries()) {
      let row = rowTemplate.clone();
      if (!(row instanceof RegionController)) {
        row.dispose();
        continue;
      }
      let rowColor = index % 2 === 0 ? 4294769655 : 4293848550;
      row.color = rowColor;
      row.addEventListener(WindowMouseEvent.OVER, () => {
        row.color = 4292930543;
      });
      row.addEventListener(WindowMouseEvent.OUT, () => {
        row.color = rowColor;
      });
      this.setCaption(row, "room_name", room.roomName);
      this.setCaption(row, "row_owner", room.ownerName);
      this.setCaption(row, "furni_count", String(room.furniCount));
      row.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.ARROW_LINK);
      row.addEventListener(WindowMouseEvent.CLICK, () => this.selectRoom(windowContainer, room, row));
      list.addListItem(row);
      row.width = list.scrollableWindow.width;
      if (room === selectedRoom) {
        this.selectRoom(windowContainer, room, row);
      }
    }
  }
  getVisibleRooms() {
    if (this._requestFailed || this._rooms == null) return [];
    let userName = this._inventory.sessionData?.userName.toLowerCase() ?? "";
    return this._rooms.filter((room) => {
      let ownerName = room.ownerName.toLowerCase();
      let isOwnRoom = ownerName === userName;
      return (
        (this._ownershipFilter === "all" || (userName !== "" && isOwnRoom === (this._ownershipFilter === "own"))) &&
        (room.roomName.toLowerCase().includes(this._searchFilter) || ownerName.includes(this._searchFilter))
      );
    });
  }
  dispose() {
    for (let event of [
      this._furniByRoomInventoryEvent,
      this._furniByRoomGuestRoomResultEvent,
      this._pickUpAllItemsResultEvent,
    ]) {
      this._communication.removeHabboConnectionMessageEvent(event);
      event.dispose();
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
  selectRoom(container, room, row) {
    let childByName = this._selection?.row.findChildByName("selection");
    if (childByName != null) {
      childByName.visible = false;
    }
    let childByName2 = row.findChildByName("selection");
    if (childByName2 != null) {
      childByName2.visible = true;
    }
    this._selection = { room, row };
    this.setCaption(container, "selected_room_name", room.roomName);
    this.setCaption(container, "room_owner", room.ownerName);
    this.updateRoomPreview(container, room);
    this.requestRoomPreview(room.roomId);
    let childByName3 = container.findChildByName("room_thumbnail");
    let property = this._inventory.getProperty("navigator.thumbnail.url_base");
    let thumbnailUrl = property ? `${property}${room.roomId}.png` : "";
    if (childByName3 instanceof StaticBitmapWrapperController && childByName3.assetUri !== thumbnailUrl) {
      childByName3.assetUri = "";
      childByName3.assetUri = thumbnailUrl;
    }
  }
  requestRoomPreview(roomId) {
    clearTimeout(this._previewRequestTimer);
    !this._previews.has(roomId) &&
      (this._previewRequestTimer = setTimeout(() => {
        let lastRequestTime = this._previewRequestTimes.get(roomId) ?? Number.NEGATIVE_INFINITY;
        if (
          this._inventory.view?.getCategoryViewId() === InventoryCategory.FURNI_BY_ROOM &&
          this._container?.visible &&
          this._selection?.room.roomId === roomId &&
          Date.now() - lastRequestTime >= FurniByRoomModel.PREVIEW_REQUEST_COOLDOWN_MS &&
          this._communication.connection?.send(new GetGuestRoomMessageComposer(roomId, false, false))
        ) {
          this._previewRequestTimes.set(roomId, Date.now());
        }
      }, FurniByRoomModel.PREVIEW_REQUEST_DELAY_MS));
  }
  updateRoomPreview(container, room) {
    let preview = this._previews.get(room.roomId);
    this.setCaption(container, "room_description", preview?.description ?? "");
    let childByName = container.findChildByName("room_owner_link");
    let childByName2 = container.findChildByName("room_owner");
    let hasOwner = (preview?.ownerId ?? 0) > 0;
    childByName?.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, hasOwner);
    if (childByName2 instanceof TextController) {
      childByName2.underline = hasOwner;
    }
    let childByName3 = container.findChildByName("pickup_furni");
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
    let title = this.text("inventory.furnibyroom.pickupfurnifromhere", "Pick up furni from here");
    let localizationWithParams =
      this._inventory.localization?.getLocalizationWithParams(
        "inventory.furnibyroom.pickupall.description",
        "",
        "roomname",
        room.roomName,
      ) || `Are you sure you want to pick up all your furni from ${room.roomName}?`;
    let dialogFlags =
      HabboAlertDialogFlag.TEXT_TITLE |
      HabboAlertDialogFlag.TEXT_SUMMARY |
      HabboAlertDialogFlag.BUTTON_OK |
      HabboAlertDialogFlag.BUTTON_CANCEL;
    this._pickupConfirm = windowManager.confirm(title, localizationWithParams, dialogFlags, (dialog, windowEvent) => {
      if (dialog === this._pickupConfirm) {
        this._pickupConfirm?.dispose();
        this._pickupConfirm = null;
        if (windowEvent instanceof WindowEvent && windowEvent.type === WindowEvent.WINDOW_EVENT_OK) {
          this.pickUpAllFurni(room);
        }
      }
    });
  }
  isFrozen(room) {
    return (this._previews.get(room.roomId)?.doorMode ?? room.doorMode) === RoomSettingsData.DOORMODE_FROZEN;
  }
  pickUpAllFurni(room) {
    if (
      !this._rooms?.some((listedRoom) => listedRoom.roomId === room.roomId) ||
      this.isFrozen(room) ||
      this._communication.connection?.send(new PickUpAllItemsFromRoomComposer(room.roomId)) !== true
    ) {
      this.showFurniByRoomError(this.text("generic.error", "Something went wrong."));
      return;
    }
    let timer = setTimeout(() => this.onPickupAllResult(room.roomId, false), FurniByRoomModel.PICKUP_TIMEOUT_MS);
    this._pendingPickup = { roomId: room.roomId, timer };
    this._container?.findChildByName("pickup_furni")?.disable();
  }
  onPickupAllResult(roomId, success) {
    if (this._pendingPickup?.roomId === roomId) {
      clearTimeout(this._pendingPickup.timer);
      this._pendingPickup = null;
      this._container?.findChildByName("pickup_furni")?.enable();
      if (success) {
        this._refreshState = "scheduled";
        this.scheduleRefresh();
      } else {
        this.showFurniByRoomError(this.text("generic.error", "Something went wrong."));
      }
    }
  }
  showFurniByRoomError(message) {
    this._inventory.windowManager?.alert(this.text("generic.error_title", "Oops!"), message, 0, null);
  }
  get list() {
    let childByName = this._container?.findChildByName("room_list");
    return childByName instanceof ScrollableItemListWindow ? childByName : null;
  }
  setCaption(container, windowName, caption) {
    let childByName = container.findChildByName(windowName);
    if (childByName != null) {
      childByName.caption = caption;
    }
  }
  text(key, defaultText) {
    return this._inventory.localization?.getLocalization(key, defaultText) ?? defaultText;
  }
};
