var BufferUsage;
var initBufferUsage = __esm(() => {
  "use strict";

  BufferUsage = ((i) => {
    i[(i.MAP_READ = 1)] = "MAP_READ";
    i[(i.MAP_WRITE = 2)] = "MAP_WRITE";
    i[(i.COPY_SRC = 4)] = "COPY_SRC";
    i[(i.COPY_DST = 8)] = "COPY_DST";
    i[(i.INDEX = 16)] = "INDEX";
    i[(i.VERTEX = 32)] = "VERTEX";
    i[(i.UNIFORM = 64)] = "UNIFORM";
    i[(i.STORAGE = 128)] = "STORAGE";
    i[(i.INDIRECT = 256)] = "INDIRECT";
    i[(i.QUERY_RESOLVE = 512)] = "QUERY_RESOLVE";
    i[(i.STATIC = 1024)] = "STATIC";
    return i;
  })(BufferUsage || {});
});
