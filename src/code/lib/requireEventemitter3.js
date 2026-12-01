var requireEventemitter3 = __commonJS((LUr, bFe) => {
  "use strict";

  var X_t = Object.prototype.hasOwnProperty;
  var nl = "~";
  function bq() {}
  __name(bq, "Events");
  if (Object.create) {
    bq.prototype = Object.create(null);
    if (!new bq().__proto__) {
      nl = false;
    }
  }
  function K_t(i, e, t) {
    this.fn = i;
    this.context = e;
    this.once = t || false;
  }
  __name(K_t, "EE");
  function zQe(i, e, t, r, a) {
    if (typeof t != "function") throw new TypeError("The listener must be a function");
    var s = new K_t(t, r || i, a);
    var o = nl ? nl + e : e;
    if (i._events[o]) {
      if (i._events[o].fn) {
        i._events[o] = [i._events[o], s];
      } else {
        i._events[o].push(s);
      }
    } else {
      i._events[o] = s;
      i._eventsCount++;
    }
    return i;
  }
  __name(zQe, "addListener");
  function bne(i, e) {
    if (--i._eventsCount === 0) {
      i._events = new bq();
    } else {
      delete i._events[e];
    }
  }
  __name(bne, "clearEvent");
  function gf() {
    this._events = new bq();
    this._eventsCount = 0;
  }
  __name(gf, "EventEmitter");
  gf.prototype.eventNames = __name(function () {
    var e = [];
    var t;
    var r;
    if (this._eventsCount === 0) return e;
    for (r in (t = this._events))
      if (X_t.call(t, r)) {
        e.push(nl ? r.slice(1) : r);
      }
    return Object.getOwnPropertySymbols ? e.concat(Object.getOwnPropertySymbols(t)) : e;
  }, "eventNames");
  gf.prototype.listeners = __name(function (e) {
    var t = nl ? nl + e : e;
    var r = this._events[t];
    if (!r) return [];
    if (r.fn) return [r.fn];
    for (var a = 0, s = r.length, o = new Array(s); a < s; a++) o[a] = r[a].fn;
    return o;
  }, "listeners");
  gf.prototype.listenerCount = __name(function (e) {
    var t = nl ? nl + e : e;
    var r = this._events[t];
    return r ? (r.fn ? 1 : r.length) : 0;
  }, "listenerCount");
  gf.prototype.emit = __name(function (e, t, r, a, s, o) {
    var d = nl ? nl + e : e;
    if (!this._events[d]) return false;
    var c = this._events[d];
    var f = arguments.length;
    var l;
    var b;
    if (c.fn) {
      switch ((c.once && this.removeListener(e, c.fn, void 0, true), f)) {
        case 1:
          c.fn.call(c.context);
          return true;
        case 2:
          c.fn.call(c.context, t);
          return true;
        case 3:
          c.fn.call(c.context, t, r);
          return true;
        case 4:
          c.fn.call(c.context, t, r, a);
          return true;
        case 5:
          c.fn.call(c.context, t, r, a, s);
          return true;
        case 6:
          c.fn.call(c.context, t, r, a, s, o);
          return true;
      }
      for (b = 1, l = new Array(f - 1); b < f; b++) l[b - 1] = arguments[b];
      c.fn.apply(c.context, l);
    } else {
      var _ = c.length;
      var u;
      for (b = 0; b < _; b++)
        switch ((c[b].once && this.removeListener(e, c[b].fn, void 0, true), f)) {
          case 1:
            c[b].fn.call(c[b].context);
            break;
          case 2:
            c[b].fn.call(c[b].context, t);
            break;
          case 3:
            c[b].fn.call(c[b].context, t, r);
            break;
          case 4:
            c[b].fn.call(c[b].context, t, r, a);
            break;
          default:
            if (!l) for (u = 1, l = new Array(f - 1); u < f; u++) l[u - 1] = arguments[u];
            c[b].fn.apply(c[b].context, l);
        }
    }
    return true;
  }, "emit");
  gf.prototype.on = __name(function (e, t, r) {
    return zQe(this, e, t, r, false);
  }, "on");
  gf.prototype.once = __name(function (e, t, r) {
    return zQe(this, e, t, r, true);
  }, "once");
  gf.prototype.removeListener = __name(function (e, t, r, a) {
    var s = nl ? nl + e : e;
    if (!this._events[s]) return this;
    if (!t) {
      bne(this, s);
      return this;
    }
    var o = this._events[s];
    if (o.fn) {
      if (o.fn === t && (!a || o.once) && (!r || o.context === r)) {
        bne(this, s);
      }
    } else {
      for (var d = 0, c = [], f = o.length; d < f; d++)
        if (o[d].fn !== t || (a && !o[d].once) || (r && o[d].context !== r)) {
          c.push(o[d]);
        }
      if (c.length) {
        this._events[s] = c.length === 1 ? c[0] : c;
      } else {
        bne(this, s);
      }
    }
    return this;
  }, "removeListener");
  gf.prototype.removeAllListeners = __name(function (e) {
    var t;
    if (e) {
      t = nl ? nl + e : e;
      if (this._events[t]) {
        bne(this, t);
      }
    } else {
      this._events = new bq();
      this._eventsCount = 0;
    }
    return this;
  }, "removeAllListeners");
  gf.prototype.off = gf.prototype.removeListener;
  gf.prototype.addListener = gf.prototype.on;
  gf.prefixed = nl;
  gf.EventEmitter = gf;
  if (typeof bFe < "u") {
    bFe.exports = gf;
  }
});
