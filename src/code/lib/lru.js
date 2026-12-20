function lru(max = 1e3, ttl = 0, resetTtl = false) {
  if (isNaN(max) || max < 0) throw new TypeError("Invalid max value");
  if (isNaN(ttl) || ttl < 0) throw new TypeError("Invalid ttl value");
  if (typeof resetTtl != "boolean") throw new TypeError("Invalid resetTtl value");
  return new LRU(max, ttl, resetTtl);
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
    delete(key) {
      if (this.has(key)) {
        let item = this.items[key];
        delete this.items[key];
        this.size--;
        if (item.prev !== null) {
          item.prev.next = item.next;
        }
        if (item.next !== null) {
          item.next.prev = item.prev;
        }
        if (this.first === item) {
          this.first = item.next;
        }
        if (this.last === item) {
          this.last = item.prev;
        }
      }
      return this;
    }
    entries(keys = this.keys()) {
      let entries = new Array(keys.length);
      for (let index = 0; index < keys.length; index++) {
        let key = keys[index];
        entries[index] = [key, this.get(key)];
      }
      return entries;
    }
    evict(force = false) {
      if (force || this.size > 0) {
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
    expiresAt(key) {
      let expiry;
      if (this.has(key)) {
        expiry = this.items[key].expiry;
      }
      return expiry;
    }
    get(key) {
      let item = this.items[key];
      if (item !== void 0) {
        if (this.ttl > 0 && item.expiry <= Date.now()) {
          this.delete(key);
          return;
        }
        this.moveToEnd(item);
        return item.value;
      }
    }
    has(key) {
      return key in this.items;
    }
    moveToEnd(item) {
      if (this.last !== item) {
        if (item.prev !== null) {
          item.prev.next = item.next;
        }
        if (item.next !== null) {
          item.next.prev = item.prev;
        }
        if (this.first === item) {
          this.first = item.next;
        }
        item.prev = this.last;
        item.next = null;
        if (this.last !== null) {
          this.last.next = item;
        }
        this.last = item;
        if (this.first === null) {
          this.first = item;
        }
      }
    }
    keys() {
      let keys = new Array(this.size);
      let item = this.first;
      let index = 0;
      for (; item !== null;) {
        keys[index++] = item.key;
        item = item.next;
      }
      return keys;
    }
    setWithEvicted(key, value, resetTtl = this.resetTtl) {
      let evicted = null;
      if (this.has(key)) this.set(key, value, true, resetTtl);
      else {
        if (this.max > 0 && this.size === this.max) {
          evicted = { ...this.first };
          this.evict(true);
        }
        let item = (this.items[key] = {
          expiry: this.ttl > 0 ? Date.now() + this.ttl : this.ttl,
          key,
          prev: this.last,
          next: null,
          value,
        });
        if (++this.size === 1) {
          this.first = item;
        } else {
          this.last.next = item;
        }
        this.last = item;
      }
      return evicted;
    }
    set(key, value, bypass = false, resetTtl = this.resetTtl) {
      let item = this.items[key];
      if (bypass || item !== void 0) {
        item.value = value;
        if (bypass === false && resetTtl) {
          item.expiry = this.ttl > 0 ? Date.now() + this.ttl : this.ttl;
        }
        this.moveToEnd(item);
      } else {
        if (this.max > 0 && this.size === this.max) {
          this.evict(true);
        }
        item = this.items[key] = {
          expiry: this.ttl > 0 ? Date.now() + this.ttl : this.ttl,
          key,
          prev: this.last,
          next: null,
          value,
        };
        if (++this.size === 1) {
          this.first = item;
        } else {
          this.last.next = item;
        }
        this.last = item;
      }
      return this;
    }
    values(keys = this.keys()) {
      let values = new Array(keys.length);
      for (let index = 0; index < keys.length; index++) values[index] = this.get(keys[index]);
      return values;
    }
  };
  __name(lru, "lru");
});
