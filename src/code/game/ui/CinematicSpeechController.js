var CinematicSpeechController = class CinematicSpeechController {
  constructor(desktop, t, r, operation) {
    this._desktop = desktop;
    this._category = operation.getInt(0);
    this._objectId = operation.getInt(1);
    this._r0f93318da18fb3 =
      "cinematic.speech." + desktop.roomSession.roomId + "." + this._category + "." + this._objectId;
    this._view = CinematicSpeechView.obtain(t, r, desktop.windowManager);
    this._operation = operation;
    this.begin(operation);
  }
  static {
    __name(this, "CinematicSpeechController");
  }
  static _rb0aab4df952a86 = 160;
  static _rdce985e0d7ac0a = 30;
  static _ree712fe1953312 = 3e3;
  static _r3bc30efcbc06ba = 1.5;
  _view;
  _objectId;
  _category;
  _operation;
  _purchasePending = null;
  _animationTimeMs = 0;
  _rdf0453decf6eb1 = 0;
  _r0e7b04ec51806e = false;
  _complete = false;
  _rc31a25a62faff1 = null;
  _rf73e2707490621 = null;
  _r2caa87e4120084 = [];
  _r1ca7ebab28fc63 = NaN;
  _flipped = false;
  _r0f93318da18fb3;
  _r4a5f7b374dc046 = false;
  _rfeae510e62e3f9 = false;
  _disposed = false;
  matches(e, t) {
    return this._category === e && this._objectId === t;
  }
  get complete() {
    return this._complete;
  }
  replace(purchasePending) {
    this._purchasePending = purchasePending;
    this._r0e7b04ec51806e = true;
    this._view._r7482004aecf242 = false;
  }
  cancel() {
    this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer.CANCEL);
    if (this._purchasePending != null) {
      this._desktop.connection?.send(
        new WiredCinematicSpeechResultMessageComposer(
          this._desktop.roomSession.roomId,
          this._purchasePending.getInt(5),
          WiredCinematicSpeechResultMessageComposer.CANCEL,
        ),
      );
    }
    this.close();
  }
  close() {
    this._purchasePending = null;
    this._r0e7b04ec51806e = true;
    this._view._r7482004aecf242 = false;
  }
  next = __name(() => {
    if (!this._r0e7b04ec51806e && this._rfeae510e62e3f9) {
      this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer._r0182c9d98b0586);
      this.close();
    }
  }, "next");
  _r95bd88f7373c8c(e) {
    if (!this._r4a5f7b374dc046) {
      this._r4a5f7b374dc046 = true;
      this._desktop.connection?.send(
        new WiredCinematicSpeechResultMessageComposer(this._desktop.roomSession.roomId, this._operation.getInt(5), e),
      );
    }
  }
  begin(operation) {
    this._operation = operation;
    this._purchasePending = null;
    this._animationTimeMs = this._rdf0453decf6eb1 = 0;
    this._r0e7b04ec51806e = this._complete = this._r4a5f7b374dc046 = this._rfeae510e62e3f9 = false;
    this._view.setText(operation.text ?? "");
    this._view._rc31fecd32dee06(operation.getInt(4) >= 0, this.next);
    this._view._r2cc8b39753f764 = operation.getBoolean(6);
    let roomSession = this._desktop.roomSession;
    if (this._category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      let userDataByIndex = roomSession.userDataManager.getUserDataByIndex(this._objectId);
      if (userDataByIndex != null) {
        this._view._r0bc6dd91242ca9(userDataByIndex);
        return;
      }
    } else {
      let roomEngine = this._desktop.roomEngine;
      let roomObject = roomEngine.getRoomObject(roomSession.roomId, this._objectId, this._category);
      if (roomObject != null) {
        let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
        let o =
          this._category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
            ? this._desktop.sessionDataManager?.getFloorItemData(number)
            : this._desktop.sessionDataManager?.getWallItemData(number);
        this._view._rb698bfd61f085b(
          o?.localizedName ?? roomObject.getType(),
          roomEngine,
          roomSession.roomId,
          this._objectId,
          this._category,
        );
        return;
      }
    }
    this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer.CANCEL);
    this._complete = true;
  }
  update(e, t, r) {
    if (this._complete) return;
    if (this._r0e7b04ec51806e) {
      this._rdf0453decf6eb1 = Math.max(0, this._rdf0453decf6eb1 - e / CinematicSpeechController._rb0aab4df952a86);
      if (this._rdf0453decf6eb1 === 0) {
        if (this._purchasePending == null) {
          this._complete = true;
          return;
        }
        this.begin(this._purchasePending);
        if (this._complete) return;
      }
    } else {
      this._rdf0453decf6eb1 = Math.min(1, this._rdf0453decf6eb1 + e / CinematicSpeechController._rb0aab4df952a86);
      this._animationTimeMs += e;
    }
    this._view.measure(t);
    let text = this._view.text;
    let boolean = this._operation.getBoolean(3);
    let o = boolean ? text.length * CinematicSpeechController._rdce985e0d7ac0a : 0;
    let int = this._operation.getInt(2);
    let c = CinematicSpeechController._rb0aab4df952a86 + o;
    if (!this._r0e7b04ec51806e && int > 0 && this._animationTimeMs >= c + int) {
      this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer.TIMEOUT);
      this.close();
    }
    let int2 = this._operation.getInt(4);
    this._rfeae510e62e3f9 = !this._r0e7b04ec51806e && int2 >= 0 && this._animationTimeMs >= c + int2;
    this._view._r7482004aecf242 = this._rfeae510e62e3f9;
    let l = boolean
      ? Math.min(
          text.length,
          Math.trunc(
            Math.max(0, this._animationTimeMs - CinematicSpeechController._rb0aab4df952a86) /
              CinematicSpeechController._rdce985e0d7ac0a,
          ),
        )
      : text.length;
    if (l > 0 && l < text.length && text.charCodeAt(l - 1) >= 55296 && text.charCodeAt(l - 1) <= 56319) {
      l--;
    }
    this._view.reveal(l);
    let roomId = this._desktop.roomSession.roomId;
    let firstCanvasId = this._desktop.getFirstCanvasId();
    let roomEngine = this._desktop.roomEngine;
    let roomObjectScreenLocation = roomEngine.getRoomObjectScreenLocation(
      roomId,
      this._objectId,
      this._category,
      firstCanvasId,
    );
    let roomCanvasIsFlipped = roomEngine.getRoomCanvasIsFlipped(roomId, firstCanvasId);
    let roomCanvasScale = roomEngine.getRoomCanvasScale(roomId, firstCanvasId);
    let w = this._rf68b254523dbb9(roomObjectScreenLocation, roomCanvasIsFlipped ? -roomCanvasScale : roomCanvasScale);
    if (
      (!w || !roomObjectScreenLocation) &&
      this._r0e7b04ec51806e &&
      this._rc31a25a62faff1 != null &&
      this._rf73e2707490621 != null
    ) {
      this._view.render(this._rc31a25a62faff1, this._rf73e2707490621, this._rdf0453decf6eb1);
      this._rdf9301320c65f0();
      r.push(this._rc31a25a62faff1);
      return;
    }
    let roomCanvasGeometry = roomEngine.getRoomCanvasGeometry(roomId, firstCanvasId);
    if (!w || !roomObjectScreenLocation || w.isEmpty() || !t.intersects(w) || !roomCanvasGeometry) {
      this._view.hide();
      roomEngine.removeMouseEventsDisabledRect(this._r0f93318da18fb3);
      return;
    }
    let C = roomCanvasScale * roomCanvasGeometry.scale;
    let W = this._r5950b55a25951b((w.top - roomObjectScreenLocation.y) / C, roomCanvasIsFlipped, e);
    let flashPoint = new FlashPoint(roomObjectScreenLocation.x, Math.max(t.top, roomObjectScreenLocation.y + W * C));
    let k = this.place(flashPoint, w, t, r);
    this._rc31a25a62faff1 = k;
    this._rf73e2707490621 = flashPoint;
    this._view.render(k, flashPoint, this._rdf0453decf6eb1);
    this._rdf9301320c65f0();
    r.push(k);
  }
  _rdf9301320c65f0() {
    if (this._rdf0453decf6eb1 > 0) {
      this._desktop.roomEngine?.setMouseEventsDisabledRect(this._r0f93318da18fb3, this._view.bounds);
    } else {
      this._desktop.roomEngine?.removeMouseEventsDisabledRect(this._r0f93318da18fb3);
    }
  }
  _r5950b55a25951b(e, flipped, r) {
    if (flipped !== this._flipped) {
      this._r2caa87e4120084.length = 0;
      this._r1ca7ebab28fc63 = NaN;
      this._flipped = flipped;
    }
    let timer = getTimer();
    for (
      ;
      this._r2caa87e4120084.length && timer - this._r2caa87e4120084[0].x >= CinematicSpeechController._ree712fe1953312;
    )
      this._r2caa87e4120084.shift();
    for (; this._r2caa87e4120084.length && this._r2caa87e4120084[this._r2caa87e4120084.length - 1].y >= e;)
      this._r2caa87e4120084.pop();
    this._r2caa87e4120084.push(new FlashPoint(timer, e));
    let s = this._r2caa87e4120084[0].y;
    let o = (CinematicSpeechController._r3bc30efcbc06ba * Math.min(r, 50)) / 1e3;
    this._r1ca7ebab28fc63 = Number.isNaN(this._r1ca7ebab28fc63) ? s : Math.min(s, this._r1ca7ebab28fc63 + o);
    return this._r1ca7ebab28fc63;
  }
  _rf68b254523dbb9(e, t) {
    if (!e) return null;
    let visualization = this._desktop.roomEngine
      ?.getRoomObject(this._desktop.roomSession.roomId, this._objectId, this._category)
      ?.getVisualization();
    let a =
      visualization instanceof AvatarVisualization ? visualization._r0de73ce13c98cb : visualization?.boundingRectangle;
    return a
      ? new FlashRectangle(
          e.x + (t < 0 ? a.right : a.left) * t,
          e.y + (t < 0 ? a.bottom : a.top) * t,
          a.width * Math.abs(t),
          a.height * Math.abs(t),
        )
      : null;
  }
  place(e, t, r, a) {
    let { width: view, height: view2 } = this._view;
    let d = [
      new FlashRectangle(e.x - view / 2, e.y - view2 - 10, view, view2),
      new FlashRectangle(e.x - view / 2, t.bottom + 10, view, view2),
      new FlashRectangle(t.left - view - 10, e.y - view2 - 10, view, view2),
      new FlashRectangle(t.right + 10, e.y - view2 - 10, view, view2),
    ];
    let c = d[0];
    let f = 1 / 0;
    for (let l of d) {
      l.x = Math.max(r.left, Math.min(r.right - view, l.x));
      l.y = Math.max(r.top, Math.min(r.bottom - view2, l.y));
      let b = l.intersection(t);
      let _ = b.width * b.height;
      for (let u of a) {
        b = l.intersection(u);
        _ += b.width * b.height;
      }
      if (_ < f) {
        c = l;
        f = _;
      }
      if (_ === 0) break;
    }
    return c;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._desktop.roomEngine?.removeMouseEventsDisabledRect(this._r0f93318da18fb3);
      this._view.recycle();
      this._purchasePending = null;
      this._r2caa87e4120084.length = 0;
      this._rc31a25a62faff1 = this._rf73e2707490621 = null;
    }
  }
};
