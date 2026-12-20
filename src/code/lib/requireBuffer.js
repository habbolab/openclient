var requireBuffer = __commonJS((aB) => {
  "use strict";

  var XYe = requireBase64Js();
  var rB = requireIeee754();
  var clt =
    typeof Symbol == "function" && typeof Symbol.for == "function" ? Symbol.for("nodejs.util.inspect.custom") : null;
  aB.Buffer = et;
  aB.SlowBuffer = awt;
  aB.INSPECT_MAX_BYTES = 50;
  var bfe = 2147483647;
  aB.kMaxLength = bfe;
  et.TYPED_ARRAY_SUPPORT = Jvt();
  if (!et.TYPED_ARRAY_SUPPORT && typeof console < "u" && typeof console.error == "function") {
    console.error(
      "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support.",
    );
  }
  function Jvt() {
    try {
      let uint8Array = new Uint8Array(1);
      let e = {
        foo: __name(function () {
          return 42;
        }, "foo"),
      };
      Object.setPrototypeOf(e, Uint8Array.prototype);
      Object.setPrototypeOf(uint8Array, e);
      return uint8Array.foo() === 42;
    } catch {
      return false;
    }
  }
  __name(Jvt, "typedArraySupport");
  Object.defineProperty(et.prototype, "parent", {
    enumerable: true,
    get: __name(function () {
      if (et.isBuffer(this)) return this.buffer;
    }, "get"),
  });
  Object.defineProperty(et.prototype, "offset", {
    enumerable: true,
    get: __name(function () {
      if (et.isBuffer(this)) return this.byteOffset;
    }, "get"),
  });
  function A3(i) {
    if (i > bfe) throw new RangeError('The value "' + i + '" is invalid for option "size"');
    let uint8Array = new Uint8Array(i);
    Object.setPrototypeOf(uint8Array, et.prototype);
    return uint8Array;
  }
  __name(A3, "createBuffer");
  function et(i, e, t) {
    if (typeof i == "number") {
      if (typeof e == "string")
        throw new TypeError('The "string" argument must be of type string. Received type number');
      return qYe(i);
    }
    return _lt(i, e, t);
  }
  __name(et, "Buffer");
  et.poolSize = 8192;
  function _lt(i, e, t) {
    if (typeof i == "string") return twt(i, e);
    if (ArrayBuffer.isView(i)) return rwt(i);
    if (i == null)
      throw new TypeError(
        "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " +
          typeof i,
      );
    if (
      W4(i, ArrayBuffer) ||
      (i && W4(i.buffer, ArrayBuffer)) ||
      (typeof SharedArrayBuffer < "u" && (W4(i, SharedArrayBuffer) || (i && W4(i.buffer, SharedArrayBuffer))))
    )
      return $Ye(i, e, t);
    if (typeof i == "number")
      throw new TypeError('The "value" argument must not be of type number. Received type number');
    let r = i.valueOf && i.valueOf();
    if (r != null && r !== i) return et.from(r, e, t);
    let a = iwt(i);
    if (a) return a;
    if (typeof Symbol < "u" && Symbol.toPrimitive != null && typeof i[Symbol.toPrimitive] == "function")
      return et.from(i[Symbol.toPrimitive]("string"), e, t);
    throw new TypeError(
      "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " +
        typeof i,
    );
  }
  __name(_lt, "from");
  et.from = function (i, e, t) {
    return _lt(i, e, t);
  };
  Object.setPrototypeOf(et.prototype, Uint8Array.prototype);
  Object.setPrototypeOf(et, Uint8Array);
  function ult(i) {
    if (typeof i != "number") throw new TypeError('"size" argument must be of type number');
    if (i < 0) throw new RangeError('The value "' + i + '" is invalid for option "size"');
  }
  __name(ult, "assertSize");
  function ewt(i, e, t) {
    ult(i);
    return i <= 0 ? A3(i) : e !== void 0 ? (typeof t == "string" ? A3(i).fill(e, t) : A3(i).fill(e)) : A3(i);
  }
  __name(ewt, "alloc");
  et.alloc = function (i, e, t) {
    return ewt(i, e, t);
  };
  function qYe(i) {
    ult(i);
    return A3(i < 0 ? 0 : JYe(i) | 0);
  }
  __name(qYe, "allocUnsafe");
  et.allocUnsafe = function (i) {
    return qYe(i);
  };
  et.allocUnsafeSlow = function (i) {
    return qYe(i);
  };
  function twt(i, e) {
    if (typeof e != "string" || e === "") {
      e = "utf8";
    }
    if (!et.isEncoding(e)) throw new TypeError("Unknown encoding: " + e);
    let t = hlt(i, e) | 0;
    let r = A3(t);
    let a = r.write(i, e);
    if (a !== t) {
      r = r.slice(0, a);
    }
    return r;
  }
  __name(twt, "fromString");
  function KYe(i) {
    let e = i.length < 0 ? 0 : JYe(i.length) | 0;
    let t = A3(e);
    for (let r = 0; r < e; r += 1) t[r] = i[r] & 255;
    return t;
  }
  __name(KYe, "fromArrayLike");
  function rwt(i) {
    if (W4(i, Uint8Array)) {
      let uint8Array = new Uint8Array(i);
      return $Ye(uint8Array.buffer, uint8Array.byteOffset, uint8Array.byteLength);
    }
    return KYe(i);
  }
  __name(rwt, "fromArrayView");
  function $Ye(i, e, t) {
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
    Object.setPrototypeOf(r, et.prototype);
    return r;
  }
  __name($Ye, "fromArrayBuffer");
  function iwt(i) {
    if (et.isBuffer(i)) {
      let e = JYe(i.length) | 0;
      let t = A3(e);
      t.length === 0 || i.copy(t, 0, 0, e);
      return t;
    }
    if (i.length !== void 0) return typeof i.length != "number" || tXe(i.length) ? A3(0) : KYe(i);
    if (i.type === "Buffer" && Array.isArray(i.data)) return KYe(i.data);
  }
  __name(iwt, "fromObject");
  function JYe(i) {
    if (i >= bfe)
      throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + bfe.toString(16) + " bytes");
    return i | 0;
  }
  __name(JYe, "checked");
  function awt(i) {
    if (+i != i) {
      i = 0;
    }
    return et.alloc(+i);
  }
  __name(awt, "SlowBuffer");
  et.isBuffer = __name(function (e) {
    return e != null && e._isBuffer === true && e !== et.prototype;
  }, "isBuffer");
  et.compare = __name(function (e, t) {
    if (W4(e, Uint8Array)) {
      e = et.from(e, e.offset, e.byteLength);
    }
    if (W4(t, Uint8Array)) {
      t = et.from(t, t.offset, t.byteLength);
    }
    if (!et.isBuffer(e) || !et.isBuffer(t))
      throw new TypeError('The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array');
    if (e === t) return 0;
    let r = e.length;
    let a = t.length;
    for (let i = 0, o = Math.min(r, a); i < o; ++i)
      if (e[i] !== t[i]) {
        r = e[i];
        a = t[i];
        break;
      }
    return r < a ? -1 : a < r ? 1 : 0;
  }, "compare");
  et.isEncoding = __name(function (e) {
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
  et.concat = __name(function (e, t) {
    if (!Array.isArray(e)) throw new TypeError('"list" argument must be an Array of Buffers');
    if (e.length === 0) return et.alloc(0);
    let r;
    if (t === void 0) for (t = 0, r = 0; r < e.length; ++r) t += e[r].length;
    let a = et.allocUnsafe(t);
    let s = 0;
    for (r = 0; r < e.length; ++r) {
      let o = e[r];
      if (W4(o, Uint8Array)) {
        if (s + o.length > a.length) {
          if (!et.isBuffer(o)) {
            o = et.from(o);
          }
          o.copy(a, s);
        } else {
          Uint8Array.prototype.set.call(a, o, s);
        }
      } else if (et.isBuffer(o)) o.copy(a, s);
      else throw new TypeError('"list" argument must be an Array of Buffers');
      s += o.length;
    }
    return a;
  }, "concat");
  function hlt(i, e) {
    if (et.isBuffer(i)) return i.length;
    if (ArrayBuffer.isView(i) || W4(i, ArrayBuffer)) return i.byteLength;
    if (typeof i != "string")
      throw new TypeError(
        'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof i,
      );
    let length = i.length;
    let r = arguments.length > 2 && arguments[2] === true;
    if (!r && length === 0) return 0;
    let a = false;
    for (;;)
      switch (e) {
        case "ascii":
        case "latin1":
        case "binary":
          return length;
        case "utf8":
        case "utf-8":
          return ZYe(i).length;
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
          return length * 2;
        case "hex":
          return length >>> 1;
        case "base64":
          return Clt(i).length;
        default:
          if (a) return r ? -1 : ZYe(i).length;
          e = ("" + e).toLowerCase();
          a = true;
      }
  }
  __name(hlt, "byteLength");
  et.byteLength = hlt;
  function nwt(i, e, t) {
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
          return hwt(this, e, t);
        case "utf8":
        case "utf-8":
          return mlt(this, e, t);
        case "ascii":
          return _wt(this, e, t);
        case "latin1":
        case "binary":
          return uwt(this, e, t);
        case "base64":
          return lwt(this, e, t);
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
          return pwt(this, e, t);
        default:
          if (r) throw new TypeError("Unknown encoding: " + i);
          i = (i + "").toLowerCase();
          r = true;
      }
  }
  __name(nwt, "slowToString");
  et.prototype._isBuffer = true;
  function yI(i, e, t) {
    let r = i[e];
    i[e] = i[t];
    i[t] = r;
  }
  __name(yI, "swap");
  et.prototype.swap16 = __name(function () {
    let length = this.length;
    if (length % 2 !== 0) throw new RangeError("Buffer size must be a multiple of 16-bits");
    for (let i = 0; i < length; i += 2) yI(this, i, i + 1);
    return this;
  }, "swap16");
  et.prototype.swap32 = __name(function () {
    let length = this.length;
    if (length % 4 !== 0) throw new RangeError("Buffer size must be a multiple of 32-bits");
    for (let i = 0; i < length; i += 4) {
      yI(this, i, i + 3);
      yI(this, i + 1, i + 2);
    }
    return this;
  }, "swap32");
  et.prototype.swap64 = __name(function () {
    let length = this.length;
    if (length % 8 !== 0) throw new RangeError("Buffer size must be a multiple of 64-bits");
    for (let i = 0; i < length; i += 8) {
      yI(this, i, i + 7);
      yI(this, i + 1, i + 6);
      yI(this, i + 2, i + 5);
      yI(this, i + 3, i + 4);
    }
    return this;
  }, "swap64");
  et.prototype.toString = __name(function () {
    let length = this.length;
    return length === 0 ? "" : arguments.length === 0 ? mlt(this, 0, length) : nwt.apply(this, arguments);
  }, "toString");
  et.prototype.toLocaleString = et.prototype.toString;
  et.prototype.equals = __name(function (e) {
    if (!et.isBuffer(e)) throw new TypeError("Argument must be a Buffer");
    return this === e ? true : et.compare(this, e) === 0;
  }, "equals");
  et.prototype.inspect = __name(function () {
    let e = "";
    let INSPECT_MAX_BYTES = aB.INSPECT_MAX_BYTES;
    e = this.toString("hex", 0, INSPECT_MAX_BYTES)
      .replace(/(.{2})/g, "$1 ")
      .trim();
    if (this.length > INSPECT_MAX_BYTES) {
      e += " ... ";
    }
    return "<Buffer " + e + ">";
  }, "inspect");
  if (clt) {
    et.prototype[clt] = et.prototype.inspect;
  }
  et.prototype.compare = __name(function (e, t, r, a, s) {
    if (W4(e, Uint8Array)) {
      e = et.from(e, e.offset, e.byteLength);
    }
    if (!et.isBuffer(e))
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
    for (let i = 0; i < c; ++i)
      if (f[i] !== l[i]) {
        o = f[i];
        d = l[i];
        break;
      }
    return o < d ? -1 : d < o ? 1 : 0;
  }, "compare");
  function plt(i, e, t, r, a) {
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
    if (tXe(t)) {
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
      e = et.from(e, r);
    }
    if (et.isBuffer(e)) return e.length === 0 ? -1 : flt(i, e, t, r, a);
    if (typeof e == "number") {
      e = e & 255;
      return typeof Uint8Array.prototype.indexOf == "function"
        ? a
          ? Uint8Array.prototype.indexOf.call(i, e, t)
          : Uint8Array.prototype.lastIndexOf.call(i, e, t)
        : flt(i, [e], t, r, a);
    }
    throw new TypeError("val must be string, number or Buffer");
  }
  __name(plt, "bidirectionalIndexOf");
  function flt(i, e, t, r, a) {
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
        for (let j = 0; j < d; j++)
          if (c(i, f + j) !== c(e, j)) {
            l = false;
            break;
          }
        if (l) return f;
      }
    return -1;
  }
  __name(flt, "arrayIndexOf");
  et.prototype.includes = __name(function (e, t, r) {
    return this.indexOf(e, t, r) !== -1;
  }, "includes");
  et.prototype.indexOf = __name(function (e, t, r) {
    return plt(this, e, t, r, true);
  }, "indexOf");
  et.prototype.lastIndexOf = __name(function (e, t, r) {
    return plt(this, e, t, r, false);
  }, "lastIndexOf");
  function swt(i, e, t, r) {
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
    let length = e.length;
    if (r > length / 2) {
      r = length / 2;
    }
    let o;
    for (o = 0; o < r; ++o) {
      let d = parseInt(e.substr(o * 2, 2), 16);
      if (tXe(d)) return o;
      i[t + o] = d;
    }
    return o;
  }
  __name(swt, "hexWrite");
  function owt(i, e, t, r) {
    return _fe(ZYe(e, i.length - t), i, t, r);
  }
  __name(owt, "utf8Write");
  function dwt(i, e, t, r) {
    return _fe(wwt(e), i, t, r);
  }
  __name(dwt, "asciiWrite");
  function cwt(i, e, t, r) {
    return _fe(Clt(e), i, t, r);
  }
  __name(cwt, "base64Write");
  function fwt(i, e, t, r) {
    return _fe(ywt(e, i.length - t), i, t, r);
  }
  __name(fwt, "ucs2Write");
  et.prototype.write = __name(function (e, t, r, a) {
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
          return swt(this, e, t, r);
        case "utf8":
        case "utf-8":
          return owt(this, e, t, r);
        case "ascii":
        case "latin1":
        case "binary":
          return dwt(this, e, t, r);
        case "base64":
          return cwt(this, e, t, r);
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
          return fwt(this, e, t, r);
        default:
          if (o) throw new TypeError("Unknown encoding: " + a);
          a = ("" + a).toLowerCase();
          o = true;
      }
  }, "write");
  et.prototype.toJSON = __name(function () {
    return { type: "Buffer", data: Array.prototype.slice.call(this._arr || this, 0) };
  }, "toJSON");
  function lwt(i, e, t) {
    return e === 0 && t === i.length ? XYe.fromByteArray(i) : XYe.fromByteArray(i.slice(e, t));
  }
  __name(lwt, "base64Slice");
  function mlt(i, e, t) {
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
    return bwt(r);
  }
  __name(mlt, "utf8Slice");
  var llt = 4096;
  function bwt(i) {
    let length = i.length;
    if (length <= llt) return String.fromCharCode.apply(String, i);
    let t = "";
    let r = 0;
    for (; r < length;) t += String.fromCharCode.apply(String, i.slice(r, (r += llt)));
    return t;
  }
  __name(bwt, "decodeCodePointsArray");
  function _wt(i, e, t) {
    let r = "";
    t = Math.min(i.length, t);
    for (let a = e; a < t; ++a) r += String.fromCharCode(i[a] & 127);
    return r;
  }
  __name(_wt, "asciiSlice");
  function uwt(i, e, t) {
    let r = "";
    t = Math.min(i.length, t);
    for (let a = e; a < t; ++a) r += String.fromCharCode(i[a]);
    return r;
  }
  __name(uwt, "latin1Slice");
  function hwt(i, e, t) {
    let length = i.length;
    if (!e || e < 0) {
      e = 0;
    }
    if (!t || t < 0 || t > length) {
      t = length;
    }
    let a = "";
    for (let s = e; s < t; ++s) a += Iwt[i[s]];
    return a;
  }
  __name(hwt, "hexSlice");
  function pwt(i, e, t) {
    let r = i.slice(e, t);
    let a = "";
    for (let i = 0; i < r.length - 1; i += 2) a += String.fromCharCode(r[i] + r[i + 1] * 256);
    return a;
  }
  __name(pwt, "utf16leSlice");
  et.prototype.slice = __name(function (e, t) {
    let length = this.length;
    e = ~~e;
    t = t === void 0 ? length : ~~t;
    if (e < 0) {
      e += length;
      if (e < 0) {
        e = 0;
      }
    } else {
      if (e > length) {
        e = length;
      }
    }
    if (t < 0) {
      t += length;
      if (t < 0) {
        t = 0;
      }
    } else {
      if (t > length) {
        t = length;
      }
    }
    if (t < e) {
      t = e;
    }
    let a = this.subarray(e, t);
    Object.setPrototypeOf(a, et.prototype);
    return a;
  }, "slice");
  function Fc(i, e, t) {
    if (i % 1 !== 0 || i < 0) throw new RangeError("offset is not uint");
    if (i + e > t) throw new RangeError("Trying to access beyond buffer length");
  }
  __name(Fc, "checkOffset");
  et.prototype.readUintLE = et.prototype.readUIntLE = __name(function (e, t, r) {
    e = e >>> 0;
    t = t >>> 0;
    if (!r) {
      Fc(e, t, this.length);
    }
    let a = this[e];
    let s = 1;
    let o = 0;
    for (; ++o < t && (s *= 256);) a += this[e + o] * s;
    return a;
  }, "readUIntLE");
  et.prototype.readUintBE = et.prototype.readUIntBE = __name(function (e, t, r) {
    e = e >>> 0;
    t = t >>> 0;
    if (!r) {
      Fc(e, t, this.length);
    }
    let a = this[e + --t];
    let s = 1;
    for (; t > 0 && (s *= 256);) a += this[e + --t] * s;
    return a;
  }, "readUIntBE");
  et.prototype.readUint8 = et.prototype.readUInt8 = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 1, this.length);
    }
    return this[e];
  }, "readUInt8");
  et.prototype.readUint16LE = et.prototype.readUInt16LE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 2, this.length);
    }
    return this[e] | (this[e + 1] << 8);
  }, "readUInt16LE");
  et.prototype.readUint16BE = et.prototype.readUInt16BE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 2, this.length);
    }
    return (this[e] << 8) | this[e + 1];
  }, "readUInt16BE");
  et.prototype.readUint32LE = et.prototype.readUInt32LE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 4, this.length);
    }
    return (this[e] | (this[e + 1] << 8) | (this[e + 2] << 16)) + this[e + 3] * 16777216;
  }, "readUInt32LE");
  et.prototype.readUint32BE = et.prototype.readUInt32BE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 4, this.length);
    }
    return this[e] * 16777216 + ((this[e + 1] << 16) | (this[e + 2] << 8) | this[e + 3]);
  }, "readUInt32BE");
  et.prototype.readBigUInt64LE = y7(
    __name(function (e) {
      e = e >>> 0;
      iB(e, "offset");
      let t = this[e];
      let r = this[e + 7];
      if (t === void 0 || r === void 0) {
        Are(e, this.length - 8);
      }
      let a = t + this[++e] * 2 ** 8 + this[++e] * 2 ** 16 + this[++e] * 2 ** 24;
      let s = this[++e] + this[++e] * 2 ** 8 + this[++e] * 2 ** 16 + r * 2 ** 24;
      return BigInt(a) + (BigInt(s) << BigInt(32));
    }, "readBigUInt64LE"),
  );
  et.prototype.readBigUInt64BE = y7(
    __name(function (e) {
      e = e >>> 0;
      iB(e, "offset");
      let t = this[e];
      let r = this[e + 7];
      if (t === void 0 || r === void 0) {
        Are(e, this.length - 8);
      }
      let a = t * 2 ** 24 + this[++e] * 2 ** 16 + this[++e] * 2 ** 8 + this[++e];
      let s = this[++e] * 2 ** 24 + this[++e] * 2 ** 16 + this[++e] * 2 ** 8 + r;
      return (BigInt(a) << BigInt(32)) + BigInt(s);
    }, "readBigUInt64BE"),
  );
  et.prototype.readIntLE = __name(function (e, t, r) {
    e = e >>> 0;
    t = t >>> 0;
    if (!r) {
      Fc(e, t, this.length);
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
  et.prototype.readIntBE = __name(function (e, t, r) {
    e = e >>> 0;
    t = t >>> 0;
    if (!r) {
      Fc(e, t, this.length);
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
  et.prototype.readInt8 = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 1, this.length);
    }
    return this[e] & 128 ? (255 - this[e] + 1) * -1 : this[e];
  }, "readInt8");
  et.prototype.readInt16LE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 2, this.length);
    }
    let r = this[e] | (this[e + 1] << 8);
    return r & 32768 ? r | 4294901760 : r;
  }, "readInt16LE");
  et.prototype.readInt16BE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 2, this.length);
    }
    let r = this[e + 1] | (this[e] << 8);
    return r & 32768 ? r | 4294901760 : r;
  }, "readInt16BE");
  et.prototype.readInt32LE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 4, this.length);
    }
    return this[e] | (this[e + 1] << 8) | (this[e + 2] << 16) | (this[e + 3] << 24);
  }, "readInt32LE");
  et.prototype.readInt32BE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 4, this.length);
    }
    return (this[e] << 24) | (this[e + 1] << 16) | (this[e + 2] << 8) | this[e + 3];
  }, "readInt32BE");
  et.prototype.readBigInt64LE = y7(
    __name(function (e) {
      e = e >>> 0;
      iB(e, "offset");
      let t = this[e];
      let r = this[e + 7];
      if (t === void 0 || r === void 0) {
        Are(e, this.length - 8);
      }
      let a = this[e + 4] + this[e + 5] * 2 ** 8 + this[e + 6] * 2 ** 16 + (r << 24);
      return (BigInt(a) << BigInt(32)) + BigInt(t + this[++e] * 2 ** 8 + this[++e] * 2 ** 16 + this[++e] * 2 ** 24);
    }, "readBigInt64LE"),
  );
  et.prototype.readBigInt64BE = y7(
    __name(function (e) {
      e = e >>> 0;
      iB(e, "offset");
      let t = this[e];
      let r = this[e + 7];
      if (t === void 0 || r === void 0) {
        Are(e, this.length - 8);
      }
      let a = (t << 24) + this[++e] * 2 ** 16 + this[++e] * 2 ** 8 + this[++e];
      return (BigInt(a) << BigInt(32)) + BigInt(this[++e] * 2 ** 24 + this[++e] * 2 ** 16 + this[++e] * 2 ** 8 + r);
    }, "readBigInt64BE"),
  );
  et.prototype.readFloatLE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 4, this.length);
    }
    return rB.read(this, e, true, 23, 4);
  }, "readFloatLE");
  et.prototype.readFloatBE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 4, this.length);
    }
    return rB.read(this, e, false, 23, 4);
  }, "readFloatBE");
  et.prototype.readDoubleLE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 8, this.length);
    }
    return rB.read(this, e, true, 52, 8);
  }, "readDoubleLE");
  et.prototype.readDoubleBE = __name(function (e, t) {
    e = e >>> 0;
    if (!t) {
      Fc(e, 8, this.length);
    }
    return rB.read(this, e, false, 52, 8);
  }, "readDoubleBE");
  function gb(i, e, t, r, a, s) {
    if (!et.isBuffer(i)) throw new TypeError('"buffer" argument must be a Buffer instance');
    if (e > a || e < s) throw new RangeError('"value" argument is out of bounds');
    if (t + r > i.length) throw new RangeError("Index out of range");
  }
  __name(gb, "checkInt");
  et.prototype.writeUintLE = et.prototype.writeUIntLE = __name(function (e, t, r, a) {
    e = +e;
    t = t >>> 0;
    r = r >>> 0;
    if (!a) {
      let d = Math.pow(2, 8 * r) - 1;
      gb(this, e, t, r, d, 0);
    }
    let s = 1;
    let o = 0;
    for (this[t] = e & 255; ++o < r && (s *= 256);) this[t + o] = (e / s) & 255;
    return t + r;
  }, "writeUIntLE");
  et.prototype.writeUintBE = et.prototype.writeUIntBE = __name(function (e, t, r, a) {
    e = +e;
    t = t >>> 0;
    r = r >>> 0;
    if (!a) {
      let d = Math.pow(2, 8 * r) - 1;
      gb(this, e, t, r, d, 0);
    }
    let s = r - 1;
    let o = 1;
    for (this[t + s] = e & 255; --s >= 0 && (o *= 256);) this[t + s] = (e / o) & 255;
    return t + r;
  }, "writeUIntBE");
  et.prototype.writeUint8 = et.prototype.writeUInt8 = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      gb(this, e, t, 1, 255, 0);
    }
    this[t] = e & 255;
    return t + 1;
  }, "writeUInt8");
  et.prototype.writeUint16LE = et.prototype.writeUInt16LE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      gb(this, e, t, 2, 65535, 0);
    }
    this[t] = e & 255;
    this[t + 1] = e >>> 8;
    return t + 2;
  }, "writeUInt16LE");
  et.prototype.writeUint16BE = et.prototype.writeUInt16BE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      gb(this, e, t, 2, 65535, 0);
    }
    this[t] = e >>> 8;
    this[t + 1] = e & 255;
    return t + 2;
  }, "writeUInt16BE");
  et.prototype.writeUint32LE = et.prototype.writeUInt32LE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      gb(this, e, t, 4, 4294967295, 0);
    }
    this[t + 3] = e >>> 24;
    this[t + 2] = e >>> 16;
    this[t + 1] = e >>> 8;
    this[t] = e & 255;
    return t + 4;
  }, "writeUInt32LE");
  et.prototype.writeUint32BE = et.prototype.writeUInt32BE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      gb(this, e, t, 4, 4294967295, 0);
    }
    this[t] = e >>> 24;
    this[t + 1] = e >>> 16;
    this[t + 2] = e >>> 8;
    this[t + 3] = e & 255;
    return t + 4;
  }, "writeUInt32BE");
  function glt(i, e, t, r, a) {
    xlt(e, r, a, i, t, 7);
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
  __name(glt, "wrtBigUInt64LE");
  function vlt(i, e, t, r, a) {
    xlt(e, r, a, i, t, 7);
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
  __name(vlt, "wrtBigUInt64BE");
  et.prototype.writeBigUInt64LE = y7(
    __name(function (e, t = 0) {
      return glt(this, e, t, BigInt(0), BigInt("0xffffffffffffffff"));
    }, "writeBigUInt64LE"),
  );
  et.prototype.writeBigUInt64BE = y7(
    __name(function (e, t = 0) {
      return vlt(this, e, t, BigInt(0), BigInt("0xffffffffffffffff"));
    }, "writeBigUInt64BE"),
  );
  et.prototype.writeIntLE = __name(function (e, t, r, a) {
    e = +e;
    t = t >>> 0;
    if (!a) {
      let c = Math.pow(2, 8 * r - 1);
      gb(this, e, t, r, c - 1, -c);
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
  et.prototype.writeIntBE = __name(function (e, t, r, a) {
    e = +e;
    t = t >>> 0;
    if (!a) {
      let c = Math.pow(2, 8 * r - 1);
      gb(this, e, t, r, c - 1, -c);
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
  et.prototype.writeInt8 = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      gb(this, e, t, 1, 127, -128);
    }
    if (e < 0) {
      e = 255 + e + 1;
    }
    this[t] = e & 255;
    return t + 1;
  }, "writeInt8");
  et.prototype.writeInt16LE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      gb(this, e, t, 2, 32767, -32768);
    }
    this[t] = e & 255;
    this[t + 1] = e >>> 8;
    return t + 2;
  }, "writeInt16LE");
  et.prototype.writeInt16BE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      gb(this, e, t, 2, 32767, -32768);
    }
    this[t] = e >>> 8;
    this[t + 1] = e & 255;
    return t + 2;
  }, "writeInt16BE");
  et.prototype.writeInt32LE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      gb(this, e, t, 4, 2147483647, -2147483648);
    }
    this[t] = e & 255;
    this[t + 1] = e >>> 8;
    this[t + 2] = e >>> 16;
    this[t + 3] = e >>> 24;
    return t + 4;
  }, "writeInt32LE");
  et.prototype.writeInt32BE = __name(function (e, t, r) {
    e = +e;
    t = t >>> 0;
    if (!r) {
      gb(this, e, t, 4, 2147483647, -2147483648);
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
  et.prototype.writeBigInt64LE = y7(
    __name(function (e, t = 0) {
      return glt(this, e, t, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
    }, "writeBigInt64LE"),
  );
  et.prototype.writeBigInt64BE = y7(
    __name(function (e, t = 0) {
      return vlt(this, e, t, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
    }, "writeBigInt64BE"),
  );
  function wlt(i, e, t, r, a, s) {
    if (t + r > i.length) throw new RangeError("Index out of range");
    if (t < 0) throw new RangeError("Index out of range");
  }
  __name(wlt, "checkIEEE754");
  function ylt(i, e, t, r, a) {
    e = +e;
    t = t >>> 0;
    if (!a) {
      wlt(i, e, t, 4, 34028234663852886e22, -34028234663852886e22);
    }
    rB.write(i, e, t, r, 23, 4);
    return t + 4;
  }
  __name(ylt, "writeFloat");
  et.prototype.writeFloatLE = __name(function (e, t, r) {
    return ylt(this, e, t, true, r);
  }, "writeFloatLE");
  et.prototype.writeFloatBE = __name(function (e, t, r) {
    return ylt(this, e, t, false, r);
  }, "writeFloatBE");
  function Ilt(i, e, t, r, a) {
    e = +e;
    t = t >>> 0;
    if (!a) {
      wlt(i, e, t, 8, 17976931348623157e292, -17976931348623157e292);
    }
    rB.write(i, e, t, r, 52, 8);
    return t + 8;
  }
  __name(Ilt, "writeDouble");
  et.prototype.writeDoubleLE = __name(function (e, t, r) {
    return Ilt(this, e, t, true, r);
  }, "writeDoubleLE");
  et.prototype.writeDoubleBE = __name(function (e, t, r) {
    return Ilt(this, e, t, false, r);
  }, "writeDoubleBE");
  et.prototype.copy = __name(function (e, t, r, a) {
    if (!et.isBuffer(e)) throw new TypeError("argument should be a Buffer");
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
  et.prototype.fill = __name(function (e, t, r, a) {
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
      if (typeof a == "string" && !et.isEncoding(a)) throw new TypeError("Unknown encoding: " + a);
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
      let o = et.isBuffer(e) ? e : et.from(e, a);
      let length = o.length;
      if (length === 0) throw new TypeError('The value "' + e + '" is invalid for argument "value"');
      for (s = 0; s < r - t; ++s) this[s + t] = o[s % length];
    }
    return this;
  }, "fill");
  var tB = {};
  function eXe(i, e, t) {
    tB[i] = class extends t {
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
      set code(value) {
        Object.defineProperty(this, "code", { configurable: true, enumerable: true, value, writable: true });
      }
      toString() {
        return `${this.name} [${i}]: ${this.message}`;
      }
    };
  }
  __name(eXe, "E");
  eXe(
    "ERR_BUFFER_OUT_OF_BOUNDS",
    function (i) {
      return i ? `${i} is outside of buffer bounds` : "Attempt to access memory outside buffer bounds";
    },
    RangeError,
  );
  eXe(
    "ERR_INVALID_ARG_TYPE",
    function (i, e) {
      return `The "${i}" argument must be of type number. Received type ${typeof e}`;
    },
    TypeError,
  );
  eXe(
    "ERR_OUT_OF_RANGE",
    function (i, e, t) {
      let r = `The value of "${i}" is out of range.`;
      let a = t;
      if (Number.isInteger(t) && Math.abs(t) > 2 ** 32) {
        a = blt(String(t));
      } else {
        if (typeof t == "bigint") {
          a = String(t);
          if (t > BigInt(2) ** BigInt(32) || t < -(BigInt(2) ** BigInt(32))) {
            a = blt(a);
          }
          a += "n";
        }
      }
      r += ` It must be ${e}. Received ${a}`;
      return r;
    },
    RangeError,
  );
  function blt(i) {
    let e = "";
    let t = i.length;
    let r = i[0] === "-" ? 1 : 0;
    for (; t >= r + 4; t -= 3) e = `_${i.slice(t - 3, t)}${e}`;
    return `${i.slice(0, t)}${e}`;
  }
  __name(blt, "addNumericalSeparator");
  function mwt(i, e, t) {
    iB(e, "offset");
    if (i[e] === void 0 || i[e + t] === void 0) {
      Are(e, i.length - (t + 1));
    }
  }
  __name(mwt, "checkBounds");
  function xlt(i, e, t, r, a, s) {
    if (i > t || i < e) {
      let o = typeof e == "bigint" ? "n" : "";
      let d;
      throw (
        s > 3
          ? e === 0 || e === BigInt(0)
            ? (d = `>= 0${o} and < 2${o} ** ${(s + 1) * 8}${o}`)
            : (d = `>= -(2${o} ** ${(s + 1) * 8 - 1}${o}) and < 2 ** ${(s + 1) * 8 - 1}${o}`)
          : (d = `>= ${e}${o} and <= ${t}${o}`),
        new tB.ERR_OUT_OF_RANGE("value", d, i)
      );
    }
    mwt(r, a, s);
  }
  __name(xlt, "checkIntBI");
  function iB(i, e) {
    if (typeof i != "number") throw new tB.ERR_INVALID_ARG_TYPE(e, "number", i);
  }
  __name(iB, "validateNumber");
  function Are(i, e, t) {
    throw Math.floor(i) !== i
      ? (iB(i, t), new tB.ERR_OUT_OF_RANGE(t || "offset", "an integer", i))
      : e < 0
        ? new tB.ERR_BUFFER_OUT_OF_BOUNDS()
        : new tB.ERR_OUT_OF_RANGE(t || "offset", `>= ${t ? 1 : 0} and <= ${e}`, i);
  }
  __name(Are, "boundsError");
  var gwt = /[^+/0-9A-Za-z-_]/g;
  function vwt(i) {
    i = i.split("=")[0];
    i = i.trim().replace(gwt, "");
    if (i.length < 2) return "";
    for (; i.length % 4 !== 0;) i = i + "=";
    return i;
  }
  __name(vwt, "base64clean");
  function ZYe(i, e) {
    e = e || 1 / 0;
    let t;
    let length = i.length;
    let a = null;
    let s = [];
    for (let o = 0; o < length; ++o) {
      t = i.charCodeAt(o);
      if (t > 55295 && t < 57344) {
        if (!a) {
          if (t > 56319) {
            if ((e -= 3) > -1) {
              s.push(239, 191, 189);
            }
            continue;
          } else if (o + 1 === length) {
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
  __name(ZYe, "utf8ToBytes");
  function wwt(i) {
    let e = [];
    for (let t = 0; t < i.length; ++t) e.push(i.charCodeAt(t) & 255);
    return e;
  }
  __name(wwt, "asciiToBytes");
  function ywt(i, e) {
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
  __name(ywt, "utf16leToBytes");
  function Clt(i) {
    return XYe.toByteArray(vwt(i));
  }
  __name(Clt, "base64ToBytes");
  function _fe(i, e, t, r) {
    let a;
    for (a = 0; a < r && !(a + t >= e.length || a >= i.length); ++a) e[a + t] = i[a];
    return a;
  }
  __name(_fe, "blitBuffer");
  function W4(i, e) {
    return (
      i instanceof e ||
      (i != null && i.constructor != null && i.constructor.name != null && i.constructor.name === e.name)
    );
  }
  __name(W4, "isInstance");
  function tXe(i) {
    return i !== i;
  }
  __name(tXe, "numberIsNaN");
  var Iwt = (function () {
    let i = "0123456789abcdef";
    let e = new Array(256);
    for (let t = 0; t < 16; ++t) {
      let r = t * 16;
      for (let j = 0; j < 16; ++j) e[r + j] = i[t] + i[j];
    }
    return e;
  })();
  function y7(i) {
    return typeof BigInt > "u" ? xwt : i;
  }
  __name(y7, "defineBigIntMethod");
  function xwt() {
    throw new Error("BigInt not supported");
  }
  __name(xwt, "BufferBigIntNotDefined");
});
