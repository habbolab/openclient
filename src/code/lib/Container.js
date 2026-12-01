var defaultSkew;
var defaultPivot;
var defaultScale;
var defaultOrigin;
var UPDATE_COLOR;
var UPDATE_BLEND;
var UPDATE_VISIBLE;
var Container;
var initContainer = __esm(() => {
  "use strict";

  initEventEmitter();
  initColor();
  initCullingMixin();
  initExtensions();
  initMatrix();
  initMathConst();
  initObservablePoint();
  initUid();
  initDeprecation();
  initWarn();
  initPoolGroup();
  initCacheAsTextureMixin();
  initChildrenHelperMixin();
  initCollectRenderablesMixin();
  initEffectsMixin();
  initFindMixin();
  initGetFastGlobalBoundsMixin();
  initGetGlobalMixin();
  initMeasureMixin();
  initOnRenderMixin();
  initSortMixin();
  initToLocalGlobalMixin();
  initRenderGroup();
  initAssignWithIgnore();
  defaultSkew = new ObservablePoint(null);
  defaultPivot = new ObservablePoint(null);
  defaultScale = new ObservablePoint(null, 1, 1);
  defaultOrigin = new ObservablePoint(null);
  UPDATE_COLOR = 1;
  UPDATE_BLEND = 2;
  UPDATE_VISIBLE = 4;
  Container = class Container extends EventEmitter {
    static {
      __name(this, "Container");
    }
    constructor(e = {}) {
      super();
      this.uid = uid("renderable");
      this._updateFlags = 15;
      this.renderGroup = null;
      this.parentRenderGroup = null;
      this.parentRenderGroupIndex = 0;
      this.didChange = false;
      this.didViewUpdate = false;
      this.relativeRenderGroupDepth = 0;
      this.children = [];
      this.parent = null;
      this.includeInBuild = true;
      this.measurable = true;
      this.isSimple = true;
      this.parentRenderLayer = null;
      this.updateTick = -1;
      this.localTransform = new Matrix();
      this.relativeGroupTransform = new Matrix();
      this.groupTransform = this.relativeGroupTransform;
      this.destroyed = false;
      this._position = new ObservablePoint(this, 0, 0);
      this._scale = defaultScale;
      this._pivot = defaultPivot;
      this._origin = defaultOrigin;
      this._skew = defaultSkew;
      this._cx = 1;
      this._sx = 0;
      this._cy = 0;
      this._sy = 1;
      this._rotation = 0;
      this.localColor = 16777215;
      this.localAlpha = 1;
      this.groupAlpha = 1;
      this.groupColor = 16777215;
      this.groupColorAlpha = 4294967295;
      this.localBlendMode = "inherit";
      this.groupBlendMode = "normal";
      this.localDisplayStatus = 7;
      this.globalDisplayStatus = 7;
      this._didContainerChangeTick = 0;
      this._didViewChangeTick = 0;
      this._didLocalTransformChangeId = -1;
      this.effects = [];
      assignWithIgnore(this, e, { children: true, parent: true, effects: true });
      e.children?.forEach((t) => this.addChild(t));
      e.parent?.addChild(this);
    }
    static mixin(e) {
      deprecation("8.8.0", "Container.mixin is deprecated, please use extensions.mixin instead.");
      extensions.mixin(Container, e);
    }
    set _didChangeId(e) {
      this._didViewChangeTick = (e >> 12) & 4095;
      this._didContainerChangeTick = e & 4095;
    }
    get _didChangeId() {
      return (this._didContainerChangeTick & 4095) | ((this._didViewChangeTick & 4095) << 12);
    }
    addChild(...e) {
      if (!this.allowChildren) {
        deprecation(v8_0_0, "addChild: Only Containers will be allowed to add children in v8.0.0");
      }
      if (e.length > 1) {
        for (let a = 0; a < e.length; a++) this.addChild(e[a]);
        return e[0];
      }
      let t = e[0];
      let r = this.renderGroup || this.parentRenderGroup;
      return t.parent === this
        ? (this.children.splice(this.children.indexOf(t), 1),
          this.children.push(t),
          r && (r.structureDidChange = true),
          t)
        : (t.parent && t.parent.removeChild(t),
          this.children.push(t),
          this.sortableChildren && (this.sortDirty = true),
          (t.parent = this),
          (t.didChange = true),
          (t._updateFlags = 15),
          r && r.addChild(t),
          this.emit("childAdded", t, this, this.children.length - 1),
          t.emit("added", this),
          this._didViewChangeTick++,
          t._zIndex !== 0 && t.depthOfChildModified(),
          t);
    }
    removeChild(...e) {
      if (e.length > 1) {
        for (let a = 0; a < e.length; a++) this.removeChild(e[a]);
        return e[0];
      }
      let t = e[0];
      let r = this.children.indexOf(t);
      if (r > -1) {
        this._didViewChangeTick++;
        this.children.splice(r, 1);
        if (this.renderGroup) {
          this.renderGroup.removeChild(t);
        } else {
          if (this.parentRenderGroup) {
            this.parentRenderGroup.removeChild(t);
          }
        }
        if (t.parentRenderLayer) {
          t.parentRenderLayer.detach(t);
        }
        t.parent = null;
        this.emit("childRemoved", t, this, r);
        t.emit("removed", this);
      }
      return t;
    }
    _onUpdate(e) {
      if (e && e === this._skew) {
        this._updateSkew();
      }
      this._didContainerChangeTick++;
      !this.didChange &&
        ((this.didChange = true), this.parentRenderGroup && this.parentRenderGroup.onChildUpdate(this));
    }
    set isRenderGroup(e) {
      if (!!this.renderGroup !== e) {
        if (e) {
          this.enableRenderGroup();
        } else {
          this.disableRenderGroup();
        }
      }
    }
    get isRenderGroup() {
      return !!this.renderGroup;
    }
    enableRenderGroup() {
      if (this.renderGroup) return;
      let e = this.parentRenderGroup;
      e?.removeChild(this);
      this.renderGroup = BigPool.get(RenderGroup, this);
      this.groupTransform = Matrix.IDENTITY;
      e?.addChild(this);
      this._updateIsSimple();
    }
    disableRenderGroup() {
      if (!this.renderGroup) return;
      let e = this.parentRenderGroup;
      e?.removeChild(this);
      BigPool.return(this.renderGroup);
      this.renderGroup = null;
      this.groupTransform = this.relativeGroupTransform;
      e?.addChild(this);
      this._updateIsSimple();
    }
    _updateIsSimple() {
      this.isSimple = !this.renderGroup && this.effects.length === 0;
    }
    get worldTransform() {
      if (!this._worldTransform) {
        this._worldTransform = new Matrix();
      }
      if (this.renderGroup) {
        this._worldTransform.copyFrom(this.renderGroup.worldTransform);
      } else {
        if (this.parentRenderGroup) {
          this._worldTransform.appendFrom(this.relativeGroupTransform, this.parentRenderGroup.worldTransform);
        }
      }
      return this._worldTransform;
    }
    get x() {
      return this._position.x;
    }
    set x(e) {
      this._position.x = e;
    }
    get y() {
      return this._position.y;
    }
    set y(e) {
      this._position.y = e;
    }
    get position() {
      return this._position;
    }
    set position(e) {
      this._position.copyFrom(e);
    }
    get rotation() {
      return this._rotation;
    }
    set rotation(e) {
      if (this._rotation !== e) {
        this._rotation = e;
        this._onUpdate(this._skew);
      }
    }
    get angle() {
      return this.rotation * RAD_TO_DEG;
    }
    set angle(e) {
      this.rotation = e * DEG_TO_RAD;
    }
    get pivot() {
      if (this._pivot === defaultPivot) {
        this._pivot = new ObservablePoint(this, 0, 0);
      }
      return this._pivot;
    }
    set pivot(e) {
      if (this._pivot === defaultPivot) {
        this._pivot = new ObservablePoint(this, 0, 0);
        if (this._origin !== defaultOrigin) {
          warn(
            "Setting both a pivot and origin on a Container is not recommended. This can lead to unexpected behavior if not handled carefully.",
          );
        }
      }
      if (typeof e == "number") {
        this._pivot.set(e);
      } else {
        this._pivot.copyFrom(e);
      }
    }
    get skew() {
      if (this._skew === defaultSkew) {
        this._skew = new ObservablePoint(this, 0, 0);
      }
      return this._skew;
    }
    set skew(e) {
      if (this._skew === defaultSkew) {
        this._skew = new ObservablePoint(this, 0, 0);
      }
      this._skew.copyFrom(e);
    }
    get scale() {
      if (this._scale === defaultScale) {
        this._scale = new ObservablePoint(this, 1, 1);
      }
      return this._scale;
    }
    set scale(e) {
      if (this._scale === defaultScale) {
        this._scale = new ObservablePoint(this, 0, 0);
      }
      if (typeof e == "string") {
        e = parseFloat(e);
      }
      if (typeof e == "number") {
        this._scale.set(e);
      } else {
        this._scale.copyFrom(e);
      }
    }
    get origin() {
      if (this._origin === defaultOrigin) {
        this._origin = new ObservablePoint(this, 0, 0);
      }
      return this._origin;
    }
    set origin(e) {
      if (this._origin === defaultOrigin) {
        this._origin = new ObservablePoint(this, 0, 0);
        if (this._pivot !== defaultPivot) {
          warn(
            "Setting both a pivot and origin on a Container is not recommended. This can lead to unexpected behavior if not handled carefully.",
          );
        }
      }
      if (typeof e == "number") {
        this._origin.set(e);
      } else {
        this._origin.copyFrom(e);
      }
    }
    get width() {
      return Math.abs(this.scale.x * this.getLocalBounds().width);
    }
    set width(e) {
      let t = this.getLocalBounds().width;
      this._setWidth(e, t);
    }
    get height() {
      return Math.abs(this.scale.y * this.getLocalBounds().height);
    }
    set height(e) {
      let t = this.getLocalBounds().height;
      this._setHeight(e, t);
    }
    getSize(e) {
      if (!e) {
        e = {};
      }
      let t = this.getLocalBounds();
      e.width = Math.abs(this.scale.x * t.width);
      e.height = Math.abs(this.scale.y * t.height);
      return e;
    }
    setSize(e, t) {
      let r = this.getLocalBounds();
      if (typeof e == "object") {
        t = e.height ?? e.width;
        e = e.width;
      } else {
        t ?? (t = e);
      }
      if (e !== void 0) {
        this._setWidth(e, r.width);
      }
      if (t !== void 0) {
        this._setHeight(t, r.height);
      }
    }
    _updateSkew() {
      let e = this._rotation;
      let t = this._skew;
      this._cx = Math.cos(e + t._y);
      this._sx = Math.sin(e + t._y);
      this._cy = -Math.sin(e - t._x);
      this._sy = Math.cos(e - t._x);
    }
    updateTransform(e) {
      this.position.set(typeof e.x == "number" ? e.x : this.position.x, typeof e.y == "number" ? e.y : this.position.y);
      this.scale.set(
        typeof e.scaleX == "number" ? e.scaleX : this.scale.x,
        typeof e.scaleY == "number" ? e.scaleY : this.scale.y,
      );
      this.rotation = typeof e.rotation == "number" ? e.rotation : this.rotation;
      this.skew.set(
        typeof e.skewX == "number" ? e.skewX : this.skew.x,
        typeof e.skewY == "number" ? e.skewY : this.skew.y,
      );
      this.pivot.set(
        typeof e.pivotX == "number" ? e.pivotX : this.pivot.x,
        typeof e.pivotY == "number" ? e.pivotY : this.pivot.y,
      );
      this.origin.set(
        typeof e.originX == "number" ? e.originX : this.origin.x,
        typeof e.originY == "number" ? e.originY : this.origin.y,
      );
      return this;
    }
    setFromMatrix(e) {
      e.decompose(this);
    }
    updateLocalTransform() {
      let e = this._didContainerChangeTick;
      if (this._didLocalTransformChangeId === e) return;
      this._didLocalTransformChangeId = e;
      let t = this.localTransform;
      let r = this._scale;
      let a = this._pivot;
      let s = this._origin;
      let o = this._position;
      let d = r._x;
      let c = r._y;
      let f = a._x;
      let l = a._y;
      let b = -s._x;
      let _ = -s._y;
      t.a = this._cx * d;
      t.b = this._sx * d;
      t.c = this._cy * c;
      t.d = this._sy * c;
      t.tx = o._x - (f * t.a + l * t.c) + (b * t.a + _ * t.c) - b;
      t.ty = o._y - (f * t.b + l * t.d) + (b * t.b + _ * t.d) - _;
    }
    set alpha(e) {
      if (e !== this.localAlpha) {
        this.localAlpha = e;
        this._updateFlags |= UPDATE_COLOR;
        this._onUpdate();
      }
    }
    get alpha() {
      return this.localAlpha;
    }
    set tint(e) {
      let r = ___a.shared.setValue(e ?? 16777215).toBgrNumber();
      if (r !== this.localColor) {
        this.localColor = r;
        this._updateFlags |= UPDATE_COLOR;
        this._onUpdate();
      }
    }
    get tint() {
      return bgr2rgb(this.localColor);
    }
    set blendMode(e) {
      if (this.localBlendMode !== e) {
        if (this.parentRenderGroup) {
          this.parentRenderGroup.structureDidChange = true;
        }
        this._updateFlags |= UPDATE_BLEND;
        this.localBlendMode = e;
        this._onUpdate();
      }
    }
    get blendMode() {
      return this.localBlendMode;
    }
    get visible() {
      return !!(this.localDisplayStatus & 2);
    }
    set visible(e) {
      let t = e ? 2 : 0;
      if ((this.localDisplayStatus & 2) !== t) {
        if (this.parentRenderGroup) {
          this.parentRenderGroup.structureDidChange = true;
        }
        this._updateFlags |= UPDATE_VISIBLE;
        this.localDisplayStatus ^= 2;
        this._onUpdate();
        this.emit("visibleChanged", e);
      }
    }
    get culled() {
      return !(this.localDisplayStatus & 4);
    }
    set culled(e) {
      let t = e ? 0 : 4;
      if ((this.localDisplayStatus & 4) !== t) {
        if (this.parentRenderGroup) {
          this.parentRenderGroup.structureDidChange = true;
        }
        this._updateFlags |= UPDATE_VISIBLE;
        this.localDisplayStatus ^= 4;
        this._onUpdate();
      }
    }
    get renderable() {
      return !!(this.localDisplayStatus & 1);
    }
    set renderable(e) {
      let t = e ? 1 : 0;
      if ((this.localDisplayStatus & 1) !== t) {
        this._updateFlags |= UPDATE_VISIBLE;
        this.localDisplayStatus ^= 1;
        if (this.parentRenderGroup) {
          this.parentRenderGroup.structureDidChange = true;
        }
        this._onUpdate();
      }
    }
    get isRenderable() {
      return this.localDisplayStatus === 7 && this.groupAlpha > 0;
    }
    destroy(e = false) {
      if (this.destroyed) return;
      this.destroyed = true;
      let t;
      if (this.children.length) {
        t = this.removeChildren(0, this.children.length);
      }
      this.removeFromParent();
      this.parent = null;
      this._maskEffect = null;
      this._filterEffect = null;
      this.effects = null;
      this._position = null;
      this._scale = null;
      this._pivot = null;
      this._origin = null;
      this._skew = null;
      this.emit("destroyed", this);
      this.removeAllListeners();
      if ((typeof e == "boolean" ? e : e?.children) && t) for (let a = 0; a < t.length; ++a) t[a].destroy(e);
      this.renderGroup?.destroy();
      this.renderGroup = null;
    }
  };
  extensions.mixin(
    Container,
    childrenHelperMixin,
    getFastGlobalBoundsMixin,
    toLocalGlobalMixin,
    onRenderMixin,
    measureMixin,
    effectsMixin,
    findMixin,
    sortMixin,
    cullingMixin,
    cacheAsTextureMixin,
    getGlobalMixin,
    collectRenderablesMixin,
  );
});
