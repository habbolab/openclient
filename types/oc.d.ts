import type { IncomingMessages, OutgoingMessages } from "./messages";

type Direction = "in" | "out";
type InName = keyof IncomingMessages & string;
type OutName = keyof OutgoingMessages & string;
type Filter<N extends string> = N | number | RegExp | Array<N | number> | ((message: Message) => boolean) | "*";
type PartKind = "i" | "s" | "b" | "u" | "y" | "l" | "f" | "d" | "x";
type Dispose = () => void;

export interface Message<V = Record<string, unknown>> {
  readonly direction: Direction;
  readonly name: string;
  readonly id: number;
  readonly time: number;
  readonly injected: boolean;
  readonly values: V;
  readonly args: unknown[] | null;
  readonly packet: Packet;
  readonly parts: Array<[PartKind, unknown]> | null;
  readonly blocked: boolean;
  block(): void;
  replace(values: Partial<V>): void;
  toJSON(): object;
  toExpression(): string;
}

export declare class Packet {
  constructor(bytes?: Uint8Array, info?: { id?: number; name?: string; direction?: Direction });
  static of(direction: Direction, name: string, ...values: unknown[]): Packet;
  static parse(expression: string): Packet;
  static kindOf(value: unknown): PartKind;
  static hex(bytes: Uint8Array, separator?: string): string;
  static fromHex(text: string): Uint8Array;
  static readonly TYPES: Record<PartKind, string>;
  bytes: Uint8Array;
  id: number;
  name: string;
  direction: Direction | "";
  position: number;
  changed: boolean;
  parts?: Array<[PartKind, unknown]> | null;
  readonly length: number;
  readonly available: number;
  reset(at?: number): this;
  skip(count: number): this;
  readInt(): number;
  readShort(): number;
  readByte(): number;
  readBool(): boolean;
  readLong(): number | bigint;
  readFloat(): number;
  readDouble(): number;
  readString(): string;
  readBytes(count?: number): Uint8Array;
  read(spec: string): unknown[];
  peek(spec: string): unknown[];
  write(kind: PartKind, value: unknown): this;
  append(value: unknown, kind?: PartKind): this;
  replace(kind: PartKind, value: unknown): this;
  replaceInt(value: number): this;
  replaceString(value: string): this;
  replaceBool(value: boolean): this;
  replaceShort(value: number): this;
  replaceLong(value: number | bigint): this;
  setBytes(bytes: Uint8Array): this;
  clone(): Packet;
  hex(separator?: string): string;
  toExpression(parts?: Array<[PartKind, unknown]>): string;
}

export interface Packets {
  intercept<N extends InName>(direction: "in", filter: N, fn: (message: Message<IncomingMessages[N]>) => void): Dispose;
  intercept<N extends OutName>(direction: "out", filter: N, fn: (message: Message<OutgoingMessages[N]>) => void): Dispose;
  intercept(direction: Direction | "*", filter: Filter<string>, fn: (message: Message) => void): Dispose;
  intercept(direction: Direction | "*", fn: (message: Message) => void): Dispose;
  on: Packets["intercept"];
  send<N extends OutName>(name: N, values?: Partial<OutgoingMessages[N]>): boolean;
  send(name: OutName | number, ...args: unknown[]): boolean;
  send(expression: string): boolean;
  send(packet: Packet): boolean;
  inject<N extends InName>(name: N, values?: Partial<IncomingMessages[N]>): boolean;
  inject(target: string | number | Packet, bytes?: Uint8Array | Packet): boolean;
  waitFor<N extends InName>(direction: "in", filter: N, options?: { timeout?: number; where?: (message: Message<IncomingMessages[N]>) => boolean }): Promise<Message<IncomingMessages[N]>>;
  waitFor(direction: Direction, filter?: Filter<string>, options?: { timeout?: number; where?: (message: Message) => boolean }): Promise<Message>;
  request<R extends InName>(name: OutName, values: object | unknown[] | undefined, reply: R, options?: { timeout?: number; where?: (message: Message<IncomingMessages[R]>) => boolean }): Promise<Message<IncomingMessages[R]>>;
  structure(name: string, direction?: Direction): { direction: Direction; name: string; id: number; fields: string[]; types: string[] } | null;
  id(name: string, direction?: Direction): number;
  name(id: number, direction?: Direction): string;
  names(): { in: Record<string, number>; out: Record<string, number> };
  parse(name: InName | number, bytes: Uint8Array | number[] | Packet): any;
  plain(value: unknown): unknown;
  Packet: typeof Packet;
}

