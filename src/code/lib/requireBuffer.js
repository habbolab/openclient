var requireBuffer = __commonJS((bufferExports) => {
  "use strict";

  var XYe = requireBase64Js();
  var ieee754 = requireIeee754();
  var clt =
    typeof Symbol == "function" && typeof Symbol.for == "function" ? Symbol.for("nodejs.util.inspect.custom") : null;
  bufferExports.Buffer = Buffer;
  bufferExports.SlowBuffer = SlowBuffer;
  bufferExports.INSPECT_MAX_BYTES = 50;
  var _fe = 2147483647;
  bufferExports.kMaxLength = _fe;
  Buffer.TYPED_ARRAY_SUPPORT = typedArraySupport();
  if (!Buffer.TYPED_ARRAY_SUPPORT && typeof console < "u" && typeof console.error == "function") {
    console.error(
      "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support.",
    );
  }
  function typedArraySupport() {
    try {
      let uint8Array = new Uint8Array(1);
      let fooPrototype = {
        foo: __name(function () {
          return 42;
        }, "foo"),
      };
      Object.setPrototypeOf(fooPrototype, Uint8Array.prototype);
      Object.setPrototypeOf(uint8Array, fooPrototype);
      return uint8Array.foo() === 42;
    } catch {
      return false;
    }
  }
  __name(typedArraySupport, "typedArraySupport");
  Object.defineProperty(Buffer.prototype, "parent", {
    enumerable: true,
    get: __name(function () {
      if (Buffer.isBuffer(this)) return this.buffer;
    }, "get"),
  });
  Object.defineProperty(Buffer.prototype, "offset", {
    enumerable: true,
    get: __name(function () {
      if (Buffer.isBuffer(this)) return this.byteOffset;
    }, "get"),
  });
  function createBuffer(length) {
    if (length > _fe) throw new RangeError('The value "' + length + '" is invalid for option "size"');
    let uint8Array = new Uint8Array(length);
    Object.setPrototypeOf(uint8Array, Buffer.prototype);
    return uint8Array;
  }
  __name(createBuffer, "createBuffer");
  function Buffer(arg, encodingOrOffset, length) {
    if (typeof arg == "number") {
      if (typeof encodingOrOffset == "string")
        throw new TypeError('The "string" argument must be of type string. Received type number');
      return allocUnsafe(arg);
    }
    return from(arg, encodingOrOffset, length);
  }
  __name(Buffer, "Buffer");
  Buffer.poolSize = 8192;
  function from(value, encodingOrOffset, length) {
    if (typeof value == "string") return fromString(value, encodingOrOffset);
    if (ArrayBuffer.isView(value)) return fromArrayView(value);
    if (value == null)
      throw new TypeError(
        "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " +
          typeof value,
      );
    if (
      isInstance(value, ArrayBuffer) ||
      (value && isInstance(value.buffer, ArrayBuffer)) ||
      (typeof SharedArrayBuffer < "u" &&
        (isInstance(value, SharedArrayBuffer) || (value && isInstance(value.buffer, SharedArrayBuffer))))
    )
      return fromArrayBuffer(value, encodingOrOffset, length);
    if (typeof value == "number")
      throw new TypeError('The "value" argument must not be of type number. Received type number');
    let primitive = value.valueOf && value.valueOf();
    if (primitive != null && primitive !== value) return Buffer.from(primitive, encodingOrOffset, length);
    let fromObject = fromObject2(value);
    if (fromObject) return fromObject;
    if (typeof Symbol < "u" && Symbol.toPrimitive != null && typeof value[Symbol.toPrimitive] == "function")
      return Buffer.from(value[Symbol.toPrimitive]("string"), encodingOrOffset, length);
    throw new TypeError(
      "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " +
        typeof value,
    );
  }
  __name(from, "from");
  Buffer.from = function (value, encodingOrOffset, length) {
    return from(value, encodingOrOffset, length);
  };
  Object.setPrototypeOf(Buffer.prototype, Uint8Array.prototype);
  Object.setPrototypeOf(Buffer, Uint8Array);
  function assertSize(size) {
    if (typeof size != "number") throw new TypeError('"size" argument must be of type number');
    if (size < 0) throw new RangeError('The value "' + size + '" is invalid for option "size"');
  }
  __name(assertSize, "assertSize");
  function alloc(size, fill, encoding) {
    assertSize(size);
    return size <= 0
      ? createBuffer(size)
      : fill !== void 0
        ? typeof encoding == "string"
          ? createBuffer(size).fill(fill, encoding)
          : createBuffer(size).fill(fill)
        : createBuffer(size);
  }
  __name(alloc, "alloc");
  Buffer.alloc = function (size, fill, encoding) {
    return alloc(size, fill, encoding);
  };
  function allocUnsafe(size) {
    assertSize(size);
    return createBuffer(size < 0 ? 0 : checked(size) | 0);
  }
  __name(allocUnsafe, "allocUnsafe");
  Buffer.allocUnsafe = function (size) {
    return allocUnsafe(size);
  };
  Buffer.allocUnsafeSlow = function (size) {
    return allocUnsafe(size);
  };
  function fromString(string, encoding) {
    if (typeof encoding != "string" || encoding === "") {
      encoding = "utf8";
    }
    if (!Buffer.isEncoding(encoding)) throw new TypeError("Unknown encoding: " + encoding);
    let length = byteLength(string, encoding) | 0;
    let buf = createBuffer(length);
    let actual = buf.write(string, encoding);
    if (actual !== length) {
      buf = buf.slice(0, actual);
    }
    return buf;
  }
  __name(fromString, "fromString");
  function fromArrayLike(array) {
    let length = array.length < 0 ? 0 : checked(array.length) | 0;
    let buf = createBuffer(length);
    for (let index = 0; index < length; index += 1) buf[index] = array[index] & 255;
    return buf;
  }
  __name(fromArrayLike, "fromArrayLike");
  function fromArrayView(arrayView) {
    if (isInstance(arrayView, Uint8Array)) {
      let uint8Array = new Uint8Array(arrayView);
      return fromArrayBuffer(uint8Array.buffer, uint8Array.byteOffset, uint8Array.byteLength);
    }
    return fromArrayLike(arrayView);
  }
  __name(fromArrayView, "fromArrayView");
  function fromArrayBuffer(array, byteOffset, length) {
    if (byteOffset < 0 || array.byteLength < byteOffset) throw new RangeError('"offset" is outside of buffer bounds');
    if (array.byteLength < byteOffset + (length || 0)) throw new RangeError('"length" is outside of buffer bounds');
    let buf;
    if (byteOffset === void 0 && length === void 0) {
      buf = new Uint8Array(array);
    } else {
      if (length === void 0) {
        buf = new Uint8Array(array, byteOffset);
      } else {
        buf = new Uint8Array(array, byteOffset, length);
      }
    }
    Object.setPrototypeOf(buf, Buffer.prototype);
    return buf;
  }
  __name(fromArrayBuffer, "fromArrayBuffer");
  function fromObject2(obj) {
    if (Buffer.isBuffer(obj)) {
      let length = checked(obj.length) | 0;
      let buf = createBuffer(length);
      buf.length === 0 || obj.copy(buf, 0, 0, length);
      return buf;
    }
    if (obj.length !== void 0)
      return typeof obj.length != "number" || numberIsNaN(obj.length) ? createBuffer(0) : fromArrayLike(obj);
    if (obj.type === "Buffer" && Array.isArray(obj.data)) return fromArrayLike(obj.data);
  }
  __name(fromObject2, "fromObject");
  function checked(length) {
    if (length >= _fe)
      throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + _fe.toString(16) + " bytes");
    return length | 0;
  }
  __name(checked, "checked");
  function SlowBuffer(length) {
    if (+length != length) {
      length = 0;
    }
    return Buffer.alloc(+length);
  }
  __name(SlowBuffer, "SlowBuffer");
  Buffer.isBuffer = __name(function (obj) {
    return obj != null && obj._isBuffer === true && obj !== Buffer.prototype;
  }, "isBuffer");
  Buffer.compare = __name(function (buf1, buf2) {
    if (isInstance(buf1, Uint8Array)) {
      buf1 = Buffer.from(buf1, buf1.offset, buf1.byteLength);
    }
    if (isInstance(buf2, Uint8Array)) {
      buf2 = Buffer.from(buf2, buf2.offset, buf2.byteLength);
    }
    if (!Buffer.isBuffer(buf1) || !Buffer.isBuffer(buf2))
      throw new TypeError('The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array');
    if (buf1 === buf2) return 0;
    let firstLength = buf1.length;
    let secondLength = buf2.length;
    for (let i = 0, end = Math.min(firstLength, secondLength); i < end; ++i)
      if (buf1[i] !== buf2[i]) {
        firstLength = buf1[i];
        secondLength = buf2[i];
        break;
      }
    return firstLength < secondLength ? -1 : secondLength < firstLength ? 1 : 0;
  }, "compare");
  Buffer.isEncoding = __name(function (encoding) {
    switch (String(encoding).toLowerCase()) {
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
  Buffer.concat = __name(function (list, length) {
    if (!Array.isArray(list)) throw new TypeError('"list" argument must be an Array of Buffers');
    if (list.length === 0) return Buffer.alloc(0);
    let index;
    if (length === void 0) for (length = 0, index = 0; index < list.length; ++index) length += list[index].length;
    let buffer = Buffer.allocUnsafe(length);
    let position = 0;
    for (index = 0; index < list.length; ++index) {
      let buf = list[index];
      if (isInstance(buf, Uint8Array)) {
        if (position + buf.length > buffer.length) {
          if (!Buffer.isBuffer(buf)) {
            buf = Buffer.from(buf);
          }
          buf.copy(buffer, position);
        } else {
          Uint8Array.prototype.set.call(buffer, buf, position);
        }
      } else if (Buffer.isBuffer(buf)) buf.copy(buffer, position);
      else throw new TypeError('"list" argument must be an Array of Buffers');
      position += buf.length;
    }
    return buffer;
  }, "concat");
  function byteLength(string, encoding) {
    if (Buffer.isBuffer(string)) return string.length;
    if (ArrayBuffer.isView(string) || isInstance(string, ArrayBuffer)) return string.byteLength;
    if (typeof string != "string")
      throw new TypeError(
        'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof string,
      );
    let length = string.length;
    let mustMatch = arguments.length > 2 && arguments[2] === true;
    if (!mustMatch && length === 0) return 0;
    let loweredCase = false;
    for (;;)
      switch (encoding) {
        case "ascii":
        case "latin1":
        case "binary":
          return length;
        case "utf8":
        case "utf-8":
          return utf8ToBytes(string).length;
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
          return length * 2;
        case "hex":
          return length >>> 1;
        case "base64":
          return base64ToBytes(string).length;
        default:
          if (loweredCase) return mustMatch ? -1 : utf8ToBytes(string).length;
          encoding = ("" + encoding).toLowerCase();
          loweredCase = true;
      }
  }
  __name(byteLength, "byteLength");
  Buffer.byteLength = byteLength;
  function slowToString(encoding, start, end) {
    let loweredCase = false;
    if (start === void 0 || start < 0) {
      start = 0;
    }
    if (
      start > this.length ||
      ((end === void 0 || end > this.length) && (end = this.length), end <= 0) ||
      ((end >>>= 0), (start >>>= 0), end <= start)
    )
      return "";
    for (encoding || (encoding = "utf8"); ;)
      switch (encoding) {
        case "hex":
          return hexSlice(this, start, end);
        case "utf8":
        case "utf-8":
          return utf8Slice(this, start, end);
        case "ascii":
          return asciiSlice(this, start, end);
        case "latin1":
        case "binary":
          return latin1Slice(this, start, end);
        case "base64":
          return base64Slice(this, start, end);
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
          return utf16leSlice(this, start, end);
        default:
          if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
          encoding = (encoding + "").toLowerCase();
          loweredCase = true;
      }
  }
  __name(slowToString, "slowToString");
  Buffer.prototype._isBuffer = true;
  function swap(buf, first, second) {
    let tmp = buf[first];
    buf[first] = buf[second];
    buf[second] = tmp;
  }
  __name(swap, "swap");
  Buffer.prototype.swap16 = __name(function () {
    let length = this.length;
    if (length % 2 !== 0) throw new RangeError("Buffer size must be a multiple of 16-bits");
    for (let i = 0; i < length; i += 2) swap(this, i, i + 1);
    return this;
  }, "swap16");
  Buffer.prototype.swap32 = __name(function () {
    let length = this.length;
    if (length % 4 !== 0) throw new RangeError("Buffer size must be a multiple of 32-bits");
    for (let i = 0; i < length; i += 4) {
      swap(this, i, i + 3);
      swap(this, i + 1, i + 2);
    }
    return this;
  }, "swap32");
  Buffer.prototype.swap64 = __name(function () {
    let length = this.length;
    if (length % 8 !== 0) throw new RangeError("Buffer size must be a multiple of 64-bits");
    for (let i = 0; i < length; i += 8) {
      swap(this, i, i + 7);
      swap(this, i + 1, i + 6);
      swap(this, i + 2, i + 5);
      swap(this, i + 3, i + 4);
    }
    return this;
  }, "swap64");
  Buffer.prototype.toString = __name(function () {
    let length = this.length;
    return length === 0
      ? ""
      : arguments.length === 0
        ? utf8Slice(this, 0, length)
        : slowToString.apply(this, arguments);
  }, "toString");
  Buffer.prototype.toLocaleString = Buffer.prototype.toString;
  Buffer.prototype.equals = __name(function (other) {
    if (!Buffer.isBuffer(other)) throw new TypeError("Argument must be a Buffer");
    return this === other ? true : Buffer.compare(this, other) === 0;
  }, "equals");
  Buffer.prototype.inspect = __name(function () {
    let str = "";
    let INSPECT_MAX_BYTES = bufferExports.INSPECT_MAX_BYTES;
    str = this.toString("hex", 0, INSPECT_MAX_BYTES)
      .replace(/(.{2})/g, "$1 ")
      .trim();
    if (this.length > INSPECT_MAX_BYTES) {
      str += " ... ";
    }
    return "<Buffer " + str + ">";
  }, "inspect");
  if (clt) {
    Buffer.prototype[clt] = Buffer.prototype.inspect;
  }
  Buffer.prototype.compare = __name(function (target, start, end, thisStart, thisEnd) {
    if (isInstance(target, Uint8Array)) {
      target = Buffer.from(target, target.offset, target.byteLength);
    }
    if (!Buffer.isBuffer(target))
      throw new TypeError(
        'The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof target,
      );
    if (start === void 0) {
      start = 0;
    }
    if (end === void 0) {
      end = target ? target.length : 0;
    }
    if (thisStart === void 0) {
      thisStart = 0;
    }
    if (thisEnd === void 0) {
      thisEnd = this.length;
    }
    if (start < 0 || end > target.length || thisStart < 0 || thisEnd > this.length)
      throw new RangeError("out of range index");
    if (thisStart >= thisEnd && start >= end) return 0;
    if (thisStart >= thisEnd) return -1;
    if (start >= end) return 1;
    start >>>= 0;
    end >>>= 0;
    thisStart >>>= 0;
    thisEnd >>>= 0;
    if (this === target) return 0;
    let thisLength = thisEnd - thisStart;
    let targetLength = end - start;
    let compareLength = Math.min(thisLength, targetLength);
    let thisCopy = this.slice(thisStart, thisEnd);
    let targetCopy = target.slice(start, end);
    for (let i = 0; i < compareLength; ++i)
      if (thisCopy[i] !== targetCopy[i]) {
        thisLength = thisCopy[i];
        targetLength = targetCopy[i];
        break;
      }
    return thisLength < targetLength ? -1 : targetLength < thisLength ? 1 : 0;
  }, "compare");
  function bidirectionalIndexOf(buffer, val, byteOffset, encoding, dir) {
    if (buffer.length === 0) return -1;
    if (typeof byteOffset == "string") {
      encoding = byteOffset;
      byteOffset = 0;
    } else {
      if (byteOffset > 2147483647) {
        byteOffset = 2147483647;
      } else {
        if (byteOffset < -2147483648) {
          byteOffset = -2147483648;
        }
      }
    }
    byteOffset = +byteOffset;
    if (numberIsNaN(byteOffset)) {
      byteOffset = dir ? 0 : buffer.length - 1;
    }
    if (byteOffset < 0) {
      byteOffset = buffer.length + byteOffset;
    }
    if (byteOffset >= buffer.length) {
      if (dir) return -1;
      byteOffset = buffer.length - 1;
    } else if (byteOffset < 0)
      if (dir) byteOffset = 0;
      else return -1;
    if (typeof val == "string") {
      val = Buffer.from(val, encoding);
    }
    if (Buffer.isBuffer(val)) return val.length === 0 ? -1 : arrayIndexOf(buffer, val, byteOffset, encoding, dir);
    if (typeof val == "number") {
      val = val & 255;
      return typeof Uint8Array.prototype.indexOf == "function"
        ? dir
          ? Uint8Array.prototype.indexOf.call(buffer, val, byteOffset)
          : Uint8Array.prototype.lastIndexOf.call(buffer, val, byteOffset)
        : arrayIndexOf(buffer, [val], byteOffset, encoding, dir);
    }
    throw new TypeError("val must be string, number or Buffer");
  }
  __name(bidirectionalIndexOf, "bidirectionalIndexOf");
  function arrayIndexOf(array, val, byteOffset, encoding, dir) {
    let indexSize = 1;
    let arrLength = array.length;
    let valLength = val.length;
    if (
      encoding !== void 0 &&
      ((encoding = String(encoding).toLowerCase()),
      encoding === "ucs2" || encoding === "ucs-2" || encoding === "utf16le" || encoding === "utf-16le")
    ) {
      if (array.length < 2 || val.length < 2) return -1;
      indexSize = 2;
      arrLength /= 2;
      valLength /= 2;
      byteOffset /= 2;
    }
    function read(source, position) {
      return indexSize === 1 ? source[position] : source.readUInt16BE(position * indexSize);
    }
    __name(read, "read");
    let index;
    if (dir) {
      let matchStart = -1;
      for (index = byteOffset; index < arrLength; index++)
        if (read(array, index) === read(val, matchStart === -1 ? 0 : index - matchStart)) {
          if (matchStart === -1) {
            matchStart = index;
          }
          if (index - matchStart + 1 === valLength) return matchStart * indexSize;
        } else {
          if (matchStart !== -1) {
            index -= index - matchStart;
          }
          matchStart = -1;
        }
    } else
      for (
        byteOffset + valLength > arrLength && (byteOffset = arrLength - valLength), index = byteOffset;
        index >= 0;
        index--
      ) {
        let matches = true;
        for (let j = 0; j < valLength; j++)
          if (read(array, index + j) !== read(val, j)) {
            matches = false;
            break;
          }
        if (matches) return index;
      }
    return -1;
  }
  __name(arrayIndexOf, "arrayIndexOf");
  Buffer.prototype.includes = __name(function (val, byteOffset, encoding) {
    return this.indexOf(val, byteOffset, encoding) !== -1;
  }, "includes");
  Buffer.prototype.indexOf = __name(function (val, byteOffset, encoding) {
    return bidirectionalIndexOf(this, val, byteOffset, encoding, true);
  }, "indexOf");
  Buffer.prototype.lastIndexOf = __name(function (val, byteOffset, encoding) {
    return bidirectionalIndexOf(this, val, byteOffset, encoding, false);
  }, "lastIndexOf");
  function hexWrite(buf, string, offset, maxLength) {
    offset = Number(offset) || 0;
    let remaining = buf.length - offset;
    if (maxLength) {
      maxLength = Number(maxLength);
      if (maxLength > remaining) {
        maxLength = remaining;
      }
    } else {
      maxLength = remaining;
    }
    let length = string.length;
    if (maxLength > length / 2) {
      maxLength = length / 2;
    }
    let index;
    for (index = 0; index < maxLength; ++index) {
      let parsed = parseInt(string.substr(index * 2, 2), 16);
      if (numberIsNaN(parsed)) return index;
      buf[offset + index] = parsed;
    }
    return index;
  }
  __name(hexWrite, "hexWrite");
  function utf8Write(buf, string, offset, length) {
    return blitBuffer(utf8ToBytes(string, buf.length - offset), buf, offset, length);
  }
  __name(utf8Write, "utf8Write");
  function asciiWrite(buf, string, offset, length) {
    return blitBuffer(asciiToBytes(string), buf, offset, length);
  }
  __name(asciiWrite, "asciiWrite");
  function base64Write(buf, string, offset, length) {
    return blitBuffer(base64ToBytes(string), buf, offset, length);
  }
  __name(base64Write, "base64Write");
  function ucs2Write(buf, string, offset, length) {
    return blitBuffer(utf16leToBytes(string, buf.length - offset), buf, offset, length);
  }
  __name(ucs2Write, "ucs2Write");
  Buffer.prototype.write = __name(function (string, offset, length, encoding) {
    if (offset === void 0) {
      encoding = "utf8";
      length = this.length;
      offset = 0;
    } else if (length === void 0 && typeof offset == "string") {
      encoding = offset;
      length = this.length;
      offset = 0;
    } else if (isFinite(offset)) {
      offset = offset >>> 0;
      if (isFinite(length)) {
        length = length >>> 0;
        if (encoding === void 0) {
          encoding = "utf8";
        }
      } else {
        encoding = length;
        length = void 0;
      }
    } else throw new Error("Buffer.write(string, encoding, offset[, length]) is no longer supported");
    let remaining = this.length - offset;
    if (length === void 0 || length > remaining) {
      length = remaining;
    }
    if ((string.length > 0 && (length < 0 || offset < 0)) || offset > this.length)
      throw new RangeError("Attempt to write outside buffer bounds");
    if (!encoding) {
      encoding = "utf8";
    }
    let loweredCase = false;
    for (;;)
      switch (encoding) {
        case "hex":
          return hexWrite(this, string, offset, length);
        case "utf8":
        case "utf-8":
          return utf8Write(this, string, offset, length);
        case "ascii":
        case "latin1":
        case "binary":
          return asciiWrite(this, string, offset, length);
        case "base64":
          return base64Write(this, string, offset, length);
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
          return ucs2Write(this, string, offset, length);
        default:
          if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
          encoding = ("" + encoding).toLowerCase();
          loweredCase = true;
      }
  }, "write");
  Buffer.prototype.toJSON = __name(function () {
    return { type: "Buffer", data: Array.prototype.slice.call(this._arr || this, 0) };
  }, "toJSON");
  function base64Slice(buf, start, end) {
    return start === 0 && end === buf.length ? XYe.fromByteArray(buf) : XYe.fromByteArray(buf.slice(start, end));
  }
  __name(base64Slice, "base64Slice");
  function utf8Slice(buf, start, end) {
    end = Math.min(buf.length, end);
    let codePoints = [];
    let index = start;
    for (; index < end;) {
      let firstByte = buf[index];
      let codePoint = null;
      let bytesPerSequence = firstByte > 239 ? 4 : firstByte > 223 ? 3 : firstByte > 191 ? 2 : 1;
      if (index + bytesPerSequence <= end) {
        let secondByte;
        let thirdByte;
        let fourthByte;
        let tempCodePoint;
        switch (bytesPerSequence) {
          case 1:
            if (firstByte < 128) {
              codePoint = firstByte;
            }
            break;
          case 2:
            secondByte = buf[index + 1];
            if ((secondByte & 192) === 128) {
              tempCodePoint = ((firstByte & 31) << 6) | (secondByte & 63);
              if (tempCodePoint > 127) {
                codePoint = tempCodePoint;
              }
            }
            break;
          case 3:
            secondByte = buf[index + 1];
            thirdByte = buf[index + 2];
            if ((secondByte & 192) === 128 && (thirdByte & 192) === 128) {
              tempCodePoint = ((firstByte & 15) << 12) | ((secondByte & 63) << 6) | (thirdByte & 63);
              if (tempCodePoint > 2047 && (tempCodePoint < 55296 || tempCodePoint > 57343)) {
                codePoint = tempCodePoint;
              }
            }
            break;
          case 4:
            secondByte = buf[index + 1];
            thirdByte = buf[index + 2];
            fourthByte = buf[index + 3];
            if ((secondByte & 192) === 128 && (thirdByte & 192) === 128 && (fourthByte & 192) === 128) {
              tempCodePoint =
                ((firstByte & 15) << 18) | ((secondByte & 63) << 12) | ((thirdByte & 63) << 6) | (fourthByte & 63);
              if (tempCodePoint > 65535 && tempCodePoint < 1114112) {
                codePoint = tempCodePoint;
              }
            }
        }
      }
      if (codePoint === null) {
        codePoint = 65533;
        bytesPerSequence = 1;
      } else {
        if (codePoint > 65535) {
          codePoint -= 65536;
          codePoints.push(((codePoint >>> 10) & 1023) | 55296);
          codePoint = 56320 | (codePoint & 1023);
        }
      }
      codePoints.push(codePoint);
      index += bytesPerSequence;
    }
    return decodeCodePointsArray(codePoints);
  }
  __name(utf8Slice, "utf8Slice");
  var llt = 4096;
  function decodeCodePointsArray(codePoints) {
    let length = codePoints.length;
    if (length <= llt) return String.fromCharCode.apply(String, codePoints);
    let result = "";
    let index = 0;
    for (; index < length;) result += String.fromCharCode.apply(String, codePoints.slice(index, (index += llt)));
    return result;
  }
  __name(decodeCodePointsArray, "decodeCodePointsArray");
  function asciiSlice(buf, start, end) {
    let result = "";
    end = Math.min(buf.length, end);
    for (let index = start; index < end; ++index) result += String.fromCharCode(buf[index] & 127);
    return result;
  }
  __name(asciiSlice, "asciiSlice");
  function latin1Slice(buf, start, end) {
    let result = "";
    end = Math.min(buf.length, end);
    for (let index = start; index < end; ++index) result += String.fromCharCode(buf[index]);
    return result;
  }
  __name(latin1Slice, "latin1Slice");
  function hexSlice(buf, start, end) {
    let length = buf.length;
    if (!start || start < 0) {
      start = 0;
    }
    if (!end || end < 0 || end > length) {
      end = length;
    }
    let out = "";
    for (let index = start; index < end; ++index) out += Iwt[buf[index]];
    return out;
  }
  __name(hexSlice, "hexSlice");
  function utf16leSlice(buf, start, end) {
    let bytes = buf.slice(start, end);
    let result = "";
    for (let i = 0; i < bytes.length - 1; i += 2) result += String.fromCharCode(bytes[i] + bytes[i + 1] * 256);
    return result;
  }
  __name(utf16leSlice, "utf16leSlice");
  Buffer.prototype.slice = __name(function (start, end) {
    let length = this.length;
    start = ~~start;
    end = end === void 0 ? length : ~~end;
    if (start < 0) {
      start += length;
      if (start < 0) {
        start = 0;
      }
    } else {
      if (start > length) {
        start = length;
      }
    }
    if (end < 0) {
      end += length;
      if (end < 0) {
        end = 0;
      }
    } else {
      if (end > length) {
        end = length;
      }
    }
    if (end < start) {
      end = start;
    }
    let newBuf = this.subarray(start, end);
    Object.setPrototypeOf(newBuf, Buffer.prototype);
    return newBuf;
  }, "slice");
  function checkOffset(offset, ext, length) {
    if (offset % 1 !== 0 || offset < 0) throw new RangeError("offset is not uint");
    if (offset + ext > length) throw new RangeError("Trying to access beyond buffer length");
  }
  __name(checkOffset, "checkOffset");
  Buffer.prototype.readUintLE = Buffer.prototype.readUIntLE = __name(function (offset, byteLength, noAssert) {
    offset = offset >>> 0;
    byteLength = byteLength >>> 0;
    if (!noAssert) {
      checkOffset(offset, byteLength, this.length);
    }
    let val = this[offset];
    let mul = 1;
    let index = 0;
    for (; ++index < byteLength && (mul *= 256);) val += this[offset + index] * mul;
    return val;
  }, "readUIntLE");
  Buffer.prototype.readUintBE = Buffer.prototype.readUIntBE = __name(function (offset, byteLength, noAssert) {
    offset = offset >>> 0;
    byteLength = byteLength >>> 0;
    if (!noAssert) {
      checkOffset(offset, byteLength, this.length);
    }
    let val = this[offset + --byteLength];
    let mul = 1;
    for (; byteLength > 0 && (mul *= 256);) val += this[offset + --byteLength] * mul;
    return val;
  }, "readUIntBE");
  Buffer.prototype.readUint8 = Buffer.prototype.readUInt8 = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 1, this.length);
    }
    return this[offset];
  }, "readUInt8");
  Buffer.prototype.readUint16LE = Buffer.prototype.readUInt16LE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 2, this.length);
    }
    return this[offset] | (this[offset + 1] << 8);
  }, "readUInt16LE");
  Buffer.prototype.readUint16BE = Buffer.prototype.readUInt16BE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 2, this.length);
    }
    return (this[offset] << 8) | this[offset + 1];
  }, "readUInt16BE");
  Buffer.prototype.readUint32LE = Buffer.prototype.readUInt32LE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 4, this.length);
    }
    return (this[offset] | (this[offset + 1] << 8) | (this[offset + 2] << 16)) + this[offset + 3] * 16777216;
  }, "readUInt32LE");
  Buffer.prototype.readUint32BE = Buffer.prototype.readUInt32BE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 4, this.length);
    }
    return this[offset] * 16777216 + ((this[offset + 1] << 16) | (this[offset + 2] << 8) | this[offset + 3]);
  }, "readUInt32BE");
  Buffer.prototype.readBigUInt64LE = defineBigIntMethod(
    __name(function (offset) {
      offset = offset >>> 0;
      validateNumber(offset, "offset");
      let first = this[offset];
      let last = this[offset + 7];
      if (first === void 0 || last === void 0) {
        boundsError(offset, this.length - 8);
      }
      let low = first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24;
      let high = this[++offset] + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + last * 2 ** 24;
      return BigInt(low) + (BigInt(high) << BigInt(32));
    }, "readBigUInt64LE"),
  );
  Buffer.prototype.readBigUInt64BE = defineBigIntMethod(
    __name(function (offset) {
      offset = offset >>> 0;
      validateNumber(offset, "offset");
      let first = this[offset];
      let last = this[offset + 7];
      if (first === void 0 || last === void 0) {
        boundsError(offset, this.length - 8);
      }
      let high = first * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
      let low = this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last;
      return (BigInt(high) << BigInt(32)) + BigInt(low);
    }, "readBigUInt64BE"),
  );
  Buffer.prototype.readIntLE = __name(function (offset, byteLength, noAssert) {
    offset = offset >>> 0;
    byteLength = byteLength >>> 0;
    if (!noAssert) {
      checkOffset(offset, byteLength, this.length);
    }
    let val = this[offset];
    let mul = 1;
    let index = 0;
    for (; ++index < byteLength && (mul *= 256);) val += this[offset + index] * mul;
    mul *= 128;
    if (val >= mul) {
      val -= Math.pow(2, 8 * byteLength);
    }
    return val;
  }, "readIntLE");
  Buffer.prototype.readIntBE = __name(function (offset, byteLength, noAssert) {
    offset = offset >>> 0;
    byteLength = byteLength >>> 0;
    if (!noAssert) {
      checkOffset(offset, byteLength, this.length);
    }
    let index = byteLength;
    let mul = 1;
    let val = this[offset + --index];
    for (; index > 0 && (mul *= 256);) val += this[offset + --index] * mul;
    mul *= 128;
    if (val >= mul) {
      val -= Math.pow(2, 8 * byteLength);
    }
    return val;
  }, "readIntBE");
  Buffer.prototype.readInt8 = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 1, this.length);
    }
    return this[offset] & 128 ? (255 - this[offset] + 1) * -1 : this[offset];
  }, "readInt8");
  Buffer.prototype.readInt16LE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 2, this.length);
    }
    let val = this[offset] | (this[offset + 1] << 8);
    return val & 32768 ? val | 4294901760 : val;
  }, "readInt16LE");
  Buffer.prototype.readInt16BE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 2, this.length);
    }
    let val = this[offset + 1] | (this[offset] << 8);
    return val & 32768 ? val | 4294901760 : val;
  }, "readInt16BE");
  Buffer.prototype.readInt32LE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 4, this.length);
    }
    return this[offset] | (this[offset + 1] << 8) | (this[offset + 2] << 16) | (this[offset + 3] << 24);
  }, "readInt32LE");
  Buffer.prototype.readInt32BE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 4, this.length);
    }
    return (this[offset] << 24) | (this[offset + 1] << 16) | (this[offset + 2] << 8) | this[offset + 3];
  }, "readInt32BE");
  Buffer.prototype.readBigInt64LE = defineBigIntMethod(
    __name(function (offset) {
      offset = offset >>> 0;
      validateNumber(offset, "offset");
      let first = this[offset];
      let last = this[offset + 7];
      if (first === void 0 || last === void 0) {
        boundsError(offset, this.length - 8);
      }
      let val = this[offset + 4] + this[offset + 5] * 2 ** 8 + this[offset + 6] * 2 ** 16 + (last << 24);
      return (
        (BigInt(val) << BigInt(32)) +
        BigInt(first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24)
      );
    }, "readBigInt64LE"),
  );
  Buffer.prototype.readBigInt64BE = defineBigIntMethod(
    __name(function (offset) {
      offset = offset >>> 0;
      validateNumber(offset, "offset");
      let first = this[offset];
      let last = this[offset + 7];
      if (first === void 0 || last === void 0) {
        boundsError(offset, this.length - 8);
      }
      let val = (first << 24) + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
      return (
        (BigInt(val) << BigInt(32)) +
        BigInt(this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last)
      );
    }, "readBigInt64BE"),
  );
  Buffer.prototype.readFloatLE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 4, this.length);
    }
    return ieee754.read(this, offset, true, 23, 4);
  }, "readFloatLE");
  Buffer.prototype.readFloatBE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 4, this.length);
    }
    return ieee754.read(this, offset, false, 23, 4);
  }, "readFloatBE");
  Buffer.prototype.readDoubleLE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 8, this.length);
    }
    return ieee754.read(this, offset, true, 52, 8);
  }, "readDoubleLE");
  Buffer.prototype.readDoubleBE = __name(function (offset, noAssert) {
    offset = offset >>> 0;
    if (!noAssert) {
      checkOffset(offset, 8, this.length);
    }
    return ieee754.read(this, offset, false, 52, 8);
  }, "readDoubleBE");
  function checkInt(buf, value, offset, ext, max, min) {
    if (!Buffer.isBuffer(buf)) throw new TypeError('"buffer" argument must be a Buffer instance');
    if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
    if (offset + ext > buf.length) throw new RangeError("Index out of range");
  }
  __name(checkInt, "checkInt");
  Buffer.prototype.writeUintLE = Buffer.prototype.writeUIntLE = __name(function (value, offset, byteLength, noAssert) {
    value = +value;
    offset = offset >>> 0;
    byteLength = byteLength >>> 0;
    if (!noAssert) {
      let maxBytes = Math.pow(2, 8 * byteLength) - 1;
      checkInt(this, value, offset, byteLength, maxBytes, 0);
    }
    let mul = 1;
    let index = 0;
    for (this[offset] = value & 255; ++index < byteLength && (mul *= 256);) this[offset + index] = (value / mul) & 255;
    return offset + byteLength;
  }, "writeUIntLE");
  Buffer.prototype.writeUintBE = Buffer.prototype.writeUIntBE = __name(function (value, offset, byteLength, noAssert) {
    value = +value;
    offset = offset >>> 0;
    byteLength = byteLength >>> 0;
    if (!noAssert) {
      let maxBytes = Math.pow(2, 8 * byteLength) - 1;
      checkInt(this, value, offset, byteLength, maxBytes, 0);
    }
    let index = byteLength - 1;
    let mul = 1;
    for (this[offset + index] = value & 255; --index >= 0 && (mul *= 256);) this[offset + index] = (value / mul) & 255;
    return offset + byteLength;
  }, "writeUIntBE");
  Buffer.prototype.writeUint8 = Buffer.prototype.writeUInt8 = __name(function (value, offset, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkInt(this, value, offset, 1, 255, 0);
    }
    this[offset] = value & 255;
    return offset + 1;
  }, "writeUInt8");
  Buffer.prototype.writeUint16LE = Buffer.prototype.writeUInt16LE = __name(function (value, offset, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkInt(this, value, offset, 2, 65535, 0);
    }
    this[offset] = value & 255;
    this[offset + 1] = value >>> 8;
    return offset + 2;
  }, "writeUInt16LE");
  Buffer.prototype.writeUint16BE = Buffer.prototype.writeUInt16BE = __name(function (value, offset, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkInt(this, value, offset, 2, 65535, 0);
    }
    this[offset] = value >>> 8;
    this[offset + 1] = value & 255;
    return offset + 2;
  }, "writeUInt16BE");
  Buffer.prototype.writeUint32LE = Buffer.prototype.writeUInt32LE = __name(function (value, offset, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkInt(this, value, offset, 4, 4294967295, 0);
    }
    this[offset + 3] = value >>> 24;
    this[offset + 2] = value >>> 16;
    this[offset + 1] = value >>> 8;
    this[offset] = value & 255;
    return offset + 4;
  }, "writeUInt32LE");
  Buffer.prototype.writeUint32BE = Buffer.prototype.writeUInt32BE = __name(function (value, offset, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkInt(this, value, offset, 4, 4294967295, 0);
    }
    this[offset] = value >>> 24;
    this[offset + 1] = value >>> 16;
    this[offset + 2] = value >>> 8;
    this[offset + 3] = value & 255;
    return offset + 4;
  }, "writeUInt32BE");
  function wrtBigUInt64LE(buf, value, offset, min, max) {
    checkIntBI(value, min, max, buf, offset, 7);
    let low = Number(value & BigInt(4294967295));
    buf[offset++] = low;
    low = low >> 8;
    buf[offset++] = low;
    low = low >> 8;
    buf[offset++] = low;
    low = low >> 8;
    buf[offset++] = low;
    let high = Number((value >> BigInt(32)) & BigInt(4294967295));
    buf[offset++] = high;
    high = high >> 8;
    buf[offset++] = high;
    high = high >> 8;
    buf[offset++] = high;
    high = high >> 8;
    buf[offset++] = high;
    return offset;
  }
  __name(wrtBigUInt64LE, "wrtBigUInt64LE");
  function wrtBigUInt64BE(buf, value, offset, min, max) {
    checkIntBI(value, min, max, buf, offset, 7);
    let low = Number(value & BigInt(4294967295));
    buf[offset + 7] = low;
    low = low >> 8;
    buf[offset + 6] = low;
    low = low >> 8;
    buf[offset + 5] = low;
    low = low >> 8;
    buf[offset + 4] = low;
    let high = Number((value >> BigInt(32)) & BigInt(4294967295));
    buf[offset + 3] = high;
    high = high >> 8;
    buf[offset + 2] = high;
    high = high >> 8;
    buf[offset + 1] = high;
    high = high >> 8;
    buf[offset] = high;
    return offset + 8;
  }
  __name(wrtBigUInt64BE, "wrtBigUInt64BE");
  Buffer.prototype.writeBigUInt64LE = defineBigIntMethod(
    __name(function (value, offset = 0) {
      return wrtBigUInt64LE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
    }, "writeBigUInt64LE"),
  );
  Buffer.prototype.writeBigUInt64BE = defineBigIntMethod(
    __name(function (value, offset = 0) {
      return wrtBigUInt64BE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
    }, "writeBigUInt64BE"),
  );
  Buffer.prototype.writeIntLE = __name(function (value, offset, byteLength, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      let limit = Math.pow(2, 8 * byteLength - 1);
      checkInt(this, value, offset, byteLength, limit - 1, -limit);
    }
    let index = 0;
    let mul = 1;
    let sub = 0;
    for (this[offset] = value & 255; ++index < byteLength && (mul *= 256);) {
      if (value < 0 && sub === 0 && this[offset + index - 1] !== 0) {
        sub = 1;
      }
      this[offset + index] = (((value / mul) >> 0) - sub) & 255;
    }
    return offset + byteLength;
  }, "writeIntLE");
  Buffer.prototype.writeIntBE = __name(function (value, offset, byteLength, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      let limit = Math.pow(2, 8 * byteLength - 1);
      checkInt(this, value, offset, byteLength, limit - 1, -limit);
    }
    let index = byteLength - 1;
    let mul = 1;
    let sub = 0;
    for (this[offset + index] = value & 255; --index >= 0 && (mul *= 256);) {
      if (value < 0 && sub === 0 && this[offset + index + 1] !== 0) {
        sub = 1;
      }
      this[offset + index] = (((value / mul) >> 0) - sub) & 255;
    }
    return offset + byteLength;
  }, "writeIntBE");
  Buffer.prototype.writeInt8 = __name(function (value, offset, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkInt(this, value, offset, 1, 127, -128);
    }
    if (value < 0) {
      value = 255 + value + 1;
    }
    this[offset] = value & 255;
    return offset + 1;
  }, "writeInt8");
  Buffer.prototype.writeInt16LE = __name(function (value, offset, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkInt(this, value, offset, 2, 32767, -32768);
    }
    this[offset] = value & 255;
    this[offset + 1] = value >>> 8;
    return offset + 2;
  }, "writeInt16LE");
  Buffer.prototype.writeInt16BE = __name(function (value, offset, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkInt(this, value, offset, 2, 32767, -32768);
    }
    this[offset] = value >>> 8;
    this[offset + 1] = value & 255;
    return offset + 2;
  }, "writeInt16BE");
  Buffer.prototype.writeInt32LE = __name(function (value, offset, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkInt(this, value, offset, 4, 2147483647, -2147483648);
    }
    this[offset] = value & 255;
    this[offset + 1] = value >>> 8;
    this[offset + 2] = value >>> 16;
    this[offset + 3] = value >>> 24;
    return offset + 4;
  }, "writeInt32LE");
  Buffer.prototype.writeInt32BE = __name(function (value, offset, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkInt(this, value, offset, 4, 2147483647, -2147483648);
    }
    if (value < 0) {
      value = 4294967295 + value + 1;
    }
    this[offset] = value >>> 24;
    this[offset + 1] = value >>> 16;
    this[offset + 2] = value >>> 8;
    this[offset + 3] = value & 255;
    return offset + 4;
  }, "writeInt32BE");
  Buffer.prototype.writeBigInt64LE = defineBigIntMethod(
    __name(function (value, offset = 0) {
      return wrtBigUInt64LE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
    }, "writeBigInt64LE"),
  );
  Buffer.prototype.writeBigInt64BE = defineBigIntMethod(
    __name(function (value, offset = 0) {
      return wrtBigUInt64BE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
    }, "writeBigInt64BE"),
  );
  function checkIEEE754(buf, value, offset, ext, max, min) {
    if (offset + ext > buf.length) throw new RangeError("Index out of range");
    if (offset < 0) throw new RangeError("Index out of range");
  }
  __name(checkIEEE754, "checkIEEE754");
  function writeFloat(buf, value, offset, littleEndian, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkIEEE754(buf, value, offset, 4, 34028234663852886e22, -34028234663852886e22);
    }
    ieee754.write(buf, value, offset, littleEndian, 23, 4);
    return offset + 4;
  }
  __name(writeFloat, "writeFloat");
  Buffer.prototype.writeFloatLE = __name(function (value, offset, noAssert) {
    return writeFloat(this, value, offset, true, noAssert);
  }, "writeFloatLE");
  Buffer.prototype.writeFloatBE = __name(function (value, offset, noAssert) {
    return writeFloat(this, value, offset, false, noAssert);
  }, "writeFloatBE");
  function writeDouble(buf, value, offset, littleEndian, noAssert) {
    value = +value;
    offset = offset >>> 0;
    if (!noAssert) {
      checkIEEE754(buf, value, offset, 8, 17976931348623157e292, -17976931348623157e292);
    }
    ieee754.write(buf, value, offset, littleEndian, 52, 8);
    return offset + 8;
  }
  __name(writeDouble, "writeDouble");
  Buffer.prototype.writeDoubleLE = __name(function (value, offset, noAssert) {
    return writeDouble(this, value, offset, true, noAssert);
  }, "writeDoubleLE");
  Buffer.prototype.writeDoubleBE = __name(function (value, offset, noAssert) {
    return writeDouble(this, value, offset, false, noAssert);
  }, "writeDoubleBE");
  Buffer.prototype.copy = __name(function (target, targetStart, start, end) {
    if (!Buffer.isBuffer(target)) throw new TypeError("argument should be a Buffer");
    if (!start) {
      start = 0;
    }
    if (!end && end !== 0) {
      end = this.length;
    }
    if (targetStart >= target.length) {
      targetStart = target.length;
    }
    if (!targetStart) {
      targetStart = 0;
    }
    if (end > 0 && end < start) {
      end = start;
    }
    if (end === start || target.length === 0 || this.length === 0) return 0;
    if (targetStart < 0) throw new RangeError("targetStart out of bounds");
    if (start < 0 || start >= this.length) throw new RangeError("Index out of range");
    if (end < 0) throw new RangeError("sourceEnd out of bounds");
    if (end > this.length) {
      end = this.length;
    }
    if (target.length - targetStart < end - start) {
      end = target.length - targetStart + start;
    }
    let length = end - start;
    if (this === target && typeof Uint8Array.prototype.copyWithin == "function") {
      this.copyWithin(targetStart, start, end);
    } else {
      Uint8Array.prototype.set.call(target, this.subarray(start, end), targetStart);
    }
    return length;
  }, "copy");
  Buffer.prototype.fill = __name(function (value, start, end, encoding) {
    if (typeof value == "string") {
      if (typeof start == "string") {
        encoding = start;
        start = 0;
        end = this.length;
      } else {
        if (typeof end == "string") {
          encoding = end;
          end = this.length;
        }
      }
      if (encoding !== void 0 && typeof encoding != "string") throw new TypeError("encoding must be a string");
      if (typeof encoding == "string" && !Buffer.isEncoding(encoding))
        throw new TypeError("Unknown encoding: " + encoding);
      if (value.length === 1) {
        let charCode = value.charCodeAt(0);
        if ((encoding === "utf8" && charCode < 128) || encoding === "latin1") {
          value = charCode;
        }
      }
    } else if (typeof value == "number") {
      value = value & 255;
    } else {
      if (typeof value == "boolean") {
        value = Number(value);
      }
    }
    if (start < 0 || this.length < start || this.length < end) throw new RangeError("Out of range index");
    if (end <= start) return this;
    start = start >>> 0;
    end = end === void 0 ? this.length : end >>> 0;
    if (!value) {
      value = 0;
    }
    let index;
    if (typeof value == "number") for (index = start; index < end; ++index) this[index] = value;
    else {
      let fillBuffer = Buffer.isBuffer(value) ? value : Buffer.from(value, encoding);
      let length = fillBuffer.length;
      if (length === 0) throw new TypeError('The value "' + value + '" is invalid for argument "value"');
      for (index = 0; index < end - start; ++index) this[index + start] = fillBuffer[index % length];
    }
    return this;
  }, "fill");
  var nodeErrors = {};
  function E(code, getMessage, Base) {
    nodeErrors[code] = class extends Base {
      static {
        __name(this, "NodeError");
      }
      constructor() {
        super();
        Object.defineProperty(this, "message", {
          value: getMessage.apply(this, arguments),
          writable: true,
          configurable: true,
        });
        this.name = `${this.name} [${code}]`;
        this.stack;
        delete this.name;
      }
      get code() {
        return code;
      }
      set code(value) {
        Object.defineProperty(this, "code", { configurable: true, enumerable: true, value, writable: true });
      }
      toString() {
        return `${this.name} [${code}]: ${this.message}`;
      }
    };
  }
  __name(E, "E");
  E(
    "ERR_BUFFER_OUT_OF_BOUNDS",
    function (name) {
      return name ? `${name} is outside of buffer bounds` : "Attempt to access memory outside buffer bounds";
    },
    RangeError,
  );
  E(
    "ERR_INVALID_ARG_TYPE",
    function (name, actual) {
      return `The "${name}" argument must be of type number. Received type ${typeof actual}`;
    },
    TypeError,
  );
  E(
    "ERR_OUT_OF_RANGE",
    function (name, range, input) {
      let message = `The value of "${name}" is out of range.`;
      let received = input;
      if (Number.isInteger(input) && Math.abs(input) > 2 ** 32) {
        received = addNumericalSeparator(String(input));
      } else {
        if (typeof input == "bigint") {
          received = String(input);
          if (input > BigInt(2) ** BigInt(32) || input < -(BigInt(2) ** BigInt(32))) {
            received = addNumericalSeparator(received);
          }
          received += "n";
        }
      }
      message += ` It must be ${range}. Received ${received}`;
      return message;
    },
    RangeError,
  );
  function addNumericalSeparator(text) {
    let result = "";
    let index = text.length;
    let start = text[0] === "-" ? 1 : 0;
    for (; index >= start + 4; index -= 3) result = `_${text.slice(index - 3, index)}${result}`;
    return `${text.slice(0, index)}${result}`;
  }
  __name(addNumericalSeparator, "addNumericalSeparator");
  function checkBounds(buf, offset, byteLength) {
    validateNumber(offset, "offset");
    if (buf[offset] === void 0 || buf[offset + byteLength] === void 0) {
      boundsError(offset, buf.length - (byteLength + 1));
    }
  }
  __name(checkBounds, "checkBounds");
  function checkIntBI(value, min, max, buf, offset, byteLength) {
    if (value > max || value < min) {
      let suffix = typeof min == "bigint" ? "n" : "";
      let range;
      throw (
        byteLength > 3
          ? min === 0 || min === BigInt(0)
            ? (range = `>= 0${suffix} and < 2${suffix} ** ${(byteLength + 1) * 8}${suffix}`)
            : (range = `>= -(2${suffix} ** ${(byteLength + 1) * 8 - 1}${suffix}) and < 2 ** ${(byteLength + 1) * 8 - 1}${suffix}`)
          : (range = `>= ${min}${suffix} and <= ${max}${suffix}`),
        new nodeErrors.ERR_OUT_OF_RANGE("value", range, value)
      );
    }
    checkBounds(buf, offset, byteLength);
  }
  __name(checkIntBI, "checkIntBI");
  function validateNumber(value, name) {
    if (typeof value != "number") throw new nodeErrors.ERR_INVALID_ARG_TYPE(name, "number", value);
  }
  __name(validateNumber, "validateNumber");
  function boundsError(value, length, type) {
    throw Math.floor(value) !== value
      ? (validateNumber(value, type), new nodeErrors.ERR_OUT_OF_RANGE(type || "offset", "an integer", value))
      : length < 0
        ? new nodeErrors.ERR_BUFFER_OUT_OF_BOUNDS()
        : new nodeErrors.ERR_OUT_OF_RANGE(type || "offset", `>= ${type ? 1 : 0} and <= ${length}`, value);
  }
  __name(boundsError, "boundsError");
  var gwt = /[^+/0-9A-Za-z-_]/g;
  function base64clean(str) {
    str = str.split("=")[0];
    str = str.trim().replace(gwt, "");
    if (str.length < 2) return "";
    for (; str.length % 4 !== 0;) str = str + "=";
    return str;
  }
  __name(base64clean, "base64clean");
  function utf8ToBytes(string, units) {
    units = units || 1 / 0;
    let codePoint;
    let length = string.length;
    let leadSurrogate = null;
    let bytes = [];
    for (let index = 0; index < length; ++index) {
      codePoint = string.charCodeAt(index);
      if (codePoint > 55295 && codePoint < 57344) {
        if (!leadSurrogate) {
          if (codePoint > 56319) {
            if ((units -= 3) > -1) {
              bytes.push(239, 191, 189);
            }
            continue;
          } else if (index + 1 === length) {
            if ((units -= 3) > -1) {
              bytes.push(239, 191, 189);
            }
            continue;
          }
          leadSurrogate = codePoint;
          continue;
        }
        if (codePoint < 56320) {
          if ((units -= 3) > -1) {
            bytes.push(239, 191, 189);
          }
          leadSurrogate = codePoint;
          continue;
        }
        codePoint = (((leadSurrogate - 55296) << 10) | (codePoint - 56320)) + 65536;
      } else if (leadSurrogate && (units -= 3) > -1) {
        bytes.push(239, 191, 189);
      }
      leadSurrogate = null;
      if (codePoint < 128) {
        if ((units -= 1) < 0) break;
        bytes.push(codePoint);
      } else if (codePoint < 2048) {
        if ((units -= 2) < 0) break;
        bytes.push((codePoint >> 6) | 192, (codePoint & 63) | 128);
      } else if (codePoint < 65536) {
        if ((units -= 3) < 0) break;
        bytes.push((codePoint >> 12) | 224, ((codePoint >> 6) & 63) | 128, (codePoint & 63) | 128);
      } else if (codePoint < 1114112) {
        if ((units -= 4) < 0) break;
        bytes.push(
          (codePoint >> 18) | 240,
          ((codePoint >> 12) & 63) | 128,
          ((codePoint >> 6) & 63) | 128,
          (codePoint & 63) | 128,
        );
      } else throw new Error("Invalid code point");
    }
    return bytes;
  }
  __name(utf8ToBytes, "utf8ToBytes");
  function asciiToBytes(str) {
    let byteArray = [];
    for (let index = 0; index < str.length; ++index) byteArray.push(str.charCodeAt(index) & 255);
    return byteArray;
  }
  __name(asciiToBytes, "asciiToBytes");
  function utf16leToBytes(str, units) {
    let codePoint;
    let high;
    let low;
    let byteArray = [];
    for (let index = 0; index < str.length && !((units -= 2) < 0); ++index) {
      codePoint = str.charCodeAt(index);
      high = codePoint >> 8;
      low = codePoint % 256;
      byteArray.push(low);
      byteArray.push(high);
    }
    return byteArray;
  }
  __name(utf16leToBytes, "utf16leToBytes");
  function base64ToBytes(str) {
    return XYe.toByteArray(base64clean(str));
  }
  __name(base64ToBytes, "base64ToBytes");
  function blitBuffer(source, destination, offset, length) {
    let index;
    for (index = 0; index < length && !(index + offset >= destination.length || index >= source.length); ++index)
      destination[index + offset] = source[index];
    return index;
  }
  __name(blitBuffer, "blitBuffer");
  function isInstance(obj, type) {
    return (
      obj instanceof type ||
      (obj != null && obj.constructor != null && obj.constructor.name != null && obj.constructor.name === type.name)
    );
  }
  __name(isInstance, "isInstance");
  function numberIsNaN(obj) {
    return obj !== obj;
  }
  __name(numberIsNaN, "numberIsNaN");
  var Iwt = (function () {
    let alphabet = "0123456789abcdef";
    let table = new Array(256);
    for (let i = 0; i < 16; ++i) {
      let offset = i * 16;
      for (let j = 0; j < 16; ++j) table[offset + j] = alphabet[i] + alphabet[j];
    }
    return table;
  })();
  function defineBigIntMethod(method) {
    return typeof BigInt > "u" ? BufferBigIntNotDefined : method;
  }
  __name(defineBigIntMethod, "defineBigIntMethod");
  function BufferBigIntNotDefined() {
    throw new Error("BigInt not supported");
  }
  __name(BufferBigIntNotDefined, "BufferBigIntNotDefined");
});
