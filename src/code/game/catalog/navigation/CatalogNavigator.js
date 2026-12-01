var CatalogNavigator = class CatalogNavigator {
  constructor(e, t, r) {
    this._catalog = e;
    this._container = t;
    this._catalogType = r;
    let a = this._container?.findChildByName("navigationList");
    if (a == null) throw new Error("CatalogNavigator requires navigationList.");
    this._list = a;
    this._topItemTemplate = this._list.removeListItem(
      this._list.getListItemByName(`${this._catalogType.toLowerCase()}_topitem_template`),
    );
    this._subItemTemplate = this._list.removeListItem(
      this._list.getListItemByName(`${this._catalogType.toLowerCase()}_subitem_template`),
    );
    this._listTemplate = this._list.removeListItem(
      this._list.getListItemByName(`${this._catalogType.toLowerCase()}_list_template`),
    );
    this._tabs = this._container?.findChildByName("tab_context");
    if (this._tabs != null) {
      if (this._catalog?.useNonTabbedCatalog(this._catalogType)) {
        this._tabs.visible = false;
      } else {
        this._topViewSelector = new TopViewSelector(this, this._tabs);
      }
    }
  }
  static {
    __name(this, "CatalogNavigator");
  }
  static DUMMY_PAGE_ID_FOR_OFFER_SEARCH = -12345678;
  _tabs;
  _list;
  _index = null;
  _currentNodes = [];
  _offersToNodes = new Map();
  _topItemTemplate;
  _subItemTemplate;
  _listTemplate;
  _topViewSelector = null;
  get catalog() {
    if (this._catalog == null) throw new Error("CatalogNavigator catalog is not available.");
    return this._catalog;
  }
  get initialized() {
    return this._index != null;
  }
  get listTemplate() {
    return this._listTemplate;
  }
  get isDeepHierarchy() {
    return this._catalog?.getBoolean("catalog.deep.hierarchy") ?? false;
  }
  dispose() {
    this._index?.dispose();
    this._index = null;
    this._offersToNodes.clear();
    this._currentNodes = [];
    this._catalog = null;
    this._container = null;
    this._tabs = null;
    this._topItemTemplate = null;
    this._subItemTemplate = null;
    this._listTemplate = null;
    this._topViewSelector = null;
  }
  buildCatalogIndex(e) {
    this._index?.dispose();
    this._offersToNodes.clear();
    let t = this._catalogType === CatalogType.NORMAL ? CatalogNavigator.findMarketplaceParent(e) : null;
    this._index = this.buildIndexNode(e, 0, null, t);
  }
  showIndex() {
    if (this._index != null) {
      this._list.removeListItems();
      this._topViewSelector?.clearTabs();
      if (this._catalog?.useNonTabbedCatalog(this._catalogType)) {
        if (this._topViewSelector == null) {
          this.showNodeContent(this._index.children[0] ?? null);
        }
      } else
        for (let e of this._index.children)
          if (e.visible && e instanceof CatalogNodeRenderable) {
            this._topViewSelector?.addTabItem(e);
          }
      this._topViewSelector?.selectTabByIndex(0);
    }
  }
  showNodeContent(e) {
    if (this._index != null && (this._list.removeListItems(), !(e == null || !e.visible)))
      if (e.children.length > 0) {
        for (let r of e.children)
          if (r.visible && r instanceof CatalogNodeRenderable) {
            r.addToList(this._list);
          }
        let t = this.getPathToNodeWithLayout(e);
        if (t.length > 0)
          for (let r = 0; r < t.length; r++) {
            let a = t[r];
            if (r === t.length - 1 || this._currentNodes.indexOf(a) === -1) {
              this.activateNode(a);
            }
          }
        else this.openCatalogPage(e);
      } else this.openCatalogPage(e);
  }
  activateNode(e) {
    let t = this._currentNodes.indexOf(e) >= 0;
    let r = e.isOpen;
    let a = [];
    for (let s of this._currentNodes) {
      s.deactivate();
      if (s.depth < e.depth) {
        a.push(s);
      } else {
        s.close();
      }
    }
    this._currentNodes = a;
    e.activate();
    if (t && r) {
      e.close();
    } else {
      e.open();
    }
    if (this._currentNodes.indexOf(e) < 0) {
      this._currentNodes.push(e);
    }
    if (e.isBranch) {
      (e.parent instanceof CatalogNodeRenderable ? e.parent : null)?.updateChildListHeight();
      let o = 0;
      let d = 0;
      for (let c = 0; c < this._list.numListItems; c++)
        if (this._list.getListItemAt(c)?.visible) {
          d += this._list.getListItemAt(c)?.height ?? 0;
        }
      for (let c of this._currentNodes) o += c.offsetV;
      if (o - this._list.height > 0 && d > 0) {
        this._list.scrollV = o / d;
      }
    }
    if (e.pageId >= 0 || getPrivateMarketplacePage(e.pageId) != null) {
      this.openCatalogPage(e);
    }
  }
  openPage(e) {
    let t = this.getNodeByName(e);
    if (t != null && t.visible) {
      this._catalog?.loadCatalogPage(t.pageId, -1, this._catalogType);
      this.openNavigatorAtNode(t);
    } else {
      if (t != null && !t.visible) {
        this._catalog?.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.CATALOG_INVISIBLE_PAGE_VISITED));
      }
      this.loadFrontPage();
    }
  }
  openPageById(e, t) {
    if (!this.initialized) {
      this._catalog?.openCatalogPageById(e, t, this._catalogType);
      return;
    }
    let r = null;
    if (e === CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH) {
      r = this.getNodesByOfferId(t, true)?.[0] ?? null;
    } else {
      r = this.getNodeById(e);
    }
    if (r != null) {
      this._catalog?.loadCatalogPage(r.pageId, t, this._catalogType);
      this.openNavigatorAtNode(r);
    }
  }
  openPageByOfferId(e) {
    if (!this.initialized) {
      this._catalog?.openCatalogPageById(CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH, e, this._catalogType);
      return;
    }
    let t = this.getNodesByOfferId(e)?.[0] ?? null;
    if (t != null) {
      this._catalog?.loadCatalogPage(t.pageId, e, this._catalogType);
      this.openNavigatorAtNode(t);
    }
  }
  deactivateCurrentNode() {
    for (let e of this._currentNodes) {
      e.deactivate();
      e.close();
    }
    this._currentNodes = [];
  }
  filter(e, t, r = null) {
    if (this._index == null) return;
    let a = new Map();
    CatalogNavigator.markSearchNodes(e, t, r, this._index, a);
    this.deactivateCurrentNode();
    this._list.removeListItems();
    this.addSearchNodesToList(this._index, a, 1);
  }
  loadFrontPage() {
    if (this._index == null) return;
    let e = this.getFirstNavigable(this._index);
    if (e != null) {
      this.showNodeContent(e);
    }
  }
  getNodesByOfferId(e, t = false) {
    let r = this._offersToNodes.get(e) ?? null;
    if (r == null) return null;
    if (!t) return r;
    let a = r.filter((s) => s.visible);
    return a.length > 0 ? a : null;
  }
  getNodeByName(e) {
    return this._index != null ? this.getFirstNodeByName(e, this._index) : null;
  }
  getOptionalNodeByName(e) {
    return this._index != null ? this.getFirstNodeByName(e, this._index) : null;
  }
  getNodeById(e, t = null) {
    let r = t ?? this._index;
    if (r == null) return null;
    if (r.pageId === e && r !== this._index) return r;
    for (let a of r.children) {
      let s = this.getNodeById(e, a);
      if (s != null) return s;
    }
    return null;
  }
  getItemTemplate(e) {
    return this.isDeepHierarchy
      ? e > 2
        ? this._subItemTemplate
        : this._topItemTemplate
      : e === 1
        ? this._topItemTemplate
        : this._subItemTemplate;
  }
  getPathToNodeWithLayout(e) {
    for (let t of e.children)
      if (t.visible) {
        if (t.pageId >= 0 || getPrivateMarketplacePage(t.pageId) != null) return [t];
        if (t.isBranch) {
          let r = this.getPathToNodeWithLayout(t);
          if (r.length > 0) {
            r.unshift(t);
            return r;
          }
        }
      }
    return [];
  }
  openCategoryForNode(e) {
    let t = e.parent;
    for (; t != null && t.parent != null && t.parent.pageName !== "root";) t = t.parent;
    if (this._topViewSelector != null && t?.parent != null) {
      let r = t.parent.children.indexOf(t);
      this._topViewSelector.selectTabByIndex(r);
    }
    this.showNodeContent(t);
    return t ?? e;
  }
  openCatalogPage(e) {
    this._catalog?.loadCatalogPage(e.pageId, -1, this._catalogType);
    this._catalog?.events.dispatchEvent?.(new CatalogPageOpenedEvent(e.pageId, e.localization));
  }
  openNavigatorAtNode(e) {
    this.deactivateCurrentNode();
    let t = e.parent;
    for (; t != null && t.parent != null;) {
      t.open();
      t = t.parent;
    }
    this.openCategoryForNode(e);
    this.activateNode(e);
  }
  getFirstNavigable(e) {
    if (e.visible && e !== this._index) return e;
    for (let t of e.children) {
      let r = this.getFirstNavigable(t);
      if (r != null) return r;
    }
    return null;
  }
  buildIndexNode(e, t, r, a) {
    let s = e.visible ? new CatalogNodeRenderable(this, e, t, r) : new CatalogNode(this, e, t, r);
    for (let d of s.offerIds) {
      let c = this._offersToNodes.get(d) ?? [];
      c.push(s);
      this._offersToNodes.set(d, c);
    }
    let o = e === a ? this.getMarketplaceChildren(e) : e.children;
    for (let d of o) s.addChild(this.buildIndexNode(d, t + 1, s, a));
    return s;
  }
  static findMarketplaceParent(e) {
    if (e.visible && e.children.some((t) => t.visible && t.pageName === "marketplace_offers")) return e;
    for (let t of e.children) {
      if (!t.visible) continue;
      let r = CatalogNavigator.findMarketplaceParent(t);
      if (r != null) return r;
    }
    return null;
  }
  getMarketplaceChildren(e) {
    let t = e.children.find((c) => c.visible && c.pageName === "marketplace_offers");
    if (t == null) return e.children;
    let r = e.children.find(
      (c) => c.visible && (c.pageName === "martketplace_my_sales" || c.pageName === "marketplace_my_sales"),
    );
    let [a, s] = privateMarketplacePages.map((c) => ({
      pageId: c.pageId,
      pageName: c.pageName,
      localization: this._catalog?.localization?.getLocalization(c.pageLocalizationKey, c.title) ?? c.title,
      visible: true,
      icon: c.direction === "sent" ? (r?.icon ?? t.icon) : t.icon,
      offerIds: [],
      children: [],
    }));
    let o = e.children.findIndex((c) => c === t || c === r);
    let d = e.children.filter((c) => c !== t && c !== r);
    d.splice(o, 0, t, a, ...(r == null ? [] : [r]), s);
    return d;
  }
  getFirstNodeByName(e, t) {
    if (t.pageName === e && t !== this._index) return t;
    for (let r of t.children) {
      let a = this.getFirstNodeByName(e, r);
      if (a != null) return a;
    }
    return null;
  }
  addSearchNodesToList(e, t, r) {
    for (let a of e.children)
      if (a.visible && t.get(a) === true && a instanceof CatalogNodeRenderable) {
        a.addSearchResultToList(this._list, r + 1);
        this.addSearchNodesToList(a, t, r + 1);
      } else {
        this.addSearchNodesToList(a, t, r);
      }
  }
  static markSearchNodes(e, t, r, a, s) {
    if (CatalogNavigator.isNavigableNode(a) && CatalogNavigator.isSearchMatch(e, t, r, a)) {
      CatalogNavigator.includeVisibleSubtree(a, s);
      return true;
    }
    let o = false;
    for (let d of a.children)
      if (CatalogNavigator.markSearchNodes(e, t, r, d, s)) {
        o = true;
      }
    if (o && CatalogNavigator.isNavigableNode(a)) {
      s.set(a, true);
    }
    return o;
  }
  static includeVisibleSubtree(e, t) {
    if (CatalogNavigator.isNavigableNode(e)) {
      t.set(e, true);
    }
    for (let r of e.children) CatalogNavigator.includeVisibleSubtree(r, t);
  }
  static isNavigableNode(e) {
    return e.visible && (e.pageId > 0 || getPrivateMarketplacePage(e.pageId) != null);
  }
  static isSearchMatch(e, t, r, a) {
    if (r?.get(a.pageId) === true) return true;
    let s = [a.pageName, a.localization]
      .join(" ")
      .toLowerCase()
      .replace(/[\s_-]+/gi, "");
    if (s.indexOf(e) > -1) return true;
    for (let o of t) if (s.indexOf(o) >= 0) return true;
    return false;
  }
};
