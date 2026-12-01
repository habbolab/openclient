var FurniAreaMenu = class FurniAreaMenu {
  constructor(e, t, r, a, s) {
    this._widget = e;
    this._list = t;
    this._anchor = r;
    this._rowHeight = a;
    this._rowColor = s;
  }
  static {
    __name(this, "FurniAreaMenu");
  }
  _hoveredRow = null;
  static open(e, t, r, a, s) {
    let o = t.container;
    let d = o?.roomEngine;
    let c = o?.roomSession?.roomId;
    let f = e.assets?.getAssetByName("furni_area_menu")?.content;
    if (a.length === 0 || d == null || c == null || !(f instanceof xmlFactory)) return null;
    let l = e.windowManager?.buildFromXML(f);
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
    let u = new FurniAreaMenu(e, l, _, b.height, b.color);
    let p = o?.config;
    let m = "overlapping.furni.selector.closeafterclick.desktop.enabled";
    let v = !p?.propertyExists(m) || p.getBoolean(m);
    let w = r != null && !r.isChooserDisabled();
    for (let { object: I, category: C } of a) {
      let E = C === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER;
      let R = E ? (w ? r.createChooserItem(I.getId()) : null) : t.createChooserItem(I, C);
      if (R == null || (!E && R.id <= 0)) continue;
      let k = E && r?.isUserBlocked(R.id);
      let S = k
        ? (o?.localization?.getLocalization("infostand.blocked_user", "Blocked user") ?? "Blocked user")
        : R.name;
      let G = b.clone();
      G.name = `${C}-${R.id}`;
      G.toolTipCaption = S;
      let z = G.findChildByName("furni_name");
      if (z != null) {
        z.caption = S;
      }
      G.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.ARROW_LINK);
      let Y = __name(() => u.hoverRow(G, R), "hoverFurniRow");
      G.addEventListener(WindowMouseEvent.OVER, Y);
      G.addEventListener(WindowMouseEvent.MOVE, Y);
      G.addEventListener(WindowMouseEvent.OUT, () => {
        if (u._hoveredRow === G) {
          u.clearHover();
        }
      });
      G.addEventListener(WindowMouseEvent.CLICK, () => {
        u.clearHover();
        if (v) {
          e.closeAreaMenu();
        }
        !(E && r?.isChooserDisabled()) && e.choose(R.id, C);
      });
      l.addListItem(G);
      if (!k) {
        FurniAreaMenu.loadRowIcon(G, I, C, d, c, o?.avatarRenderManager_ ?? null);
      }
    }
    b.dispose();
    return l.numListItems === 0
      ? (u.dispose(), null)
      : (u.layout(),
        l.scrollableWindow.addEventListener(WindowEvent.WINDOW_EVENT_SCROLL, () => u.clearHover()),
        l.activate(),
        u);
  }
  static loadRowIcon(e, t, r, a, s, o) {
    let d = e.findChildByName("furni_icon");
    let c = e.findChildByName("placeholder");
    if (!(d instanceof BitmapWrapperController)) return;
    let f =
      r === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER &&
      RoomObjectUserTypes.getVisualizationType(t.getType()) === RoomObjectUserTypes.USER;
    d.disposesBitmap = true;
    let l = __name((u) => {
      if (d.disposed) {
        u.dispose();
        return;
      }
      let p = f ? 1 : Math.min(1, d.width / u.width, d.height / u.height);
      d.zoomX = d.zoomY = p;
      d.bitmap = u;
      if (c != null) {
        c.visible = false;
      }
    }, "paint");
    if (f) {
      let u = t.getModel()?.getString(RoomObjectVariableEnum.AVATAR_FIGURE);
      if (!u || o == null) return;
      let p = {
        get disposed() {
          return d.disposed;
        },
        dispose() {},
        avatarImageReady() {
          if (d.disposed) return;
          let m = o.createAvatarImage(u, AvatarScaleType.LARGE, null, p);
          if (m != null) {
            if (!m.isPlaceholder()) {
              l(HabboFaceFocuser.focusUserFace(m, AvatarSetType.HEAD, ImageDirectionEnum.SOUTH, 1));
            }
            m.dispose();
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
      let u = t.getModel();
      if (u == null) return;
      let p = u.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
      if (!Number.isFinite(p)) return;
      _ =
        r === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
          ? a.getWallItemIcon(p, b, u.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS))
          : a.getFurnitureIcon(p, b);
    }
    if (_?.data != null) {
      l(_.data);
    }
  }
  remove(e, t) {
    let r = this._list.getListItemByName(`${t}-${e}`);
    if (r != null) {
      this.clearHover();
      this._list.removeListItem(r);
      r.dispose();
      if (this._list.numListItems === 0) {
        this._widget.closeAreaMenu();
      } else {
        this.layout();
      }
    }
  }
  hoverRow(e, t) {
    if (this._hoveredRow !== e) {
      if (this._hoveredRow != null) {
        this._hoveredRow.color = this._rowColor;
      }
      this._hoveredRow = e;
      e.color = 4283327600;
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
    let e = this._list;
    let t = e.parent;
    if (t == null) return;
    let r = Math.min(8, e.numListItems);
    e.height = Math.min(t.height, r * this._rowHeight + (r - 1) * e.spacing);
    e.width = Math.min(e.width, t.width);
    for (let s = 0; s < e.numListItems; s++) {
      let o = e.getListItemAt(s);
      if (o != null) {
        o.width = e.scrollableWindow.width;
      }
    }
    let a = this._anchor.x + 12;
    e.x = Math.max(0, a + e.width <= t.width ? a : this._anchor.x - e.width - 12);
    e.y = Math.max(
      0,
      Math.min(
        t.height - e.height,
        this._anchor.y >= e.height + 6 ? this._anchor.y - e.height - 6 : this._anchor.y + 6,
      ),
    );
  }
  dispose() {
    this.clearHover();
    this._list.dispose();
  }
};