export interface User {
  index: number;
  id: number;
  name: string;
  kind: "user" | "pet" | "bot";
  figure: string;
  gender: string;
  motto: string;
  group: string | null;
  x: number | null;
  y: number | null;
  z: number | null;
  dir: number | null;
}

export interface Furni {
  id: number;
  wall: boolean;
  typeId: number | null;
  className: string;
  name: string;
  state: number | null;
  ownerId: number | null;
  owner: string;
  x: number | null;
  y: number | null;
  z: number | null;
  dir: number | null;
}

export interface Room {
  id: number;
  isOwner: boolean;
  controllerLevel: number;
  readonly users: User[];
  readonly furni: Furni[];
  readonly wallItems: Furni[];
  user(who: string | number): User | null;
  item(id: number): Furni | null;
}

type GameEvent = "chat" | "shout" | "whisper" | "message" | "userJoin" | "userLeave" | "furniAdd" | "furniMove" | "furniRemove" | "roomEnter" | "roomLeave" | "login" | "connect" | "disconnect";

export interface Game {
  readonly ready: boolean;
  readonly me: { id: number; name: string; figure: string; gender: string; club: number; index?: number; x?: number; y?: number; z?: number; dir?: number } | null;
  readonly room: Room | null;
  on(type: "chat" | "shout" | "whisper" | "message", fn: (event: { type: string; user: User | null; text: string; style: number; message: Message }) => void): Dispose;
  on(type: "userJoin", fn: (event: { user: Partial<User>; message: Message }) => void): Dispose;
  on(type: "userLeave", fn: (event: { user: User | null; index: number; message: Message }) => void): Dispose;
  on(type: GameEvent, fn: (event: any) => void): Dispose;
  say(text: string, style?: number): void;
  shout(text: string, style?: number): void;
  whisper(to: string | User, text: string, style?: number): void;
  walk(x: number, y: number): void;
  sign(number: number): void;
  dance(style?: number): void;
  wave(): void;
  sit(on?: boolean): void;
  move(item: number | Furni, x: number, y: number, dir?: number): void;
  use(item: number | Furni, param?: number): void;
  pickup(item: number | Furni): void;
  goTo(roomId: number): void;
  readonly engine: unknown;
  readonly session: unknown;
}

export interface Ref<T = unknown> {
  get(): T;
  set(value: T): void;
  watch?(fn: (value: T) => void): Dispose;
}

export type State<T extends object> = T & {
  ref<K extends keyof T>(key: K): Ref<T[K]>;
  watch(fn: (key: keyof T, value: unknown) => void): Dispose;
  toJSON(): T;
};

type Content = string | (() => unknown);
type PillKind = "ok" | "warn" | "bad" | "info" | "in" | "out" | "none";
type ExtensionLook = { icon?: string; name?: string; color?: string };
type Watchable = { watch(fn: (...args: any[]) => void): Dispose };
type Node_ = globalThis.Node;
type H = (tag: string, props?: Record<string, any> | null, ...children: any[]) => HTMLElement;
export interface HtmlView {
  readonly isOpen: boolean;
  open(): this;
  close(): this;
  toggle(): this;
  refresh(): void;
  setTitle(text: string): void;
  effect(fn: () => void): () => void;
  text(fn: () => unknown, tag?: string, props?: Record<string, any>): HTMLElement;
  show<E extends HTMLElement>(element: E, fn: () => unknown): E;
  list<T, E extends HTMLElement>(container: E, items: () => T[], key: (item: T) => unknown, render: (item: T) => HTMLElement, update?: (element: HTMLElement, item: T) => void): E;
  rows<T, E extends HTMLElement>(container: E, items: () => T[], options: { height?: number; render: (item: T) => HTMLElement; update?: (element: HTMLElement, item: T) => void; follow?: boolean }): E;
  tabs(pages: Array<{ title: string; content: any; count?: () => number }>, options?: { selected?: number; onChange?: (title: string) => void }): HTMLElement & { select(target: string | number): void };
  dispose(): void;
}
interface Node {
  readonly kind: string;
}
interface TableNode<T> extends Node {
  readonly selected: T | null;
  update(): void;
  scrollToTop(): void;
}
interface TabsNode extends Node {
  select(index: number): void;
}

