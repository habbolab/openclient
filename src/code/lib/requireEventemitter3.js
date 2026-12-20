var requireEventemitter3 = __commonJS((JQr, rVe) => {
  "use strict";

  var Y0t = Object.prototype.hasOwnProperty;
  var vl = "~";
  function DJ() {}
  __name(DJ, "Events");
  if (Object.create) {
    DJ.prototype = Object.create(null);
    if (!new DJ().__proto__) {
      vl = false;
    }
  }
  function X0t(i, context, t) {
    this.fn = i;
    this.context = context;
    this.once = t || false;
  }
  __name(X0t, "EE");
  function SKe(i, e, t, r, a) {
    if (typeof t != "function") throw new TypeError("The listener must be a function");
    var x0t = new X0t(t, r || i, a);
    var o = vl ? vl + e : e;
    if (i._events[o]) {
      if (i._events[o].fn) {
        i._events[o] = [i._events[o], x0t];
      } else {
        i._events[o].push(x0t);
      }
    } else {
      i._events[o] = x0t;
      i._eventsCount++;
    }
    return i;
  }
  __name(SKe, "addListener");
  function Gse(i, e) {
    if (--i._eventsCount === 0) {
      i._events = new DJ();
    } else {
      delete i._events[e];
    }
  }
  __name(Gse, "clearEvent");
  function Bf() {
    this._events = new DJ();
    this._eventsCount = 0;
  }
  __name(Bf, "EventEmitter");
  Bf.prototype.eventNames = __name(function () {
    var e = [];
    var t;
    var r;
    if (this._eventsCount === 0) return e;
    for (r in (t = this._events))
      if (Y0t.call(t, r)) {
        e.push(vl ? r.slice(1) : r);
      }
    return Object.getOwnPropertySymbols ? e.concat(Object.getOwnPropertySymbols(t)) : e;
  }, "eventNames");
  Bf.prototype.listeners = __name(function (e) {
    var t = vl ? vl + e : e;
    var r = this._events[t];
    if (!r) return [];
    if (r.fn) return [r.fn];
    for (var i = 0, length = r.length, o = new Array(length); i < length; i++) o[i] = r[i].fn;
    return o;
  }, "listeners");
  Bf.prototype.listenerCount = __name(function (e) {
    var t = vl ? vl + e : e;
    var r = this._events[t];
    return r ? (r.fn ? 1 : r.length) : 0;
  }, "listenerCount");
  Bf.prototype.emit = __name(function (e, t, r, a, s, o) {
    var d = vl ? vl + e : e;
    if (!this._events[d]) return false;
    var c = this._events[d];
    var length = arguments.length;
    var l;
    var b;
    if (c.fn) {
      switch ((c.once && this.removeListener(e, c.fn, void 0, true), length)) {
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
      for (b = 1, l = new Array(length - 1); b < length; b++) l[b - 1] = arguments[b];
      c.fn.apply(c.context, l);
    } else {
      var length2 = c.length;
      var u;
      for (b = 0; b < length2; b++)
        switch ((c[b].once && this.removeListener(e, c[b].fn, void 0, true), length)) {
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
            if (!l) for (u = 1, l = new Array(length - 1); u < length; u++) l[u - 1] = arguments[u];
            c[b].fn.apply(c[b].context, l);
        }
    }
    return true;
  }, "emit");
  Bf.prototype.on = __name(function (e, t, r) {
    return SKe(this, e, t, r, false);
  }, "on");
  Bf.prototype.once = __name(function (e, t, r) {
    return SKe(this, e, t, r, true);
  }, "once");
  Bf.prototype.removeListener = __name(function (e, t, r, a) {
    var s = vl ? vl + e : e;
    if (!this._events[s]) return this;
    if (!t) {
      Gse(this, s);
      return this;
    }
    var o = this._events[s];
    if (o.fn) {
      if (o.fn === t && (!a || o.once) && (!r || o.context === r)) {
        Gse(this, s);
      }
    } else {
      for (var i = 0, c = [], length = o.length; i < length; i++)
        if (o[i].fn !== t || (a && !o[i].once) || (r && o[i].context !== r)) {
          c.push(o[i]);
        }
      if (c.length) {
        this._events[s] = c.length === 1 ? c[0] : c;
      } else {
        Gse(this, s);
      }
    }
    return this;
  }, "removeListener");
  Bf.prototype.removeAllListeners = __name(function (e) {
    var t;
    if (e) {
      t = vl ? vl + e : e;
      if (this._events[t]) {
        Gse(this, t);
      }
    } else {
      this._events = new DJ();
      this._eventsCount = 0;
    }
    return this;
  }, "removeAllListeners");
  Bf.prototype.off = Bf.prototype.removeListener;
  Bf.prototype.addListener = Bf.prototype.on;
  Bf.prefixed = vl;
  Bf.EventEmitter = Bf;
  if (typeof rVe < "u") {
    rVe.exports = Bf;
  }
});
