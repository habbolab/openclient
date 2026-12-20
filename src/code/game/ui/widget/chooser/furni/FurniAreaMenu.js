var FurniAreaMenu = class FurniAreaMenu {
  constructor(widget, list, anchor, rowHeight, rowColor) {
    this._widget = widget;
    this._list = list;
    this._anchor = anchor;
    this._rowHeight = rowHeight;
    this._rowColor = rowColor;
  }
  static {
    __name(this, "FurniAreaMenu");
  }
  _hoveredRow = null;
  static open(widget, handler, userHandler, objects, globalPoint) {
    let container = handler.container;
    let roomEngine = container?.roomEngine;
    let roomId = container?.roomSession?.roomId;
    let content = widget.assets?.getAssetByName("furni_area_menu")?.content;
    if (objects.length === 0 || roomEngine == null || roomId == null || !(content instanceof xmlFactory)) return null;
    let listWindow = widget.windowManager?.buildFromXML(content);
    if (!(listWindow instanceof ScrollableItemListWindow) || listWindow.parent == null) {
      listWindow?.dispose();
      return null;
    }
    let rowTemplate = listWindow.removeListItemAt(0);
    if (!(rowTemplate instanceof RegionController)) {
      rowTemplate?.dispose();
      listWindow.dispose();
      return null;
    }
    let anchor = globalPoint.clone();
    listWindow.parent.convertPointFromGlobalToLocalSpace(anchor);
    let furniAreaMenu = new FurniAreaMenu(widget, listWindow, anchor, rowTemplate.height, rowTemplate.color);
    let config = container?.config;
    let closeAfterClickKey = "overlapping.furni.selector.closeafterclick.desktop.enabled";
    let closeAfterClick = !config?.propertyExists(closeAfterClickKey) || config.getBoolean(closeAfterClickKey);
    let userChooserEnabled = userHandler != null && !userHandler.isChooserDisabled();
    for (let { object: roomObject, category } of objects) {
      let isUser = category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
      let chooserItem = isUser
        ? userChooserEnabled
          ? userHandler.createChooserItem(roomObject.getId())
          : null
        : handler.createChooserItem(roomObject, category);
      if (chooserItem == null || (!isUser && chooserItem.id <= 0)) continue;
      let isBlocked = isUser && userHandler?.isUserBlocked(chooserItem.id);
      let rowCaption = isBlocked
        ? (container?.localization?.getLocalization("infostand.blocked_user", "Blocked user") ?? "Blocked user")
        : chooserItem.name;
      let row = rowTemplate.clone();
      row.name = `${category}-${chooserItem.id}`;
      row.toolTipCaption = rowCaption;
      let childByName = row.findChildByName("furni_name");
      if (childByName != null) {
        childByName.caption = rowCaption;
      }
      row.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.ARROW_LINK);
      let hoverHandler = __name(() => furniAreaMenu.hoverRow(row, chooserItem), "hoverFurniRow");
      row.addEventListener(WindowMouseEvent.OVER, hoverHandler);
      row.addEventListener(WindowMouseEvent.MOVE, hoverHandler);
      row.addEventListener(WindowMouseEvent.OUT, () => {
        if (furniAreaMenu._hoveredRow === row) {
          furniAreaMenu.clearHover();
        }
      });
      row.addEventListener(WindowMouseEvent.CLICK, () => {
        furniAreaMenu.clearHover();
        if (closeAfterClick) {
          widget.closeAreaMenu();
        }
        !(isUser && userHandler?.isChooserDisabled()) && widget.choose(chooserItem.id, category);
      });
      listWindow.addListItem(row);
      if (!isBlocked) {
        FurniAreaMenu.loadRowIcon(
          row,
          roomObject,
          category,
          roomEngine,
          roomId,
          container?.avatarRenderManager_ ?? null,
        );
      }
    }
    rowTemplate.dispose();
    return listWindow.numListItems === 0
      ? (furniAreaMenu.dispose(), null)
      : (furniAreaMenu.layout(),
        listWindow.scrollableWindow.addEventListener(WindowEvent.WINDOW_EVENT_SCROLL, () => furniAreaMenu.clearHover()),
        listWindow.activate(),
        furniAreaMenu);
  }
  static loadRowIcon(row, roomObject, category, roomEngine, roomId, avatarRenderManager) {
    let childByName = row.findChildByName("furni_icon");
    let childByName2 = row.findChildByName("placeholder");
    if (!(childByName instanceof BitmapWrapperController)) return;
    let isUserAvatar =
      category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
      RoomObjectUserTypes.getVisualizationType(roomObject.getType()) === RoomObjectUserTypes.USER;
    childByName.disposesBitmap = true;
    let paint = __name((bitmap) => {
      if (childByName.disposed) {
        bitmap.dispose();
        return;
      }
      let scale = isUserAvatar ? 1 : Math.min(1, childByName.width / bitmap.width, childByName.height / bitmap.height);
      childByName.zoomX = childByName.zoomY = scale;
      childByName.bitmap = bitmap;
      if (childByName2 != null) {
        childByName2.visible = false;
      }
    }, "paint");
    if (isUserAvatar) {
      let string = roomObject.getModel()?.getString(RoomObjectVariableEnum.AVATAR_FIGURE);
      if (!string || avatarRenderManager == null) return;
      let p = {
        get disposed() {
          return childByName.disposed;
        },
        dispose() {},
        avatarImageReady() {
          if (childByName.disposed) return;
          let avatarImage = avatarRenderManager.createAvatarImage(string, AvatarScaleType.LARGE, null, p);
          if (avatarImage != null) {
            if (!avatarImage.isPlaceholder()) {
              paint(HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, ImageDirectionEnum.SOUTH, 1));
            }
            avatarImage.dispose();
          }
        },
      };
      p.avatarImageReady();
      return;
    }
    let imageListener = {
      imageReady: __name((u, bitmap) => paint(bitmap), "imageReady"),
      imageFailed: __name(() => {}, "imageFailed"),
    };
    let imageResult;
    if (category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
      imageResult = roomEngine.getRoomObjectImage(
        roomId,
        roomObject.getId(),
        category,
        new Vector3d(180),
        64,
        imageListener,
      );
    else {
      let model = roomObject.getModel();
      if (model == null) return;
      let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
      if (!Number.isFinite(number)) return;
      imageResult =
        category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
          ? roomEngine.getWallItemIcon(number, imageListener, model.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS))
          : roomEngine.getFurnitureIcon(number, imageListener);
    }
    if (imageResult?.data != null) {
      paint(imageResult.data);
    }
  }
  remove(objectId, category) {
    let listItemByName = this._list.getListItemByName(`${category}-${objectId}`);
    if (listItemByName != null) {
      this.clearHover();
      this._list.removeListItem(listItemByName);
      listItemByName.dispose();
      if (this._list.numListItems === 0) {
        this._widget.closeAreaMenu();
      } else {
        this.layout();
      }
    }
  }
  hoverRow(hoveredRow, chooserItem) {
    if (this._hoveredRow !== hoveredRow) {
      if (this._hoveredRow != null) {
        this._hoveredRow.color = this._rowColor;
      }
      this._hoveredRow = hoveredRow;
      hoveredRow.color = 4283327600;
      this._widget.itemHoverCallback?.(this, chooserItem);
    }
  }
  clearHover() {
    if (this._hoveredRow != null) {
      this._hoveredRow.color = this._rowColor;
      this._hoveredRow = null;
      this._widget.itemHoverCallback?.(this, null);
    }
  }
  layout() {
    let list = this._list;
    let parent = list.parent;
    if (parent == null) return;
    let visibleRows = Math.min(8, list.numListItems);
    list.height = Math.min(parent.height, visibleRows * this._rowHeight + (visibleRows - 1) * list.spacing);
    list.width = Math.min(list.width, parent.width);
    for (let i = 0; i < list.numListItems; i++) {
      let item = list.getListItemAt(i);
      if (item != null) {
        item.width = list.scrollableWindow.width;
      }
    }
    let preferredX = this._anchor.x + 12;
    list.x = Math.max(0, preferredX + list.width <= parent.width ? preferredX : this._anchor.x - list.width - 12);
    list.y = Math.max(
      0,
      Math.min(
        parent.height - list.height,
        this._anchor.y >= list.height + 6 ? this._anchor.y - list.height - 6 : this._anchor.y + 6,
      ),
    );
  }
  dispose() {
    this.clearHover();
    this._list.dispose();
  }
};