export interface Window {
  readonly isOpen: boolean;
  open(): this;
  close(): this;
  toggle(): this;
  refresh(): void;
  find(name: string): unknown;
  dispose(): void;
}

type XmlAttributes = Record<string, string | number | boolean>;
export interface Xml {
  node(tag: string, attributes: XmlAttributes, children?: string, variables?: string): string;
  variable(key: string, value: string | number | boolean, type: string): string;
  box(x: number, y: number, width: number, height: number, name: string, children?: string, visible?: boolean, extra?: XmlAttributes): string;
  text(x: number, y: number, width: number, height: number, caption: string, name?: string, options?: { bold?: boolean; wrap?: boolean; align?: string; color?: string; size?: number }): string;
  input(x: number, y: number, width: number, name: string, caption?: string, height?: number): string;
  button(x: number, y: number, width: number, name: string, caption: string, red?: boolean, height?: number, tint?: string | null): string;
  checkbox(x: number, y: number, name: string, caption: string, width?: number): string;
  panel(x: number, y: number, width: number, height: number, children: string, name?: string): string;
  header(width: number, caption: string, y?: number): string;
  tabs(width: number, list: Array<[id: string, caption: string, size: number]>, y?: number): string;
  frame(options: { name: string; caption: string; width: number; height: number; x?: number; y?: number }, children: string): string;
  background(x: number, y: number, width: number, height: number, fill: string, name?: string, children?: string, extra?: XmlAttributes): string;
  container(x: number, y: number, width: number, height: number, name: string, children?: string, extra?: XmlAttributes): string;
  label(x: number, y: number, width: number, height: number, caption: string, name?: string, options?: { tint?: string; style?: string; size?: number; wrap?: boolean; align?: string; etch?: string }): string;
  picture(x: number, y: number, width: number, height: number, name: string): string;
  action(x: number, y: number, width: number, name: string, caption: string, kind?: "" | "red" | "green", height?: number): string;
  field(x: number, y: number, width: number, name: string, hint?: string): string;
  card(x: number, y: number, width: number, height: number, name: string, children?: string): string;
  well(x: number, y: number, width: number, height: number, name: string, children?: string): string;
  banner(width: number): string;
  sidebar(x: number, y: number, width: number, height: number, sections: Array<[id: string, caption: string]>, foot?: string): string;
}

