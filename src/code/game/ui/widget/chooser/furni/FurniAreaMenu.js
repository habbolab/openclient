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
  static open(e, t, r, a, s) {
    let container = t.container;
    let roomEngine = container?.roomEngine;
    let roomId = container?.roomSession?.roomId;
    let content = e.assets?.getAssetByName("furni_area_menu")?.content;
    if (a.length === 0 || roomEngine == null || roomId == null || !(content instanceof xmlFactory)) return null;
    let l = e.windowManager?.buildFromXML(content);
    if (!(l instanceof ScrollableItemListWindow) || l.parent == null) {
      l?.dispose();
      return null;
    }
    let b = l.removeListItemAt(0);
    if (!(b instanceof RegionController)) {
      b?.dispose();
      l.dispose();
      return null;
    }
    let _ = s.clone();
    l.parent.convertPointFromGlobalToLocalSpace(_);
    let furniAreaMenu = new FurniAreaMenu(e, l, _, b.height, b.color);
    let config = container?.config;
    let m = "overlapping.furni.selector.closeafterclick.desktop.enabled";
    let v = !config?.propertyExists(m) || config.getBoolean(m);
    let w = r != null && !r.isChooserDisabled();
    for (let { object: I, category: C } of a) {
      let W = C === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
      let T = W ? (w ? r.createChooserItem(I.getId()) : null) : t.createChooserItem(I, C);
      if (T == null || (!W && T.id <= 0)) continue;
      let k = W && r?.isUserBlocked(T.id);
      let S = k
        ? (container?.localization?.getLocalization("infostand.blocked_user", "Blocked user") ?? "Blocked user")
        : T.name;
      let V = b.clone();
      V.name = `${C}-${T.id}`;
      V.toolTipCaption = S;
      let childByName = V.findChildByName("furni_name");
      if (childByName != null) {
        childByName.caption = S;
      }
      V.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.ARROW_LINK);
      let X = __name(() => furniAreaMenu.hoverRow(V, T), "hoverFurniRow");
      V.addEventListener(WindowMouseEvent.OVER, X);
      V.addEventListener(WindowMouseEvent.MOVE, X);
      V.addEventListener(WindowMouseEvent.OUT, () => {
        if (furniAreaMenu._hoveredRow === V) {
          furniAreaMenu.clearHover();
        }
      });
      V.addEventListener(WindowMouseEvent.CLICK, () => {
        furniAreaMenu.clearHover();
        if (v) {
          e.closeAreaMenu();
        }
        !(W && r?.isChooserDisabled()) && e.choose(T.id, C);
      });
      l.addListItem(V);
      if (!k) {
        FurniAreaMenu.loadRowIcon(V, I, C, roomEngine, roomId, container?.avatarRenderManager_ ?? null);
      }
    }
    b.dispose();
    return l.numListItems === 0
      ? (furniAreaMenu.dispose(), null)
      : (furniAreaMenu.layout(),
        l.scrollableWindow.addEventListener(WindowEvent.WINDOW_EVENT_SCROLL, () => furniAreaMenu.clearHover()),
        l.activate(),
        furniAreaMenu);
  }
  static loadRowIcon(e, t, r, a, s, o) {
    let childByName = e.findChildByName("furni_icon");
    let childByName2 = e.findChildByName("placeholder");
    if (!(childByName instanceof BitmapWrapperController)) return;
    let f =
      r === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
      RoomObjectUserTypes.getVisualizationType(t.getType()) === RoomObjectUserTypes.USER;
    childByName.disposesBitmap = true;
    let l = __name((u) => {
      if (childByName.disposed) {
        u.dispose();
        return;
      }
      let p = f ? 1 : Math.min(1, childByName.width / u.width, childByName.height / u.height);
      childByName.zoomX = childByName.zoomY = p;
      childByName.bitmap = u;
      if (childByName2 != null) {
        childByName2.visible = false;
      }
    }, "paint");
    if (f) {
      let string = t.getModel()?.getString(RoomObjectVariableEnum.AVATAR_FIGURE);
      if (!string || o == null) return;
      let p = {
        get disposed() {
          return childByName.disposed;
        },
        dispose() {},
        avatarImageReady() {
          if (childByName.disposed) return;
          let avatarImage = o.createAvatarImage(string, AvatarScaleType.LARGE, null, p);
          if (avatarImage != null) {
            if (!avatarImage.isPlaceholder()) {
              l(HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, ImageDirectionEnum.SOUTH, 1));
            }
            avatarImage.dispose();
          }
        },
      };
      p.avatarImageReady();
      return;
    }
    let b = { imageReady: __name((u, p) => l(p), "imageReady"), imageFailed: __name(() => {}, "imageFailed") };
    let _;
    if (r === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER)
      _ = a.getRoomObjectImage(s, t.getId(), r, new Vector3d(180), 64, b);
    else {
      let model = t.getModel();
      if (model == null) return;
      let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
      if (!Number.isFinite(number)) return;
      _ =
        r === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
          ? a.getWallItemIcon(number, b, model.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS))
          : a.getFurnitureIcon(number, b);
    }
    if (_?.data != null) {
      l(_.data);
    }
  }
  remove(e, t) {
    let listItemByName = this._list.getListItemByName(`${t}-${e}`);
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
  hoverRow(hoveredRow, t) {
    if (this._hoveredRow !== hoveredRow) {
      if (this._hoveredRow != null) {
        this._hoveredRow.color = this._rowColor;
      }
      this._hoveredRow = hoveredRow;
      hoveredRow.color = 4283327600;
      this._widget.itemHoverCallback?.(this, t);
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
    let r = Math.min(8, list.numListItems);
    list.height = Math.min(parent.height, r * this._rowHeight + (r - 1) * list.spacing);
    list.width = Math.min(list.width, parent.width);
    for (let i = 0; i < list.numListItems; i++) {
      let o = list.getListItemAt(i);
      if (o != null) {
        o.width = list.scrollableWindow.width;
      }
    }
    let a = this._anchor.x + 12;
    list.x = Math.max(0, a + list.width <= parent.width ? a : this._anchor.x - list.width - 12);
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
