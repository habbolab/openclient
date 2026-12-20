var StackedAdditionStack = class StackedAdditionStack {
  static {
    __name(this, "StackedAdditionStack");
  }
  static STACK_SPACING = 4;
  _entries = [];
  _bitmap_ = null;
  _disposed = false;
  _layoutAnimating = false;
  _layoutDirty = false;
  _lastHadVisibleEntries = false;
  _requiresAnimationTick = false;
  _sortNeeded = false;
  get isEmpty() {
    return this._entries.length === 0;
  }
  get disposed() {
    return this._disposed;
  }
  get isIdleInvisible() {
    return (
      !this._lastHadVisibleEntries &&
      !this._layoutDirty &&
      !this._layoutAnimating &&
      !this.hasLayoutContributingAdditions()
    );
  }
  get isCachedIdle() {
    return !this._layoutDirty && !this._layoutAnimating && !this._requiresAnimationTick;
  }
  add(stackedAddition, t, r = 0, a = 0, s = "", o = 0) {
    for (let d of this._entries)
      if (d.addition === stackedAddition) {
        let c = s ?? "";
        if (d.layer !== t || d.stackOrder !== o || d.createdAt !== r || d.configId !== a || d.variableId !== c) {
          d.layer = t;
          d.stackOrder = o | 0;
          d.createdAt = r;
          d.configId = a;
          d.variableId = c;
          this._sortNeeded = true;
          this._layoutDirty = true;
          this._requiresAnimationTick = true;
        }
        return;
      }
    this.remove(stackedAddition.id);
    stackedAddition.isPartOfStack = true;
    this._entries.push(new StackedAdditionEntry(stackedAddition, t, r, a, s, o));
    this._layoutDirty = true;
    this._sortNeeded = true;
    this._requiresAnimationTick = true;
  }
  remove(e) {
    for (let i = this._entries.length - 1; i >= 0; i--) {
      let r = this._entries[i];
      if (r.addition.id === e) {
        this._entries.splice(i, 1);
        r.dispose();
        this._layoutDirty = true;
        this._requiresAnimationTick = true;
      }
    }
  }
  get(e) {
    for (let t of this._entries) if (t.addition.id === e) return t.addition;
    return null;
  }
  getAdditions() {
    let e = [];
    for (let t of this._entries) e.push(t.addition);
    return e;
  }
  getAdditionsByType(e) {
    let t = [];
    if (e == null) return t;
    let qualifiedClassName = getQualifiedClassName(e);
    for (let a of this._entries)
      if (getQualifiedClassName(a.addition) === qualifiedClassName) {
        t.push(a.addition);
      }
    return t;
  }
  update(roomObjectSprite, t, r) {
    for (let s of this._entries) s.addition.update(s.sprite, t);
    let a = this.layoutAndCompose(roomObjectSprite, getTimer(), false, r | 0);
    this.refreshAnimationTickState();
    return a;
  }
  animate(roomObjectSprite, t) {
    let r = false;
    if (
      this.isCachedIdle &&
      (!this._lastHadVisibleEntries ||
        (roomObjectSprite != null && roomObjectSprite.visible && roomObjectSprite.asset != null))
    )
      return false;
    for (let s of this._entries)
      if (s.addition.animate(s.sprite)) {
        r = true;
      }
    if (this.removeFinishedAdditions()) {
      r = true;
    }
    if (
      !r &&
      !this._layoutDirty &&
      !this._layoutAnimating &&
      (!this._lastHadVisibleEntries ||
        (roomObjectSprite != null && roomObjectSprite.visible && roomObjectSprite.asset != null))
    ) {
      this.refreshAnimationTickState();
      return false;
    }
    let a = this.layoutAndCompose(roomObjectSprite, getTimer(), true, t | 0) || r;
    this.refreshAnimationTickState();
    return a;
  }
  dispose() {
    for (let e of this._entries) e.dispose();
    this._entries.length = 0;
    this.disposeBitmap();
    this._disposed = true;
    this._requiresAnimationTick = false;
  }
  layoutAndCompose(roomObjectSprite, t, r, a) {
    let stackedAdditionsBounds = new StackedAdditionsBounds();
    let o = [];
    let d = 0;
    let c = null;
    let f = false;
    let l = false;
    if (roomObjectSprite == null) return false;
    if (this._entries.length === 0) {
      this._layoutDirty = false;
      this._layoutAnimating = false;
      this._lastHadVisibleEntries = false;
      return roomObjectSprite.visible ? ((roomObjectSprite.visible = false), true) : false;
    }
    this.sortEntriesIfNeeded();
    for (let u of this._entries)
      if (u.sprite.visible && u.sprite.asset != null && u.sprite.alpha > 0) {
        if (u.addition.contributesToStackLayout) {
          u.contributesToLayout = true;
          let p = c == null ? 0 : d - c.sprite.asset.height - StackedAdditionStack.STACK_SPACING;
          if (u.setTarget(p, t)) {
            f = true;
          }
          if (r && u.y.update(t)) {
            f = true;
          }
          if (u.needsAnimationTick(t)) {
            l = true;
          }
          d = p;
          c = u;
        } else if (u.contributesToLayout) {
          u.contributesToLayout = false;
          if (u.freezePosition(t)) {
            f = true;
          }
        }
        o.push(u);
      }
    if (o.length === 0) {
      this._layoutDirty = false;
      this._layoutAnimating = false;
      this._lastHadVisibleEntries = false;
      return roomObjectSprite.visible ? ((roomObjectSprite.visible = false), true) : false;
    }
    for (let u of o)
      stackedAdditionsBounds.add(
        u.sprite.offsetX,
        u.sprite.offsetY + Math.round(u.y.value) - u.sprite.asset.height,
        u.sprite.asset.width,
        u.sprite.asset.height,
      );
    this.ensureBitmap(stackedAdditionsBounds.width, stackedAdditionsBounds.height);
    let bitmap_ = this._bitmap_;
    bitmap_.lock();
    try {
      bitmap_.fillRect(bitmap_.rect, 0);
      for (let u of o) this.drawEntry(u, stackedAdditionsBounds);
    } finally {
      bitmap_.unlock();
    }
    let _ = o[o.length - 1];
    roomObjectSprite.asset = this._bitmap_;
    roomObjectSprite.offsetX = stackedAdditionsBounds.minX;
    roomObjectSprite.offsetY = a + stackedAdditionsBounds.minY;
    roomObjectSprite.relativeDepth = _.sprite.relativeDepth;
    roomObjectSprite.alpha = 255;
    roomObjectSprite.visible = true;
    this._layoutDirty = false;
    this._layoutAnimating = l;
    this._lastHadVisibleEntries = true;
    return f;
  }
  drawEntry(stackedAdditionEntry, stackedAdditionsBounds) {
    let asset = stackedAdditionEntry.sprite.asset;
    let a = (stackedAdditionEntry.sprite.offsetX - stackedAdditionsBounds.minX) | 0;
    let s =
      (stackedAdditionEntry.sprite.offsetY +
        Math.round(stackedAdditionEntry.y.value) -
        stackedAdditionsBounds.minY -
        asset.height) |
      0;
    if (stackedAdditionEntry.sprite.alpha >= 255 && stackedAdditionEntry.sprite.blendMode === BlendMode.NORMAL) {
      this._bitmap_.copyPixels(asset, asset.rect, new FlashPoint(a, s), null, null, true);
      return;
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.translate(a, s);
    this._bitmap_.draw(
      asset,
      flashMatrix,
      new ColorTransform(1, 1, 1, stackedAdditionEntry.sprite.alpha / 255),
      stackedAdditionEntry.sprite.blendMode,
    );
  }
  removeFinishedAdditions() {
    let e = false;
    for (let i = this._entries.length - 1; i >= 0; i--) {
      let r = this._entries[i];
      if (r.addition.isFinished) {
        this._entries.splice(i, 1);
        r.dispose();
        e = true;
        this._layoutDirty = true;
      }
    }
    return e;
  }
  ensureBitmap(e, t) {
    if (!(this._bitmap_ != null && this._bitmap_.width === e && this._bitmap_.height === t)) {
      this.disposeBitmap();
      this._bitmap_ = new BitmapData(e, t, true, 0);
    }
  }
  disposeBitmap() {
    if (this._bitmap_ != null) {
      this._bitmap_.dispose();
      this._bitmap_ = null;
    }
  }
  sortEntries() {
    this._entries.sort((e, t) => {
      if (e.layer < t.layer) return -1;
      if (e.layer > t.layer) return 1;
      if (e.stackOrder > t.stackOrder) return -1;
      if (e.stackOrder < t.stackOrder) return 1;
      if (e.createdAt < t.createdAt) return -1;
      if (e.createdAt > t.createdAt) return 1;
      if (e.configId < t.configId) return -1;
      if (e.configId > t.configId) return 1;
      let r = e.variableId.localeCompare(t.variableId);
      return r !== 0 ? r : e.addition.id - t.addition.id;
    });
  }
  sortEntriesIfNeeded() {
    if (this._sortNeeded) {
      if (this._entries.length > 1) {
        this.sortEntries();
      }
      this._sortNeeded = false;
    }
  }
  hasLayoutContributingAdditions() {
    for (let e of this._entries) if (e.addition.contributesToStackLayout) return true;
    return false;
  }
  refreshAnimationTickState() {
    this._requiresAnimationTick = false;
    for (let e of this._entries)
      if (e.addition.requiresAnimationTick) {
        this._requiresAnimationTick = true;
        return;
      }
  }
};