export interface UI {
  window(options: string | { title?: string; width?: number; header?: string; x?: number; y?: number; watch?: Watchable | Watchable[]; refresh?: number; onOpen?: () => void; onClose?: () => void }, build: (ui: UI) => Node | Node[]): Window;
  text(content: Content, options?: { bold?: boolean; size?: number; lines?: number; align?: "left" | "center" | "right"; color?: string | (() => number); width?: number }): Node;
  title(content: Content, options?: { lines?: number; width?: number }): Node;
  button(label: Content, run?: () => unknown, options?: { red?: boolean; green?: boolean; width?: number; height?: number; hidden?: boolean | (() => boolean); disabled?: boolean | (() => boolean) }): Node;
  image(source: string | ExtensionLook | (() => string | ExtensionLook), options?: { size?: number; width?: number; height?: number }): Node;
  pill(content: Content, options?: { kind?: PillKind | (() => PillKind); width?: number; hidden?: boolean | (() => boolean) }): Node;
  card(children: Node | Node[], options?: { onClick?: () => void; fill?: string; edge?: string; padding?: number }): Node;
  list<T>(options: { rows: T[] | (() => T[]); item: (ui: UI, row: T, index: number) => Node | Node[]; key?: (row: T, index: number) => unknown; height?: number; gap?: number; version?: () => unknown; keepScroll?: boolean; itemGap?: number }): Node;
  pages(target: () => string, pages: Record<string, Node | Node[]>): Node;
  markdown(content: Content, options?: { height?: number }): Node;
  input(label: string | null, ref: Ref<string> | Ref<number>, options?: { number?: boolean; width?: number }): Node;
  number(label: string | null, ref: Ref<number>, options?: { min?: number; max?: number; step?: number; width?: number }): Node;
  toggle(label: string, ref: Ref<boolean>, options?: { width?: number }): Node;
  select<T>(label: string | null, ref: Ref<T>, choices: Array<T | [T, string]> | (() => Array<T | [T, string]>), options?: { width?: number }): Node;
  table<T>(options: { columns: Array<string | [string, string, number?, string?] | { key: string; label?: string; width?: number; align?: string }>; rows: T[] | (() => T[]); height?: number; key?: (item: T, index: number) => unknown; format?: (item: T, column: string) => unknown; onSelect?: (item: T) => void; follow?: boolean; selectable?: boolean; width?: number }): TableNode<T>;
  hex(bytes: Uint8Array | (() => Uint8Array), options?: { height?: number }): Node;
  code(content: Content, options?: { height?: number; title?: string; wrap?: number }): Node;
  avatar(figure: Content, options?: { width?: number; height?: number; head?: boolean }): Node;
  row(...children: Node[]): Node;
  column(...children: Node[]): Node;
  section(title: string | null, ...children: Node[]): Node;
  tabs(pages: Record<string, Node | Node[]>, options?: { onChange?: (title: string) => void; headers?: Record<string, string> }): TabsNode;
  space(size?: number): Node;
  separator(): Node;
  command(words: string | string[], run: (rest: string, words: string[]) => void): Dispose;
  menu(caption: string, run: () => void): Dispose;
  shortcut(combo: string, run: (event: KeyboardEvent) => void): Dispose;
  toast(message: string, options?: { title?: string; duration?: number }): void;
  confirm(message: string, options?: { title?: string; yes?: string; no?: string }): Promise<boolean>;
  html(options: string | { title?: string; id?: string; width?: number; height?: number; watch?: Watchable | Watchable[]; onOpen?: () => void; onClose?: () => void }, build: (h: H, view: HtmlView) => Node_ | Node_[]): HtmlView;
  h: H;
  ref<T = unknown>(target: Ref<T> | [object, string] | State<any>, key?: string): Ref<T>;
  build(xml: string): unknown;
  xml: Xml;
  Row: new (data: { key: unknown }, cells: (column: string) => unknown) => unknown;
  tableView(container: unknown, columns: Array<[id: string, caption: string, width: number, align?: string]>, selectable?: boolean): unknown;
  desktop(): unknown | null;
  bitmap(address: string): Promise<unknown>;
  controls(view: unknown | (() => unknown)): {
    find(name: string): any;
    setText(name: string, value: unknown): void;
    show(name: string, visible: boolean): void;
    tint(name: string, hex: string): void;
    valueOf(name: string): string;
    fill(name: string, value: unknown): void;
    check(name: string, value: boolean): void;
    onClick(name: string, run: () => void): void;
    onChange(name: string, run: () => void): void;
    on(name: string, type: string, run: () => void): void;
  };
  markdownBlocks(text: string): { kind: "h1" | "h2" | "p" | "li" | "code"; text: string }[];
  readonly windowManager: unknown;
}

export interface SettingField {
  key: string;
  label?: string;
  default?: unknown;
  type?: "toggle" | "number" | "select" | "text";
  min?: number;
  max?: number;
  step?: number;
  options?: Array<unknown | [unknown, string]>;
}

export interface Extension {
  readonly id: string;
  readonly info: { name?: string; description?: string; version?: string; author?: string; settings?: SettingField[]; [key: string]: unknown };
  readonly images: Record<string, string>;
  readonly active: boolean;
  readonly errors: Array<{ time: string; what: string; message: string; stack: string }>;
  readonly packets: Packets;
  readonly game: Game;
  readonly ui: UI;
  readonly storage: { get<T>(key: string, fallback?: T): T; set(key: string, value: unknown): void; remove(key: string): void; all(): Record<string, unknown>; clear(): void };
  readonly settings: State<Record<string, any>>;
  state<T extends object>(initial: T, options?: { persist?: boolean | string }): State<T>;
  on(type: string, fn: (event: any) => void): Dispose;
  listen(target: EventTarget, type: string, fn: (event: any) => void, options?: AddEventListenerOptions): Dispose;
  setTimeout(fn: () => void, ms: number): Dispose;
  setInterval(fn: () => void, ms: number): Dispose;
  wrap(className: string | Function, method: string, fn: (this: any, next: (...args: any[]) => any, ...args: any[]) => any): Dispose;
  own(dispose: () => void): Dispose;
  guard<F extends (...args: any[]) => any>(fn: F, what?: string): F;
  fail(error: unknown, what?: string): void;
  log(...args: unknown[]): void;
  dispose(): void;
}

