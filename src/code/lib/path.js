function assertPath(value) {
  if (typeof value != "string") throw new TypeError(`Path must be a string. Received ${JSON.stringify(value)}`);
}
function removeUrlParams(url) {
  return url.split("?")[0].split("#")[0];
}
function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function replaceAll(text, search, replacement) {
  return text.replace(new RegExp(escapeRegExp(search), "g"), replacement);
}
function normalizeStringPosix(pathString, allowAboveRoot) {
  let result = "";
  let lastSegmentLength = 0;
  let lastSlash = -1;
  let dots = 0;
  let charCode = -1;
  for (let i = 0; i <= pathString.length; ++i) {
    if (i < pathString.length) charCode = pathString.charCodeAt(i);
    else {
      if (charCode === 47) break;
      charCode = 47;
    }
    if (charCode === 47) {
      if (!(lastSlash === i - 1 || dots === 1))
        if (lastSlash !== i - 1 && dots === 2) {
          if (
            result.length < 2 ||
            lastSegmentLength !== 2 ||
            result.charCodeAt(result.length - 1) !== 46 ||
            result.charCodeAt(result.length - 2) !== 46
          ) {
            if (result.length > 2) {
              let lastSlashIndex = result.lastIndexOf("/");
              if (lastSlashIndex !== result.length - 1) {
                if (lastSlashIndex === -1) {
                  result = "";
                  lastSegmentLength = 0;
                } else {
                  result = result.slice(0, lastSlashIndex);
                  lastSegmentLength = result.length - 1 - result.lastIndexOf("/");
                }
                lastSlash = i;
                dots = 0;
                continue;
              }
            } else if (result.length === 2 || result.length === 1) {
              result = "";
              lastSegmentLength = 0;
              lastSlash = i;
              dots = 0;
              continue;
            }
          }
          if (allowAboveRoot) {
            if (result.length > 0) {
              result += "/..";
            } else {
              result = "..";
            }
            lastSegmentLength = 2;
          }
        } else {
          if (result.length > 0) {
            result += `/${pathString.slice(lastSlash + 1, i)}`;
          } else {
            result = pathString.slice(lastSlash + 1, i);
          }
          lastSegmentLength = i - lastSlash - 1;
        }
      lastSlash = i;
      dots = 0;
    } else if (charCode === 46 && dots !== -1) {
      ++dots;
    } else {
      dots = -1;
    }
  }
  return result;
}
function addProtocol(url, baseUrl) {
  if (!/^\/\/[^/]/.test(url)) return url;
  let match = ProtocolRegex.exec(baseUrl ?? "") ?? ProtocolRegex.exec(DOMAdapter.get().getBaseUrl());
  return match ? match[0] + url : url;
}
var ProtocolRegex;
var path;
var initPath = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(assertPath, "assertPath");
  __name(removeUrlParams, "removeUrlParams");
  __name(escapeRegExp, "escapeRegExp");
  __name(replaceAll, "replaceAll");
  __name(normalizeStringPosix, "normalizeStringPosix");
  ProtocolRegex = /^[^/:]+:(?=\/\/)/;
  __name(addProtocol, "addProtocol");
  path = {
    toPosix(pathString) {
      return replaceAll(pathString, "\\", "/");
    },
    isUrl(pathString) {
      return /^https?:/.test(this.toPosix(pathString));
    },
    isDataUrl(pathString) {
      return /^data:([a-z]+\/[a-z0-9-+.]+(;[a-z0-9-.!#$%*+.{}|~`]+=[a-z0-9-.!#$%*+.{}()_|~`]+)*)?(;base64)?,([a-z0-9!$&',()*+;=\-._~:@\/?%\s<>]*?)$/i.test(
        pathString,
      );
    },
    isBlobUrl(urlString) {
      return urlString.startsWith("blob:");
    },
    hasProtocol(pathString) {
      return /^[^/:]+:/.test(this.toPosix(pathString));
    },
    getProtocol(pathString) {
      assertPath(pathString);
      pathString = this.toPosix(pathString);
      let fileMatch = /^file:\/\/\//.exec(pathString);
      if (fileMatch) return fileMatch[0];
      let protocolMatch = /^[^/:]+:\/{0,2}/.exec(pathString);
      return protocolMatch ? protocolMatch[0] : "";
    },
    toAbsolute(pathString, baseUrl, rootUrl) {
      assertPath(pathString);
      if (this.isDataUrl(pathString) || this.isBlobUrl(pathString)) return pathString;
      let base = removeUrlParams(this.toPosix(baseUrl ?? DOMAdapter.get().getBaseUrl()));
      pathString = addProtocol(this.toPosix(pathString), base);
      if (pathString.startsWith("/")) {
        let resolvedRoot = removeUrlParams(this.toPosix(rootUrl ?? this.rootname(addProtocol(base))));
        return path.join(addProtocol(resolvedRoot, base), pathString.slice(1));
      }
      return this.isAbsolute(pathString) ? pathString : this.join(addProtocol(base), pathString);
    },
    normalize(pathString) {
      assertPath(pathString);
      if (pathString.length === 0) return ".";
      if (this.isDataUrl(pathString) || this.isBlobUrl(pathString)) return pathString;
      pathString = this.toPosix(pathString);
      let root = "";
      let isRooted = pathString.startsWith("/");
      if (this.hasProtocol(pathString)) {
        root = this.rootname(pathString);
        pathString = pathString.slice(root.length);
      }
      let trailingSlash = pathString.endsWith("/");
      pathString = normalizeStringPosix(pathString, false);
      if (pathString.length > 0 && trailingSlash) {
        pathString += "/";
      }
      return isRooted ? `/${pathString}` : root + pathString;
    },
    isAbsolute(pathString) {
      assertPath(pathString);
      pathString = this.toPosix(pathString);
      return this.hasProtocol(pathString) ? true : pathString.startsWith("/");
    },
    join(...segments) {
      if (segments.length === 0) return ".";
      let joined;
      for (let i = 0; i < segments.length; ++i) {
        let segment = segments[i];
        assertPath(segment);
        if (segment.length > 0)
          if (joined === void 0) joined = segment;
          else {
            let previousSegment = segments[i - 1] ?? "";
            if (this.joinExtensions.includes(this.extname(previousSegment).toLowerCase())) {
              joined += `/../${segment}`;
            } else {
              joined += `/${segment}`;
            }
          }
      }
      return joined === void 0 ? "." : this.normalize(joined);
    },
    dirname(pathString) {
      assertPath(pathString);
      if (pathString.length === 0) return ".";
      pathString = this.toPosix(pathString);
      let charCode = pathString.charCodeAt(0);
      let hasRoot = charCode === 47;
      let endIndex = -1;
      let matchedSlash = true;
      let protocol = this.getProtocol(pathString);
      let originalPath = pathString;
      pathString = pathString.slice(protocol.length);
      for (let i = pathString.length - 1; i >= 1; --i)
        if (((charCode = pathString.charCodeAt(i)), charCode === 47)) {
          if (!matchedSlash) {
            endIndex = i;
            break;
          }
        } else matchedSlash = false;
      return endIndex === -1
        ? hasRoot
          ? "/"
          : this.isUrl(originalPath)
            ? protocol + pathString
            : protocol
        : hasRoot && endIndex === 1
          ? "//"
          : protocol + pathString.slice(0, endIndex);
    },
    rootname(pathString) {
      assertPath(pathString);
      pathString = this.toPosix(pathString);
      let root = "";
      if (pathString.startsWith("/")) {
        root = "/";
      } else {
        root = this.getProtocol(pathString);
      }
      if (this.isUrl(pathString)) {
        let index = pathString.indexOf("/", root.length);
        if (index !== -1) {
          root = pathString.slice(0, index);
        } else {
          root = pathString;
        }
        if (!root.endsWith("/")) {
          root += "/";
        }
      }
      return root;
    },
    basename(pathString, extension) {
      assertPath(pathString);
      if (extension) {
        assertPath(extension);
      }
      pathString = removeUrlParams(this.toPosix(pathString));
      let start = 0;
      let end = -1;
      let matchedSlash = true;
      let index;
      if (extension !== void 0 && extension.length > 0 && extension.length <= pathString.length) {
        if (extension.length === pathString.length && extension === pathString) return "";
        let extensionIndex = extension.length - 1;
        let firstNonSlashEnd = -1;
        for (index = pathString.length - 1; index >= 0; --index) {
          let charCode = pathString.charCodeAt(index);
          if (charCode === 47) {
            if (!matchedSlash) {
              start = index + 1;
              break;
            }
          } else {
            if (firstNonSlashEnd === -1) {
              matchedSlash = false;
              firstNonSlashEnd = index + 1;
            }
            if (extensionIndex >= 0) {
              if (charCode === extension.charCodeAt(extensionIndex)) {
                if (--extensionIndex === -1) {
                  end = index;
                }
              } else {
                extensionIndex = -1;
                end = firstNonSlashEnd;
              }
            }
          }
        }
        if (start === end) {
          end = firstNonSlashEnd;
        } else {
          if (end === -1) {
            end = pathString.length;
          }
        }
        return pathString.slice(start, end);
      }
      for (index = pathString.length - 1; index >= 0; --index)
        if (pathString.charCodeAt(index) === 47) {
          if (!matchedSlash) {
            start = index + 1;
            break;
          }
        } else if (end === -1) {
          matchedSlash = false;
          end = index + 1;
        }
      return end === -1 ? "" : pathString.slice(start, end);
    },
    extname(pathString) {
      assertPath(pathString);
      pathString = removeUrlParams(this.toPosix(pathString));
      let startDot = -1;
      let startPart = 0;
      let end = -1;
      let matchedSlash = true;
      let preDotState = 0;
      for (let i = pathString.length - 1; i >= 0; --i) {
        let charCode = pathString.charCodeAt(i);
        if (charCode === 47) {
          if (!matchedSlash) {
            startPart = i + 1;
            break;
          }
          continue;
        }
        if (end === -1) {
          matchedSlash = false;
          end = i + 1;
        }
        if (charCode === 46) {
          if (startDot === -1) {
            startDot = i;
          } else {
            if (preDotState !== 1) {
              preDotState = 1;
            }
          }
        } else {
          if (startDot !== -1) {
            preDotState = -1;
          }
        }
      }
      return startDot === -1 ||
        end === -1 ||
        preDotState === 0 ||
        (preDotState === 1 && startDot === end - 1 && startDot === startPart + 1)
        ? ""
        : pathString.slice(startDot, end);
    },
    parse(pathString) {
      assertPath(pathString);
      let result = { root: "", dir: "", base: "", ext: "", name: "" };
      if (pathString.length === 0) return result;
      pathString = removeUrlParams(this.toPosix(pathString));
      let charCode = pathString.charCodeAt(0);
      let absolute = this.isAbsolute(pathString);
      let start;
      let prefix = "";
      result.root = this.rootname(pathString);
      if (absolute || this.hasProtocol(pathString)) {
        start = 1;
      } else {
        start = 0;
      }
      let startDot = -1;
      let startPart = 0;
      let end = -1;
      let matchedSlash = true;
      let index = pathString.length - 1;
      let preDotState = 0;
      for (; index >= start; --index) {
        charCode = pathString.charCodeAt(index);
        if (charCode === 47) {
          if (!matchedSlash) {
            startPart = index + 1;
            break;
          }
          continue;
        }
        if (end === -1) {
          matchedSlash = false;
          end = index + 1;
        }
        if (charCode === 46) {
          if (startDot === -1) {
            startDot = index;
          } else {
            if (preDotState !== 1) {
              preDotState = 1;
            }
          }
        } else {
          if (startDot !== -1) {
            preDotState = -1;
          }
        }
      }
      if (
        startDot === -1 ||
        end === -1 ||
        preDotState === 0 ||
        (preDotState === 1 && startDot === end - 1 && startDot === startPart + 1)
      ) {
        if (end !== -1) {
          if (startPart === 0 && absolute) {
            result.base = result.name = pathString.slice(1, end);
          } else {
            result.base = result.name = pathString.slice(startPart, end);
          }
        }
      } else {
        if (startPart === 0 && absolute) {
          result.name = pathString.slice(1, startDot);
          result.base = pathString.slice(1, end);
        } else {
          result.name = pathString.slice(startPart, startDot);
          result.base = pathString.slice(startPart, end);
        }
        result.ext = pathString.slice(startDot, end);
      }
      result.dir = this.dirname(pathString);
      if (prefix) {
        result.dir = prefix + result.dir;
      }
      return result;
    },
    sep: "/",
    delimiter: ":",
    joinExtensions: [".html"],
  };
});
