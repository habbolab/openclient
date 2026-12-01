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
  add(e, t, r = 0, a = 0, s = "", o = 0) {
    for (let d of this._entries)
      if (d.addition === e) {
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
    this.remove(e.id);
    e.isPartOfStack = true;
    this._entries.push(new StackedAdditionEntry(e, t, r, a, s, o));
    this._layoutDirty = true;
    this._sortNeeded = true;
    this._requiresAnimationTick = true;
  }
  remove(e) {
    for (let t = this._entries.length - 1; t >= 0; t--) {
      let r = this._entries[t];
      if (r.addition.id === e) {
        this._entries.splice(t, 1);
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
    let r = getQualifiedClassName(e);
    for (let a of this._entries)
      if (getQualifiedClassName(a.addition) === r) {
        t.push(a.addition);
      }
    return t;
  }
  update(e, t, r) {
    for (let s of this._entries) s.addition.update(s.sprite, t);
    let a = this.layoutAndCompose(e, getTimer(), false, r | 0);
    this.refreshAnimationTickState();
    return a;
  }
  animate(e, t) {
    let r = false;
    if (this.isCachedIdle && (!this._lastHadVisibleEntries || (e != null && e.visible && e.asset != null)))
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
      (!this._lastHadVisibleEntries || (e != null && e.visible && e.asset != null))
    ) {
      this.refreshAnimationTickState();
      return false;
    }
    let a = this.layoutAndCompose(e, getTimer(), true, t | 0) || r;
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
  layoutAndCompose(e, t, r, a) {
    let s = new StackedAdditionsBounds();
    let o = [];
    let d = 0;
    let c = null;
    let f = false;
    let l = false;
    if (e == null) return false;
    if (this._entries.length === 0) {
      this._layoutDirty = false;
      this._layoutAnimating = false;
      this._lastHadVisibleEntries = false;
      return e.visible ? ((e.visible = false), true) : false;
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
      return e.visible ? ((e.visible = false), true) : false;
    }
    for (let u of o)
      s.add(
        u.sprite.offsetX,
        u.sprite.offsetY + Math.round(u.y.value) - u.sprite.asset.height,
        u.sprite.asset.width,
        u.sprite.asset.height,
      );
    this.ensureBitmap(s.width, s.height);
    let b = this._bitmap_;
    b.lock();
    try {
      b.fillRect(b.rect, 0);
      for (let u of o) this.drawEntry(u, s);
    } finally {
      b.unlock();
    }
    let _ = o[o.length - 1];
    e.asset = this._bitmap_;
    e.offsetX = s.minX;
    e.offsetY = a + s.minY;
    e.relativeDepth = _.sprite.relativeDepth;
    e.alpha = 255;
    e.visible = true;
    this._layoutDirty = false;
    this._layoutAnimating = l;
    this._lastHadVisibleEntries = true;
    return f;
  }
  drawEntry(e, t) {
    let r = e.sprite.asset;
    let a = (e.sprite.offsetX - t.minX) | 0;
    let s = (e.sprite.offsetY + Math.round(e.y.value) - t.minY - r.height) | 0;
    if (e.sprite.alpha >= 255 && e.sprite.blendMode === BlendMode.NORMAL) {
      this._bitmap_.copyPixels(r, r.rect, new FlashPoint(a, s), null, null, true);
      return;
    }
    let o = new FlashMatrix();
    o.translate(a, s);
    this._bitmap_.draw(r, o, new ColorTransform(1, 1, 1, e.sprite.alpha / 255), e.sprite.blendMode);
  }
  removeFinishedAdditions() {
    let e = false;
    for (let t = this._entries.length - 1; t >= 0; t--) {
      let r = this._entries[t];
      if (r.addition.isFinished) {
        this._entries.splice(t, 1);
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
