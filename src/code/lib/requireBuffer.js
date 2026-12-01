var requireBuffer = __commonJS((aW) => {
  "use strict";

  var nje = requireBase64Js();
  var rW = requireIeee754();
  var vdt =
    typeof Symbol == "function" && typeof Symbol.for == "function" ? Symbol.for("nodejs.util.inspect.custom") : null;
  aW.Buffer = Xe;
  aW.SlowBuffer = nmt;
  aW.INSPECT_MAX_BYTES = 50;
  var Nde = 2147483647;
  aW.kMaxLength = Nde;
  Xe.TYPED_ARRAY_SUPPORT = emt();
  if (!Xe.TYPED_ARRAY_SUPPORT && typeof console < "u" && typeof console.error == "function") {
    console.error(
      "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support.",
    );
  }
  function emt() {
    try {
      let i = new Uint8Array(1);
      let e = {
        foo: __name(function () {
          return 42;
        }, "foo"),
      };
      Object.setPrototypeOf(e, Uint8Array.prototype);
      Object.setPrototypeOf(i, e);
      return i.foo() === 42;
    } catch {
      return false;
    }
  }
  __name(emt, "typedArraySupport");
  Object.defineProperty(Xe.prototype, "parent", {
    enumerable: true,
    get: __name(function () {
      if (Xe.isBuffer(this)) return this.buffer;
    }, "get"),
  });
  Object.defineProperty(Xe.prototype, "offset", {
    enumerable: true,
    get: __name(function () {
      if (Xe.isBuffer(this)) return this.byteOffset;
    }, "get"),
  });
  function t4(i) {
    if (i > Nde) throw new RangeError('The value "' + i + '" is invalid for option "size"');
    let e = new Uint8Array(i);
    Object.setPrototypeOf(e, Xe.prototype);
    return e;
  }
  __name(t4, "createBuffer");
  function Xe(i, e, t) {
    if (typeof i == "number") {
      if (typeof e == "string")
        throw new TypeError('The "string" argument must be of type string. Received type number');
      return cje(i);
    }
    return xdt(i, e, t);
  }
  __name(Xe, "Buffer");
  Xe.poolSize = 8192;
  function xdt(i, e, t) {
    if (typeof i == "string") return rmt(i, e);
    if (ArrayBuffer.isView(i)) return imt(i);
    if (i == null)
      throw new TypeError(
        "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " +
          typeof i,
      );
    if (
      r2(i, ArrayBuffer) ||
      (i && r2(i.buffer, ArrayBuffer)) ||
      (typeof SharedArrayBuffer < "u" && (r2(i, SharedArrayBuffer) || (i && r2(i.buffer, SharedArrayBuffer))))
    )
      return oje(i, e, t);
    if (typeof i == "number")
      throw new TypeError('The "value" argument must not be of type number. Received type number');
    let r = i.valueOf && i.valueOf();
    if (r != null && r !== i) return Xe.from(r, e, t);
    let a = amt(i);
    if (a) return a;
    if (typeof Symbol < "u" && Symbol.toPrimitive != null && typeof i[Symbol.toPrimitive] == "function")
      return Xe.from(i[Symbol.toPrimitive]("string"), e, t);
    throw new TypeError(
      "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " +
        typeof i,
    );
  }
  __name(xdt, "from");
  Xe.from = function (i, e, t) {
    return xdt(i, e, t);
  };
  Object.setPrototypeOf(Xe.prototype, Uint8Array.prototype);
  Object.setPrototypeOf(Xe, Uint8Array);
  function Cdt(i) {
    if (typeof i != "number") throw new TypeError('"size" argument must be of type number');
    if (i < 0) throw new RangeError('The value "' + i + '" is invalid for option "size"');
  }
  __name(Cdt, "assertSize");
  function tmt(i, e, t) {
    Cdt(i);
    return i <= 0 ? t4(i) : e !== void 0 ? (typeof t == "string" ? t4(i).fill(e, t) : t4(i).fill(e)) : t4(i);
  }
  __name(tmt, "alloc");
  Xe.alloc = function (i, e, t) {
    return tmt(i, e, t);
  };
  function cje(i) {
    Cdt(i);
    return t4(i < 0 ? 0 : fje(i) | 0);
  }
  __name(cje, "allocUnsafe");
  Xe.allocUnsafe = function (i) {
    return cje(i);
  };
  Xe.allocUnsafeSlow = function (i) {
    return cje(i);
  };
  function rmt(i, e) {
    if (typeof e != "string" || e === "") {
      e = "utf8";
    }
    if (!Xe.isEncoding(e)) throw new TypeError("Unknown encoding: " + e);
    let t = Edt(i, e) | 0;
    let r = t4(t);
    let a = r.write(i, e);
    if (a !== t) {
      r = r.slice(0, a);
    }
    return r;
  }
  __name(rmt, "fromString");
  function sje(i) {
    let e = i.length < 0 ? 0 : fje(i.length) | 0;
    let t = t4(e);
    for (let r = 0; r < e; r += 1) t[r] = i[r] & 255;
    return t;
  }
  __name(sje, "fromArrayLike");
  function imt(i) {
    if (r2(i, Uint8Array)) {
      let e = new Uint8Array(i);
      return oje(e.buffer, e.byteOffset, e.byteLength);
    }
    return sje(i);
  }
  __name(imt, "fromArrayView");
  function oje(i, e, t) {
    if (e < 0 || i.byteLength < e) throw new RangeError('"offset" is outside of buffer bounds');
    if (i.byteLength < e + (t || 0)) throw new RangeError('"length" is outside of buffer bounds');
    let r;
    if (e === void 0 && t === void 0) {
      r = new Uint8Array(i);
    } else {
      if (t === void 0) {
        r = new Uint8Array(i, e);
      } else {
        r = new Uint8Array(i, e, t);
      }
    }
    Object.setPrototypeOf(r, Xe.prototype);
    return r;
  }
  __name(oje, "fromArrayBuffer");
  function amt(i) {
    if (Xe.isBuffer(i)) {
      let e = fje(i.length) | 0;
      let t = t4(e);
      t.length === 0 || i.copy(t, 0, 0, e);
      return t;
    }
    if (i.length !== void 0) return typeof i.length != "number" || bje(i.length) ? t4(0) : sje(i);
    if (i.type === "Buffer" && Array.isArray(i.data)) return sje(i.data);
  }
  __name(amt, "fromObject");
  function fje(i) {
    if (i >= Nde)
      throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + Nde.toString(16) + " bytes");
    return i | 0;
  }
  __name(fje, "checked");
  function nmt(i) {
    if (+i != i) {
      i = 0;
    }
    return Xe.alloc(+i);
  }
  __name(nmt, "SlowBuffer");
  Xe.isBuffer = __name(function (e) {
    return e != null && e._isBuffer === true && e !== Xe.prototype;
  }, "isBuffer");
  Xe.compare = __name(function (e, t) {
    if (r2(e, Uint8Array)) {
      e = Xe.from(e, e.offset, e.byteLength);
    }
    if (r2(t, Uint8Array)) {
      t = Xe.from(t, t.offset, t.byteLength);
    }
    if (!Xe.isBuffer(e) || !Xe.isBuffer(t))
      throw new TypeError('The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array');
    if (e === t) return 0;
    let r = e.length;
    let a = t.length;
    for (let s = 0, o = Math.min(r, a); s < o; ++s)
      if (e[s] !== t[s]) {
        r = e[s];
        a = t[s];
        break;
      }
    return r < a ? -1 : a < r ? 1 : 0;
  }, "compare");
  Xe.isEncoding = __name(function (e) {
    switch (String(e).toLowerCase()) {
      case "hex":
      case "utf8":
      case "utf-8":
      case "ascii":
      case "latin1":
      case "binary":
      case "base64":
      case "ucs2":
      case "ucs-2":
      case "utf16le":
      case "utf-16le":
        return true;
      default:
        return false;
    }
  }, "isEncoding");
  Xe.concat = __name(function (e, t) {
    if (!Array.isArray(e)) throw new TypeError('"list" argument must be an Array of Buffers');
    if (e.length === 0) return Xe.alloc(0);
    let r;
    if (t === void 0) for (t = 0, r = 0; r < e.length; ++r) t += e[r].length;
    let a = Xe.allocUnsafe(t);
    let s = 0;
    for (r = 0; r < e.length; ++r) {
      let o = e[r];
      if (r2(o, Uint8Array)) {
        if (s + o.length > a.length) {
          if (!Xe.isBuffer(o)) {
            o = Xe.from(o);
          }
          o.copy(a, s);
        } else {
          Uint8Array.prototype.set.call(a, o, s);
        }
      } else if (Xe.isBuffer(o)) o.copy(a, s);
      else throw new TypeError('"list" argument must be an Array of Buffers');
      s += o.length;
    }
    return a;
  }, "concat");
  function Edt(i, e) {
    if (Xe.isBuffer(i)) return i.length;
    if (ArrayBuffer.isView(i) || r2(i, ArrayBuffer)) return i.byteLength;
    if (typeof i != "string")
      throw new TypeError(
        'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof i,
      );
    let t = i.length;
    let r = arguments.length > 2 && arguments[2] === true;
    if (!r && t === 0) return 0;
    let a = false;
    for (;;)
      switch (e) {
        case "ascii":
        case "latin1":
        case "binary":
          return t;
        case "utf8":
        case "utf-8":
          return dje(i).length;
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
          return t * 2;
        case "hex":
          return t >>> 1;
        case "base64":
          return Pdt(i).length;
        default:
          if (a) return r ? -1 : dje(i).length;
          e = ("" + e).toLowerCase();
          a = true;
      }
  }
  __name(Edt, "byteLength");
  Xe.byteLength = Edt;
  function smt(i, e, t) {
    let r = false;
    if (e === void 0 || e < 0) {
      e = 0;
    }
    if (
      e > this.length ||
      ((t === void 0 || t > this.length) && (t = this.length), t <= 0) ||
      ((t >>>= 0), (e >>>= 0), t <= e)
    )
      return "";
    for (i || (i = "utf8"); ;)
      switch (i) {
        case "hex":
          return pmt(this, e, t);
        case "utf8":
        case "utf-8":
          return Wdt(this, e, t);
        case "ascii":
          return umt(this, e, t);
        case "latin1":
        case "binary":
          return hmt(this, e, t);
        case "base64":
          return bmt(this, e, t);
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
          return mmt(this, e, t);
        default:
          if (r) throw new TypeError("Unknown encoding: " + i);
          i = (i + "").toLowerCase();
          r = true;
      }
  }
  __name(smt, "slowToString");
  Xe.prototype._isBuffer = true;
  function Dy(i, e, t) {
    let r = i[e];
    i[e] = i[t];
    i[t] = r;
  }
  __name(Dy, "swap");
  Xe.prototype.swap16 = __name(function () {
    let e = this.length;
    if (e % 2 !== 0) throw new RangeError("Buffer size must be a multiple of 16-bits");
    for (let t = 0; t < e; t += 2) Dy(this, t, t + 1);
    return this;
  }, "swap16");
  Xe.prototype.swap32 = __name(function () {
    let e = this.length;
    if (e % 4 !== 0) throw new RangeError("Buffer size must be a multiple of 32-bits");
    for (let t = 0; t < e; t += 4) {
      Dy(this, t, t + 3);
      Dy(this, t + 1, t + 2);
    }
    return this;
  }, "swap32");
  Xe.prototype.swap64 = __name(function () {
    let e = this.length;
    if (e % 8 !== 0) throw new RangeError("Buffer size must be a multiple of 64-bits");
    for (let t = 0; t < e; t += 8) {
      Dy(this, t, t + 7);
      Dy(this, t + 1, t + 6);
      Dy(this, t + 2, t + 5);
      Dy(this, t + 3, t + 4);
    }
    return this;
  }, "swap64");
  Xe.prototype.toString = __name(function () {
    let e = this.length;
    return e === 0 ? "" : arguments.length === 0 ? Wdt(this, 0, e) : smt.apply(this, arguments);
  }, "toString");
  Xe.prototype.toLocaleString = Xe.prototype.toString;
  Xe.prototype.equals = __name(function (e) {
    if (!Xe.isBuffer(e)) throw new TypeError("Argument must be a Buffer");
    return this === e ? true : Xe.compare(this, e) === 0;
  }, "equals");
  Xe.prototype.inspect = __name(function () {
    let e = "";
    let t = aW.INSPECT_MAX_BYTES;
    e = this.toString("hex", 0, t)
      .replace(/(.{2})/g, "$1 ")
      .trim();
    if (this.length > t) {
      e += " ... ";
    }
    return "<Buffer " + e + ">";
  }, "inspect");
  if (vdt) {
    Xe.prototype[vdt] = Xe.prototype.inspect;
  }
  Xe.prototype.compare = __name(function (e, t, r, a, s) {
    if (r2(e, Uint8Array)) {
      e = Xe.from(e, e.offset, e.byteLength);
    }
    if (!Xe.isBuffer(e))
      throw new TypeError('The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof e);
    if (t === void 0) {
      t = 0;
    }
    if (r === void 0) {
      r = e ? e.length : 0;
    }
    if (a === void 0) {
      a = 0;
    }
    if (s === void 0) {
      s = this.length;
    }
    if (t < 0 || r > e.length || a < 0 || s > this.length) throw new RangeError("out of range index");
    if (a >= s && t >= r) return 0;
    if (a >= s) return -1;
    if (t >= r) return 1;
    t >>>= 0;
    r >>>= 0;
    a >>>= 0;
    s >>>= 0;
    if (this === e) return 0;
    let o = s - a;
    let d = r - t;
    let c = Math.min(o, d);
    let f = this.slice(a, s);
    let l = e.slice(t, r);
    for (let b = 0; b < c; ++b)
      if (f[b] !== l[b]) {
        o = f[b];
        d = l[b];
        break;
      }
    return o < d ? -1 : d < o ? 1 : 0;
  }, "compare");
  function Mdt(i, e, t, r, a) {
    if (i.length === 0) return -1;
    if (typeof t == "string") {
      r = t;
      t = 0;
    } else {
      if (t > 2147483647) {
        t = 2147483647;
      } else {
        if (t < -2147483648) {
          t = -2147483648;
        }
      }
    }
    t = +t;
    if (bje(t)) {
      t = a ? 0 : i.length - 1;
    }
    if (t < 0) {
      t = i.length + t;
    }
    if (t >= i.length) {
      if (a) return -1;
      t = i.length - 1;
    } else if (t < 0)
      if (a) t = 0;
      else return -1;
    if (typeof e == "string") {
      e = Xe.from(e, r);
    }
    if (Xe.isBuffer(e)) return e.length === 0 ? -1 : wdt(i, e, t, r, a);
    if (typeof e == "number") {
      e = e & 255;
      return typeof Uint8Array.prototype.indexOf == "function"
        ? a
          ? Uint8Array.prototype.indexOf.call(i, e, t)
          : Uint8Array.prototype.lastIndexOf.call(i, e, t)
        : wdt(i, [e], t, r, a);
    }
    throw new TypeError("val must be string, number or Buffer");
  }
  __name(Mdt, "bidirectionalIndexOf");
  function wdt(i, e, t, r, a) {
    let s = 1;
    let o = i.length;
    let d = e.length;
    if (
      r !== void 0 &&
      ((r = String(r).toLowerCase()), r === "ucs2" || r === "ucs-2" || r === "utf16le" || r === "utf-16le")
    ) {
      if (i.length < 2 || e.length < 2) return -1;
      s = 2;
      o /= 2;
      d /= 2;
      t /= 2;
    }
    function c(l, b) {
      return s === 1 ? l[b] : l.readUInt16BE(b * s);
    }
    __name(c, "read");
    let f;
    if (a) {
      let l = -1;
      for (f = t; f < o; f++)
        if (c(i, f) === c(e, l === -1 ? 0 : f - l)) {
          if (l === -1) {
            l = f;
          }
          if (f - l + 1 === d) return l * s;
        } else {
          if (l !== -1) {
            f -= f - l;
          }
          l = -1;
        }
    } else
      for (t + d > o && (t = o - d), f = t; f >= 0; f--) {
        let l = true;
        for (let b = 0; b < d; b++)
          if (c(i, f + b) !== c(e, b)) {
            l = false;
            break;
          }
        if (l) return f;
      }
    return -1;
  }
  __name(wdt, "arrayIndexOf");
  Xe.prototype.includes = __name(function (e, t, r) {
    return this.indexOf(e, t, r) !== -1;
  }, "includes");
  Xe.prototype.indexOf = __name(function (e, t, r) {
    return Mdt(this, e, t, r, true);
  }, "indexOf");
  Xe.prototype.lastIndexOf = __name(function (e, t, r) {
    return Mdt(this, e, t, r, false);
  }, "lastIndexOf");
  function omt(i, e, t, r) {
    t = Number(t) || 0;
    let a = i.length - t;
    if (r) {
      r = Number(r);
      if (r > a) {
        r = a;
      }
    } else {
      r = a;
    }
    let s = e.length;
    if (r > s / 2) {
      r = s / 2;
    }
    let o;
    for (o = 0; o < r; ++o) {
      let d = parseInt(e.substr(o * 2, 2), 16);
      if (bje(d)) return o;
      i[t + o] = d;
    }
    return o;
  }
  __name(omt, "hexWrite");
  function dmt(i, e, t, r) {
    return Ode(dje(e, i.length - t), i, t, r);
  }
  __name(dmt, "utf8Write");
  function cmt(i, e, t, r) {
    return Ode(ymt(e), i, t, r);
  }
  __name(cmt, "asciiWrite");
  function fmt(i, e, t, r) {
    return Ode(Pdt(e), i, t, r);
  }
  __name(fmt, "base64Write");
  function lmt(i, e, t, r) {
    return Ode(Imt(e, i.length - t), i, t, r);
  }
  __name(lmt, "ucs2Write");
  Xe.prototype.write = __name(function (e, t, r, a) {
    if (t === void 0) {
      a = "utf8";
      r = this.length;
      t = 0;
    } else if (r === void 0 && typeof t == "string") {
      a = t;
      r = this.length;
      t = 0;
    } else if (isFinite(t)) {
      t = t >>> 0;
      if (isFinite(r)) {
        r = r >>> 0;
        if (a === void 0) {
          a = "utf8";
        }
      } else {
        a = r;
        r = void 0;
      }
    } else throw new Error("Buffer.write(string, encoding, offset[, length]) is no longer supported");
    let s = this.length - t;
    if (r === void 0 || r > s) {
      r = s;
    }
    if ((e.length > 0 && (r < 0 || t < 0)) || t > this.length)
      throw new RangeError("Attempt to write outside buffer bounds");
    if (!a) {
      a = "utf8";
    }
    let o = false;
    for (;;)
      switch (a) {
        case "hex":
          return omt(this, e, t, r);
        case "utf8":
        case "utf-8":
          return dmt(this, e, t, r);
        case "ascii":
        case "latin1":
        case "binary":
          return cmt(this, e, t, r);
        case "base64":
          return fmt(this, e, t, r);
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
          return lmt(this, e, t, r);
        default:
          if (o) throw new TypeError("Unknown encoding: " + a);
          a = ("" + a).toLowerCase();
          o = true;
      }
  }, "write");
  Xe.prototype.toJSON = __name(function () {
    return { type: "Buffer", data: Array.prototype.slice.call(this._arr || this, 0) };
  }, "toJSON");
  function bmt(i, e, t) {
    return e === 0 && t === i.length ? nje.fromByteArray(i) : nje.fromByteArray(i.slice(e, t));
  }
  __name(bmt, "base64Slice");
  function Wdt(i, e, t) {
    t = Math.min(i.length, t);
    let r = [];
    let a = e;
    for (; a < t;) {
      let s = i[a];
      let o = null;
      let d = s > 239 ? 4 : s > 223 ? 3 : s > 191 ? 2 : 1;
      if (a + d <= t) {
        let c;
        let f;
        let l;
        let b;
        switch (d) {
          case 1:
            if (s < 128) {
              o = s;
            }
            break;
          case 2:
            c = i[a + 1];
            if ((c & 192) === 128) {
              b = ((s & 31) << 6) | (c & 63);
              if (b > 127) {
                o = b;
              }
            }
            break;
          case 3:
            c = i[a + 1];
            f = i[a + 2];
            if ((c & 192) === 128 && (f & 192) === 128) {
              b = ((s & 15) << 12) | ((c & 63) << 6) | (f & 63);
              if (b > 2047 && (b < 55296 || b > 57343)) {
                o = b;
              }
            }
            break;
          case 4:
            c = i[a + 1];
            f = i[a + 2];
            l = i[a + 3];
            if ((c & 192) === 128 && (f & 192) === 128 && (l & 192) === 128) {
              b = ((s & 15) << 18) | ((c & 63) << 12) | ((f & 63) << 6) | (l & 63);
              if (b > 65535 && b < 1114112) {
                o = b;
              }
            }
        }
      }
      if (o === null) {
        o = 65533;
        d = 1;
      } else {
        if (o > 65535) {
          o -= 65536;
          r.push(((o >>> 10) & 1023) | 55296);
          o = 56320 | (o & 1023);
        }
      }
      r.push(o);
      a += d;
    }
    return _mt(r);
  }
  __name(Wdt, "utf8Slice");
  var ydt = 4096;
  function _mt(i) {
    let e = i.length;
    if (e <= ydt) return String.fromCharCode.apply(String, i);
    let t = "";
    let r = 0;
    for (; r < e;) t += String.fromCharCode.apply(String, i.slice(r, (r += ydt)));
    return t;
  }
  __name(_mt, "decodeCodePointsArray");
  function umt(i, e, t) {
    let r = "";
    t = Math.min(i.length, t);
    for (let a = e; a < t; ++a) r += String.fromCharCode(i[a] & 127);
    return r;
  }
  __name(umt, "asciiSlice");
  function hmt(i, e, t) {
    let r = "";
    t = Math.min(i.length, t);
    for (let a = e; a < t; ++a) r += String.fromCharCode(i[a]);
    return r;
  }
  __name(hmt, "latin1Slice");
  function pmt(i, e, t) {
    let r = i.length;
    if (!e || e < 0) {
      e = 0;
    }
    if (!t || t < 0 || t > r) {
      t = r;
    }
    let a = "";
    for (let s = e; s < t; ++s) a += xmt[i[s]];
    return a;
  }
  __name(pmt, "hexSlice");
  function mmt(i, e, t) {
    let r = i.slice(e, t);
    let a = "";
    for (let s = 0; s < r.length - 1; s += 2) a += String.fromCharCode(r[s] + r[s + 1] * 256);
    return a;
  }
  __name(mmt, "utf16leSlice");
  Xe.prototype.slice = __name(function (e, t) {
    let r = this.length;
    e = ~~e;
    t = t === void 0 ? r : ~~t;
    if (e < 0) {
      e += r;
      if (e < 0) {
        e = 0;
      }
    } else {
      if (e > r) {
        e = r;
      }
    }
    if (t < 0) {
      t += r;
      if (t < 0) {
        t = 0;
      }
    } else {
      if (t > r) {
        t = r;
      }
    }
    if (t < e) {
      t = e;
    }
    let a = this.subarray(e, t);
    Object.setPrototypeOf(a, Xe.prototype);
    return a;
  }, "slice");
  function Ac(i, e, t) {
    if (i % 1 !== 0 || i < 0) throw new RangeError("offset is not uint");
    if (i + e > t) throw new RangeError("Trying to access beyond buffer length");
  }
  __name(Ac, "checkOffset");
  Xe.prototype.readUintLE = Xe.prototype.readUIntLE = __name(function (e, t, r) {
    e = e >>> 0;
    t = t >>> 0;
    if (!r) {
      Ac(e, t, this.length);
    }
    let a = this[e];
    let s = 1;
    let o = 0;
    for (; ++o < t && (s *= 256);) a += this[e + o] * s;
    return a;
  }, "readUIntLE");
  Xe.prototype.readUintBE = Xe.prototype.readUIntBE = __name(function (e, t, r) {
    e = e >>> 0;
    t = t >>> 0;
    if (!r) {
      Ac(e, t, this.length);
    }
    let a = this[e + --t];
    let s = 1;
    for (; t > 0 && (s *= 256);) a += this[e + --t] * s;
    return a;
  }, "readUIntBE");
  Xe.prototype.readUint8 = Xe.prototype.readUInt8 = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 1, this.length);
    }
    return this[e];
  }, "readUInt8");
  Xe.prototype.readUint16LE = Xe.prototype.readUInt16LE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 2, this.length);
    }
    return this[e] | (this[e + 1] << 8);
  }, "readUInt16LE");
  Xe.prototype.readUint16BE = Xe.prototype.readUInt16BE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 2, this.length);
    }
    return (this[e] << 8) | this[e + 1];
  }, "readUInt16BE");
  Xe.prototype.readUint32LE = Xe.prototype.readUInt32LE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 4, this.length);
    }
    return (this[e] | (this[e + 1] << 8) | (this[e + 2] << 16)) + this[e + 3] * 16777216;
  }, "readUInt32LE");
  Xe.prototype.readUint32BE = Xe.prototype.readUInt32BE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 4, this.length);
    }
    return this[e] * 16777216 + ((this[e + 1] << 16) | (this[e + 2] << 8) | this[e + 3]);
  }, "readUInt32BE");
  Xe.prototype.readBigUInt64LE = V7(
    __name(function (e) {
      e = e >>> 0;
      iW(e, "offset");
      let t = this[e];
      let r = this[e + 7];
      if (t === void 0 || r === void 0) {
        nte(e, this.length - 8);
      }
      let a = t + this[++e] * 2 ** 8 + this[++e] * 2 ** 16 + this[++e] * 2 ** 24;
      let s = this[++e] + this[++e] * 2 ** 8 + this[++e] * 2 ** 16 + r * 2 ** 24;
      return BigInt(a) + (BigInt(s) << BigInt(32));
    }, "readBigUInt64LE"),
  );
  Xe.prototype.readBigUInt64BE = V7(
    __name(function (e) {
      e = e >>> 0;
      iW(e, "offset");
      let t = this[e];
      let r = this[e + 7];
      if (t === void 0 || r === void 0) {
        nte(e, this.length - 8);
      }
      let a = t * 2 ** 24 + this[++e] * 2 ** 16 + this[++e] * 2 ** 8 + this[++e];
      let s = this[++e] * 2 ** 24 + this[++e] * 2 ** 16 + this[++e] * 2 ** 8 + r;
      return (BigInt(a) << BigInt(32)) + BigInt(s);
    }, "readBigUInt64BE"),
  );
  Xe.prototype.readIntLE = __name(function (e, t, r) {
    e = e >>> 0;
    t = t >>> 0;
    if (!r) {
      Ac(e, t, this.length);
    }
    let a = this[e];
    let s = 1;
    let o = 0;
    for (; ++o < t && (s *= 256);) a += this[e + o] * s;
    s *= 128;
    if (a >= s) {
      a -= Math.pow(2, 8 * t);
    }
    return a;
  }, "readIntLE");
  Xe.prototype.readIntBE = __name(function (e, t, r) {
    e = e >>> 0;
    t = t >>> 0;
    if (!r) {
      Ac(e, t, this.length);
    }
    let a = t;
    let s = 1;
    let o = this[e + --a];
    for (; a > 0 && (s *= 256);) o += this[e + --a] * s;
    s *= 128;
    if (o >= s) {
      o -= Math.pow(2, 8 * t);
    }
    return o;
  }, "readIntBE");
  Xe.prototype.readInt8 = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 1, this.length);
    }
    return this[e] & 128 ? (255 - this[e] + 1) * -1 : this[e];
  }, "readInt8");
  Xe.prototype.readInt16LE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 2, this.length);
    }
    let r = this[e] | (this[e + 1] << 8);
    return r & 32768 ? r | 4294901760 : r;
  }, "readInt16LE");
  Xe.prototype.readInt16BE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 2, this.length);
    }
    let r = this[e + 1] | (this[e] << 8);
    return r & 32768 ? r | 4294901760 : r;
  }, "readInt16BE");
  Xe.prototype.readInt32LE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 4, this.length);
    }
    return this[e] | (this[e + 1] << 8) | (this[e + 2] << 16) | (this[e + 3] << 24);
  }, "readInt32LE");
  Xe.prototype.readInt32BE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 4, this.length);
    }
    return (this[e] << 24) | (this[e + 1] << 16) | (this[e + 2] << 8) | this[e + 3];
  }, "readInt32BE");
  Xe.prototype.readBigInt64LE = V7(
    __name(function (e) {
      e = e >>> 0;
      iW(e, "offset");
      let t = this[e];
      let r = this[e + 7];
      if (t === void 0 || r === void 0) {
        nte(e, this.length - 8);
      }
      let a = this[e + 4] + this[e + 5] * 2 ** 8 + this[e + 6] * 2 ** 16 + (r << 24);
      return (BigInt(a) << BigInt(32)) + BigInt(t + this[++e] * 2 ** 8 + this[++e] * 2 ** 16 + this[++e] * 2 ** 24);
    }, "readBigInt64LE"),
  );
  Xe.prototype.readBigInt64BE = V7(
    __name(function (e) {
      e = e >>> 0;
      iW(e, "offset");
      let t = this[e];
      let r = this[e + 7];
      if (t === void 0 || r === void 0) {
        nte(e, this.length - 8);
      }
      let a = (t << 24) + this[++e] * 2 ** 16 + this[++e] * 2 ** 8 + this[++e];
      return (BigInt(a) << BigInt(32)) + BigInt(this[++e] * 2 ** 24 + this[++e] * 2 ** 16 + this[++e] * 2 ** 8 + r);
    }, "readBigInt64BE"),
  );
  Xe.prototype.readFloatLE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 4, this.length);
    }
    return rW.read(this, e, true, 23, 4);
  }, "readFloatLE");
  Xe.prototype.readFloatBE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 4, this.length);
    }
    return rW.read(this, e, false, 23, 4);
  }, "readFloatBE");
  Xe.prototype.readDoubleLE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 8, this.length);
    }
    return rW.read(this, e, true, 52, 8);
  }, "readDoubleLE");
  Xe.prototype.readDoubleBE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Ac(e, 8, this.length);
    }
    return rW.read(this, e, false, 52, 8);
  }, "readDoubleBE");
  function ib(i, e, t, r, a, s) {
    if (!Xe.isBuffer(i)) throw new TypeError('"buffer" argument must be a Buffer instance');
    if (e > a || e < s) throw new RangeError('"value" argument is out of bounds');
    if (t + r > i.length) throw new RangeError("Index out of range");
  }
  __name(ib, "checkInt");
  Xe.prototype.writeUintLE = Xe.prototype.writeUIntLE = __name(function (e, t, r, a) {
    e = +e;
    t = t >>> 0;
    r = r >>> 0;
    if (!a) {
      let d = Math.pow(2, 8 * r) - 1;
      ib(this, e, t, r, d, 0);
    }
    let s = 1;
    let o = 0;
    for (this[t] = e & 255; ++o < r && (s *= 256);) this[t + o] = (e / s) & 255;
    return t + r;
  }, "writeUIntLE");
  Xe.prototype.writeUintBE = Xe.prototype.writeUIntBE = __name(function (e, t, r, a) {
    e = +e;
    t = t >>> 0;
    r = r >>> 0;
    if (!a) {
      let d = Math.pow(2, 8 * r) - 1;
      ib(this, e, t, r, d, 0);
    }
    let s = r - 1;
    let o = 1;
    for (this[t + s] = e & 255; --s >= 0 && (o *= 256);) this[t + s] = (e / o) & 255;
    return t + r;
  }, "writeUIntBE");
  Xe.prototype.writeUint8 = Xe.prototype.writeUInt8 = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      ib(this, e, t, 1, 255, 0);
    }
    this[t] = e & 255;
    return t + 1;
  }, "writeUInt8");
  Xe.prototype.writeUint16LE = Xe.prototype.writeUInt16LE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      ib(this, e, t, 2, 65535, 0);
    }
    this[t] = e & 255;
    this[t + 1] = e >>> 8;
    return t + 2;
  }, "writeUInt16LE");
  Xe.prototype.writeUint16BE = Xe.prototype.writeUInt16BE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      ib(this, e, t, 2, 65535, 0);
    }
    this[t] = e >>> 8;
    this[t + 1] = e & 255;
    return t + 2;
  }, "writeUInt16BE");
  Xe.prototype.writeUint32LE = Xe.prototype.writeUInt32LE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      ib(this, e, t, 4, 4294967295, 0);
    }
    this[t + 3] = e >>> 24;
    this[t + 2] = e >>> 16;
    this[t + 1] = e >>> 8;
    this[t] = e & 255;
    return t + 4;
  }, "writeUInt32LE");
  Xe.prototype.writeUint32BE = Xe.prototype.writeUInt32BE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      ib(this, e, t, 4, 4294967295, 0);
    }
    this[t] = e >>> 24;
    this[t + 1] = e >>> 16;
    this[t + 2] = e >>> 8;
    this[t + 3] = e & 255;
    return t + 4;
  }, "writeUInt32BE");
  function Bdt(i, e, t, r, a) {
    Sdt(e, r, a, i, t, 7);
    let s = Number(e & BigInt(4294967295));
    i[t++] = s;
    s = s >> 8;
    i[t++] = s;
    s = s >> 8;
    i[t++] = s;
    s = s >> 8;
    i[t++] = s;
    let o = Number((e >> BigInt(32)) & BigInt(4294967295));
    i[t++] = o;
    o = o >> 8;
    i[t++] = o;
    o = o >> 8;
    i[t++] = o;
    o = o >> 8;
    i[t++] = o;
    return t;
  }
  __name(Bdt, "wrtBigUInt64LE");
  function Adt(i, e, t, r, a) {
    Sdt(e, r, a, i, t, 7);
    let s = Number(e & BigInt(4294967295));
    i[t + 7] = s;
    s = s >> 8;
    i[t + 6] = s;
    s = s >> 8;
    i[t + 5] = s;
    s = s >> 8;
    i[t + 4] = s;
    let o = Number((e >> BigInt(32)) & BigInt(4294967295));
    i[t + 3] = o;
    o = o >> 8;
    i[t + 2] = o;
    o = o >> 8;
    i[t + 1] = o;
    o = o >> 8;
    i[t] = o;
    return t + 8;
  }
  __name(Adt, "wrtBigUInt64BE");
  Xe.prototype.writeBigUInt64LE = V7(
    __name(function (e, t = 0) {
      return Bdt(this, e, t, BigInt(0), BigInt("0xffffffffffffffff"));
    }, "writeBigUInt64LE"),
  );
  Xe.prototype.writeBigUInt64BE = V7(
    __name(function (e, t = 0) {
      return Adt(this, e, t, BigInt(0), BigInt("0xffffffffffffffff"));
    }, "writeBigUInt64BE"),
  );
  Xe.prototype.writeIntLE = __name(function (e, t, r, a) {
    e = +e;
    t = t >>> 0;
    if (!a) {
      let c = Math.pow(2, 8 * r - 1);
      ib(this, e, t, r, c - 1, -c);
    }
    let s = 0;
    let o = 1;
    let d = 0;
    for (this[t] = e & 255; ++s < r && (o *= 256);) {
      if (e < 0 && d === 0 && this[t + s - 1] !== 0) {
        d = 1;
      }
      this[t + s] = (((e / o) >> 0) - d) & 255;
    }
    return t + r;
  }, "writeIntLE");
  Xe.prototype.writeIntBE = __name(function (e, t, r, a) {
    e = +e;
    t = t >>> 0;
    if (!a) {
      let c = Math.pow(2, 8 * r - 1);
      ib(this, e, t, r, c - 1, -c);
    }
    let s = r - 1;
    let o = 1;
    let d = 0;
    for (this[t + s] = e & 255; --s >= 0 && (o *= 256);) {
      if (e < 0 && d === 0 && this[t + s + 1] !== 0) {
        d = 1;
      }
      this[t + s] = (((e / o) >> 0) - d) & 255;
    }
    return t + r;
  }, "writeIntBE");
  Xe.prototype.writeInt8 = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      ib(this, e, t, 1, 127, -128);
    }
    if (e < 0) {
      e = 255 + e + 1;
    }
    this[t] = e & 255;
    return t + 1;
  }, "writeInt8");
  Xe.prototype.writeInt16LE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      ib(this, e, t, 2, 32767, -32768);
    }
    this[t] = e & 255;
    this[t + 1] = e >>> 8;
    return t + 2;
  }, "writeInt16LE");
  Xe.prototype.writeInt16BE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      ib(this, e, t, 2, 32767, -32768);
    }
    this[t] = e >>> 8;
    this[t + 1] = e & 255;
    return t + 2;
  }, "writeInt16BE");
  Xe.prototype.writeInt32LE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      ib(this, e, t, 4, 2147483647, -2147483648);
    }
    this[t] = e & 255;
    this[t + 1] = e >>> 8;
    this[t + 2] = e >>> 16;
    this[t + 3] = e >>> 24;
    return t + 4;
  }, "writeInt32LE");
  Xe.prototype.writeInt32BE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      ib(this, e, t, 4, 2147483647, -2147483648);
    }
    if (e < 0) {
      e = 4294967295 + e + 1;
    }
    this[t] = e >>> 24;
    this[t + 1] = e >>> 16;
    this[t + 2] = e >>> 8;
    this[t + 3] = e & 255;
    return t + 4;
  }, "writeInt32BE");
  Xe.prototype.writeBigInt64LE = V7(
    __name(function (e, t = 0) {
      return Bdt(this, e, t, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
    }, "writeBigInt64LE"),
  );
  Xe.prototype.writeBigInt64BE = V7(
    __name(function (e, t = 0) {
      return Adt(this, e, t, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
    }, "writeBigInt64BE"),
  );
  function Tdt(i, e, t, r, a, s) {
    if (t + r > i.length) throw new RangeError("Index out of range");
    if (t < 0) throw new RangeError("Index out of range");
  }
  __name(Tdt, "checkIEEE754");
  function Rdt(i, e, t, r, a) {
    e = +e;
    t = t >>> 0;
    if (!a) {
      Tdt(i, e, t, 4, 34028234663852886e22, -34028234663852886e22);
    }
    rW.write(i, e, t, r, 23, 4);
    return t + 4;
  }
  __name(Rdt, "writeFloat");
  Xe.prototype.writeFloatLE = __name(function (e, t, r) {
    return Rdt(this, e, t, true, r);
  }, "writeFloatLE");
  Xe.prototype.writeFloatBE = __name(function (e, t, r) {
    return Rdt(this, e, t, false, r);
  }, "writeFloatBE");
  function kdt(i, e, t, r, a) {
    e = +e;
    t = t >>> 0;
    if (!a) {
      Tdt(i, e, t, 8, 17976931348623157e292, -17976931348623157e292);
    }
    rW.write(i, e, t, r, 52, 8);
    return t + 8;
  }
  __name(kdt, "writeDouble");
  Xe.prototype.writeDoubleLE = __name(function (e, t, r) {
    return kdt(this, e, t, true, r);
  }, "writeDoubleLE");
  Xe.prototype.writeDoubleBE = __name(function (e, t, r) {
    return kdt(this, e, t, false, r);
  }, "writeDoubleBE");
  Xe.prototype.copy = __name(function (e, t, r, a) {
    if (!Xe.isBuffer(e)) throw new TypeError("argument should be a Buffer");
    if (!r) {
      r = 0;
    }
    if (!a && a !== 0) {
      a = this.length;
    }
    if (t >= e.length) {
      t = e.length;
    }
    if (!t) {
      t = 0;
    }
    if (a > 0 && a < r) {
      a = r;
    }
    if (a === r || e.length === 0 || this.length === 0) return 0;
    if (t < 0) throw new RangeError("targetStart out of bounds");
    if (r < 0 || r >= this.length) throw new RangeError("Index out of range");
    if (a < 0) throw new RangeError("sourceEnd out of bounds");
    if (a > this.length) {
      a = this.length;
    }
    if (e.length - t < a - r) {
      a = e.length - t + r;
    }
    let s = a - r;
    if (this === e && typeof Uint8Array.prototype.copyWithin == "function") {
      this.copyWithin(t, r, a);
    } else {
      Uint8Array.prototype.set.call(e, this.subarray(r, a), t);
    }
    return s;
  }, "copy");
  Xe.prototype.fill = __name(function (e, t, r, a) {
    if (typeof e == "string") {
      if (typeof t == "string") {
        a = t;
        t = 0;
        r = this.length;
      } else {
        if (typeof r == "string") {
          a = r;
          r = this.length;
        }
      }
      if (a !== void 0 && typeof a != "string") throw new TypeError("encoding must be a string");
      if (typeof a == "string" && !Xe.isEncoding(a)) throw new TypeError("Unknown encoding: " + a);
      if (e.length === 1) {
        let o = e.charCodeAt(0);
        if ((a === "utf8" && o < 128) || a === "latin1") {
          e = o;
        }
      }
    } else if (typeof e == "number") {
      e = e & 255;
    } else {
      if (typeof e == "boolean") {
        e = Number(e);
      }
    }
    if (t < 0 || this.length < t || this.length < r) throw new RangeError("Out of range index");
    if (r <= t) return this;
    t = t >>> 0;
    r = r === void 0 ? this.length : r >>> 0;
    if (!e) {
      e = 0;
    }
    let s;
    if (typeof e == "number") for (s = t; s < r; ++s) this[s] = e;
    else {
      let o = Xe.isBuffer(e) ? e : Xe.from(e, a);
      let d = o.length;
      if (d === 0) throw new TypeError('The value "' + e + '" is invalid for argument "value"');
      for (s = 0; s < r - t; ++s) this[s + t] = o[s % d];
    }
    return this;
  }, "fill");
  var tW = {};
  function lje(i, e, t) {
    tW[i] = class extends t {
      static {
        __name(this, "NodeError");
      }
      constructor() {
        super();
        Object.defineProperty(this, "message", { value: e.apply(this, arguments), writable: true, configurable: true });
        this.name = `${this.name} [${i}]`;
        this.stack;
        delete this.name;
      }
      get code() {
        return i;
      }
      set code(a) {
        Object.defineProperty(this, "code", { configurable: true, enumerable: true, value: a, writable: true });
      }
      toString() {
        return `${this.name} [${i}]: ${this.message}`;
      }
    };
  }
  __name(lje, "E");
  lje(
    "ERR_BUFFER_OUT_OF_BOUNDS",
    function (i) {
      return i ? `${i} is outside of buffer bounds` : "Attempt to access memory outside buffer bounds";
    },
    RangeError,
  );
  lje(
    "ERR_INVALID_ARG_TYPE",
    function (i, e) {
      return `The "${i}" argument must be of type number. Received type ${typeof e}`;
    },
    TypeError,
  );
  lje(
    "ERR_OUT_OF_RANGE",
    function (i, e, t) {
      let r = `The value of "${i}" is out of range.`;
      let a = t;
      if (Number.isInteger(t) && Math.abs(t) > 2 ** 32) {
        a = Idt(String(t));
      } else {
        if (typeof t == "bigint") {
          a = String(t);
          if (t > BigInt(2) ** BigInt(32) || t < -(BigInt(2) ** BigInt(32))) {
            a = Idt(a);
          }
          a += "n";
        }
      }
      r += ` It must be ${e}. Received ${a}`;
      return r;
    },
    RangeError,
  );
  function Idt(i) {
    let e = "";
    let t = i.length;
    let r = i[0] === "-" ? 1 : 0;
    for (; t >= r + 4; t -= 3) e = `_${i.slice(t - 3, t)}${e}`;
    return `${i.slice(0, t)}${e}`;
  }
  __name(Idt, "addNumericalSeparator");
  function gmt(i, e, t) {
    iW(e, "offset");
    if (i[e] === void 0 || i[e + t] === void 0) {
      nte(e, i.length - (t + 1));
    }
  }
  __name(gmt, "checkBounds");
  function Sdt(i, e, t, r, a, s) {
    if (i > t || i < e) {
      let o = typeof e == "bigint" ? "n" : "";
      let d;
      throw (
        s > 3
          ? e === 0 || e === BigInt(0)
            ? (d = `>= 0${o} and < 2${o} ** ${(s + 1) * 8}${o}`)
            : (d = `>= -(2${o} ** ${(s + 1) * 8 - 1}${o}) and < 2 ** ${(s + 1) * 8 - 1}${o}`)
          : (d = `>= ${e}${o} and <= ${t}${o}`),
        new tW.ERR_OUT_OF_RANGE("value", d, i)
      );
    }
    gmt(r, a, s);
  }
  __name(Sdt, "checkIntBI");
  function iW(i, e) {
    if (typeof i != "number") throw new tW.ERR_INVALID_ARG_TYPE(e, "number", i);
  }
  __name(iW, "validateNumber");
  function nte(i, e, t) {
    throw Math.floor(i) !== i
      ? (iW(i, t), new tW.ERR_OUT_OF_RANGE(t || "offset", "an integer", i))
      : e < 0
        ? new tW.ERR_BUFFER_OUT_OF_BOUNDS()
        : new tW.ERR_OUT_OF_RANGE(t || "offset", `>= ${t ? 1 : 0} and <= ${e}`, i);
  }
  __name(nte, "boundsError");
  var vmt = /[^+/0-9A-Za-z-_]/g;
  function wmt(i) {
    i = i.split("=")[0];
    i = i.trim().replace(vmt, "");
    if (i.length < 2) return "";
    for (; i.length % 4 !== 0;) i = i + "=";
    return i;
  }
  __name(wmt, "base64clean");
  function dje(i, e) {
    e = e || 1 / 0;
    let t;
    let r = i.length;
    let a = null;
    let s = [];
    for (let o = 0; o < r; ++o) {
      t = i.charCodeAt(o);
      if (t > 55295 && t < 57344) {
        if (!a) {
          if (t > 56319) {
            if ((e -= 3) > -1) {
              s.push(239, 191, 189);
            }
            continue;
          } else if (o + 1 === r) {
            if ((e -= 3) > -1) {
              s.push(239, 191, 189);
            }
            continue;
          }
          a = t;
          continue;
        }
        if (t < 56320) {
          if ((e -= 3) > -1) {
            s.push(239, 191, 189);
          }
          a = t;
          continue;
        }
        t = (((a - 55296) << 10) | (t - 56320)) + 65536;
      } else if (a && (e -= 3) > -1) {
        s.push(239, 191, 189);
      }
      a = null;
      if (t < 128) {
        if ((e -= 1) < 0) break;
        s.push(t);
      } else if (t < 2048) {
        if ((e -= 2) < 0) break;
        s.push((t >> 6) | 192, (t & 63) | 128);
      } else if (t < 65536) {
        if ((e -= 3) < 0) break;
        s.push((t >> 12) | 224, ((t >> 6) & 63) | 128, (t & 63) | 128);
      } else if (t < 1114112) {
        if ((e -= 4) < 0) break;
        s.push((t >> 18) | 240, ((t >> 12) & 63) | 128, ((t >> 6) & 63) | 128, (t & 63) | 128);
      } else throw new Error("Invalid code point");
    }
    return s;
  }
  __name(dje, "utf8ToBytes");
  function ymt(i) {
    let e = [];
    for (let t = 0; t < i.length; ++t) e.push(i.charCodeAt(t) & 255);
    return e;
  }
  __name(ymt, "asciiToBytes");
  function Imt(i, e) {
    let t;
    let r;
    let a;
    let s = [];
    for (let o = 0; o < i.length && !((e -= 2) < 0); ++o) {
      t = i.charCodeAt(o);
      r = t >> 8;
      a = t % 256;
      s.push(a);
      s.push(r);
    }
    return s;
  }
  __name(Imt, "utf16leToBytes");
  function Pdt(i) {
    return nje.toByteArray(wmt(i));
  }
  __name(Pdt, "base64ToBytes");
  function Ode(i, e, t, r) {
    let a;
    for (a = 0; a < r && !(a + t >= e.length || a >= i.length); ++a) e[a + t] = i[a];
    return a;
  }
  __name(Ode, "blitBuffer");
  function r2(i, e) {
    return (
      i instanceof e ||
      (i != null && i.constructor != null && i.constructor.name != null && i.constructor.name === e.name)
    );
  }
  __name(r2, "isInstance");
  function bje(i) {
    return i !== i;
  }
  __name(bje, "numberIsNaN");
  var xmt = (function () {
    let i = "0123456789abcdef";
    let e = new Array(256);
    for (let t = 0; t < 16; ++t) {
      let r = t * 16;
      for (let a = 0; a < 16; ++a) e[r + a] = i[t] + i[a];
    }
    return e;
  })();
  function V7(i) {
    return typeof BigInt > "u" ? Cmt : i;
  }
  __name(V7, "defineBigIntMethod");
  function Cmt() {
    throw new Error("BigInt not supported");
  }
  __name(Cmt, "BufferBigIntNotDefined");
});
