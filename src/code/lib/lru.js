function lru(i = 1e3, e = 0, t = false) {
  if (isNaN(i) || i < 0) throw new TypeError("Invalid max value");
  if (isNaN(e) || e < 0) throw new TypeError("Invalid ttl value");
  if (typeof t != "boolean") throw new TypeError("Invalid resetTtl value");
  return new LRU(i, e, t);
}
var LRU;
var initLRU = __esm(() => {
  "use strict";

  LRU = class {
    static {
      __name(this, "LRU");
    }
    constructor(max = 0, ttl = 0, resetTtl = false) {
      this.first = null;
      this.items = Object.create(null);
      this.last = null;
      this.max = max;
      this.resetTtl = resetTtl;
      this.size = 0;
      this.ttl = ttl;
    }
    clear() {
      this.first = null;
      this.items = Object.create(null);
      this.last = null;
      this.size = 0;
      return this;
    }
    delete(e) {
      if (this.has(e)) {
        let t = this.items[e];
        delete this.items[e];
        this.size--;
        if (t.prev !== null) {
          t.prev.next = t.next;
        }
        if (t.next !== null) {
          t.next.prev = t.prev;
        }
        if (this.first === t) {
          this.first = t.next;
        }
        if (this.last === t) {
          this.last = t.prev;
        }
      }
      return this;
    }
    entries(e = this.keys()) {
      let t = new Array(e.length);
      for (let i = 0; i < e.length; i++) {
        let a = e[i];
        t[i] = [a, this.get(a)];
      }
      return t;
    }
    evict(e = false) {
      if (e || this.size > 0) {
        let first = this.first;
        delete this.items[first.key];
        if (--this.size === 0) {
          this.first = null;
          this.last = null;
        } else {
          this.first = first.next;
          this.first.prev = null;
        }
      }
      return this;
    }
    expiresAt(e) {
      let t;
      if (this.has(e)) {
        t = this.items[e].expiry;
      }
      return t;
    }
    get(e) {
      let t = this.items[e];
      if (t !== void 0) {
        if (this.ttl > 0 && t.expiry <= Date.now()) {
          this.delete(e);
          return;
        }
        this.moveToEnd(t);
        return t.value;
      }
    }
    has(e) {
      return e in this.items;
    }
    moveToEnd(e) {
      if (this.last !== e) {
        if (e.prev !== null) {
          e.prev.next = e.next;
        }
        if (e.next !== null) {
          e.next.prev = e.prev;
        }
        if (this.first === e) {
          this.first = e.next;
        }
        e.prev = this.last;
        e.next = null;
        if (this.last !== null) {
          this.last.next = e;
        }
        this.last = e;
        if (this.first === null) {
          this.first = e;
        }
      }
    }
    keys() {
      let e = new Array(this.size);
      let t = this.first;
      let r = 0;
      for (; t !== null;) {
        e[r++] = t.key;
        t = t.next;
      }
      return e;
    }
    setWithEvicted(e, t, r = this.resetTtl) {
      let a = null;
      if (this.has(e)) this.set(e, t, true, r);
      else {
        if (this.max > 0 && this.size === this.max) {
          a = { ...this.first };
          this.evict(true);
        }
        let s = (this.items[e] = {
          expiry: this.ttl > 0 ? Date.now() + this.ttl : this.ttl,
          key: e,
          prev: this.last,
          next: null,
          value: t,
        });
        if (++this.size === 1) {
          this.first = s;
        } else {
          this.last.next = s;
        }
        this.last = s;
      }
      return a;
    }
    set(e, t, r = false, a = this.resetTtl) {
      let s = this.items[e];
      if (r || s !== void 0) {
        s.value = t;
        if (r === false && a) {
          s.expiry = this.ttl > 0 ? Date.now() + this.ttl : this.ttl;
        }
        this.moveToEnd(s);
      } else {
        if (this.max > 0 && this.size === this.max) {
          this.evict(true);
        }
        s = this.items[e] = {
          expiry: this.ttl > 0 ? Date.now() + this.ttl : this.ttl,
          key: e,
          prev: this.last,
          next: null,
          value: t,
        };
        if (++this.size === 1) {
          this.first = s;
        } else {
          this.last.next = s;
        }
        this.last = s;
      }
      return this;
    }
    values(e = this.keys()) {
      let t = new Array(e.length);
      for (let i = 0; i < e.length; i++) t[i] = this.get(e[i]);
      return t;
    }
  };
  __name(lru, "lru");
});