interface Tapped {
  readonly name: string;
  readonly id: number;
  readonly bytes: Uint8Array | null;
  readonly connection: unknown;
  blocked: boolean;
  replaced: Uint8Array | null;
  block(): void;
  setBytes(bytes: Uint8Array | number[]): void;
}
export interface TappedIncoming extends Tapped {
  readonly values: any;
  readonly event: unknown;
  readonly reads: Array<[PartKind, unknown]> | null;
  readonly left: Uint8Array | null;
  readonly injected: boolean;
  readonly failed?: boolean;
  readonly repaired?: boolean;
}
export interface TappedOutgoing extends Tapped {
  readonly values: unknown[];
  readonly composer: unknown;
  readonly encrypted: boolean;
}

type Section = "extensions" | "store" | "updates" | "settings";

export interface OC {
  extension(id?: string): Extension;
  readonly packets: Packets;
  readonly game: Game;
  readonly ui: UI;
  Packet: typeof Packet;
  base(): string;
  on(type: string, fn: (event: any) => void): Dispose;
  class(name: string): any;
  wrap(className: string | Function, method: string, fn: (this: any, original: (...args: any[]) => any, ...args: any[]) => any): void;
  get(object: object, field: string): unknown;
  set(object: object, field: string, value: unknown): void;
  ready(work: Promise<unknown> | (() => Promise<unknown>)): void;
  release: { name: string; built: string; script: string; config: Record<string, any>; protocol: object | null };
  readonly session: Record<string, unknown> | null;
  messages(): { events: Record<string, number>; composers: Record<string, number> };
  tap: { incoming(fn: (message: TappedIncoming) => void): Dispose; outgoing(fn: (message: TappedOutgoing) => void): Dispose };
  onMessage(name: string, fn: (parser: any, event: unknown) => void): () => void;
  useProtocol(data: object, from?: string): void;
  onAnyMessage(fn: (message: { name: string; id: number; values: any; event: unknown; bytes: Uint8Array | null; reads: Array<[PartKind, unknown]> | null; left: Uint8Array | null; injected: boolean; blocked: boolean }) => void): Dispose;
  onAnySend(fn: (message: { name: string; id: number; values: unknown[] | null; composer: unknown; sent: unknown; bytes: Uint8Array | null; raw?: boolean }) => void): Dispose;
  send(name: string, ...args: unknown[]): void;
  inject(name: string, values?: Record<string, unknown>): number;
  script(address: string, data?: Record<string, string>): Promise<void>;
  sendRaw(id: number, bytes: Uint8Array): boolean;
  injectRaw(id: number, bytes: Uint8Array): number;
  mapIds(map: { send?: (id: number, connection: unknown, encrypted: boolean) => number | void; receive?: (id: number, connection: unknown) => number | void }): void;
  assets: { override(bundle: string, change: string | ((entries: any[], index: object) => any[] | Promise<any[]>)): void; text(entry: object): string; setText(entry: object, text: string): void };
  extensions: {
    list(): Promise<Array<Record<string, any>>>;
    info(id: string): Extension["info"];
    resolve(source: string, options?: { commit?: string; id?: string }): Promise<Record<string, any>>;
    resolveFiles(files: Iterable<File>): Promise<Record<string, any>>;
    install(source: string | Iterable<File>, options?: { id?: string; commit?: string; store?: boolean | null }): Promise<Record<string, any>>;
    remove(id: string): Promise<{ live: boolean }>;
    enable(id: string, on: boolean): Promise<{ live: boolean }>;
    restart(id: string): Promise<{ live: boolean }>;
    store(): Promise<Array<Record<string, any>>>;
    update(record: Record<string, any>, listed?: Array<Record<string, any>>): Promise<Record<string, any> | null>;
    readme(item: Record<string, any>): Promise<string>;
    setSetting(key: string, value: unknown): void;
    storeAddress(): string;
    defaultStore(): string;
  };
  settings(section?: Section | Capitalize<Section>, id?: string): Promise<void>;
  packetLog: { open(): void };
}

declare global {
  const oc: OC;
}
