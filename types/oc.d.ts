import type { IncomingMessages, OutgoingMessages } from "./messages";

type Direction = "in" | "out";
type InName = keyof IncomingMessages & string;
type OutName = keyof OutgoingMessages & string;
type Filter<N extends string> = N | number | RegExp | Array<N | number> | ((message: Message) => boolean) | "*";
type PartKind = "i" | "s" | "b" | "u" | "y" | "l" | "f" | "d" | "x";
type Dispose = () => void;
type Waiting<T> = Promise<T> & { cancel(): void };
export type Color = string | number;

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
  waitFor<N extends InName>(direction: "in", filter: N, options?: { timeout?: number; where?: (message: Message<IncomingMessages[N]>) => boolean }): Waiting<Message<IncomingMessages[N]>>;
  waitFor(direction: Direction | "*", filter?: Filter<string>, options?: { timeout?: number; where?: (message: Message) => boolean }): Waiting<Message>;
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
export interface ChatEvent { type: "chat" | "shout" | "whisper"; user: User | null; text: string; style: number; message: Message }
export interface FurniEvent { item: Furni | null; data: unknown; message: Message }
export interface ConnectEvent { address: string }
export interface DisconnectEvent { address: string; code: number; reason: string }

export interface Game {
  readonly ready: boolean;
  readonly me: { id: number; name: string; figure: string; gender: string; club: number; index?: number; x?: number; y?: number; z?: number; dir?: number } | null;
  readonly room: Room | null;
  on(type: "chat" | "shout" | "whisper" | "message", fn: (event: ChatEvent) => void): Dispose;
  on(type: "userJoin", fn: (event: { user: User; message: Message }) => void): Dispose;
  on(type: "userLeave", fn: (event: { user: User | null; index: number; message: Message }) => void): Dispose;
  on(type: "furniAdd" | "furniMove", fn: (event: FurniEvent) => void): Dispose;
  on(type: "furniRemove" | "roomEnter", fn: (event: { id: number; message: Message }) => void): Dispose;
  on(type: "roomLeave", fn: (event: { message: Message }) => void): Dispose;
  on(type: "login", fn: (event: {}) => void): Dispose;
  on(type: "connect", fn: (event: ConnectEvent) => void): Dispose;
  on(type: "disconnect", fn: (event: DisconnectEvent) => void): Dispose;
  on(type: GameEvent | `game:${string}`, fn: (event: any) => void): Dispose;
  watch(fn: () => void): Dispose;
  say(text: string, style?: number): void;
  shout(text: string, style?: number): void;
  whisper(to: string | Pick<User, "name">, text: string, style?: number): void;
  walk(x: number, y: number): boolean;
  sign(number: number): void;
  dance(style?: number): void;
  wave(): void;
  sit(on?: boolean): void;
  move(item: number | Pick<Furni, "id">, x: number, y: number, dir?: number): boolean;
  use(item: number | Pick<Furni, "id">, param?: number): boolean;
  pickup(item: number | (Pick<Furni, "id"> & Partial<Pick<Furni, "wall">>)): boolean;
  goTo(roomId: number): boolean | undefined;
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

export interface List<T = any> extends Iterable<T> {
  readonly length: number;
  readonly version: number;
  push(...items: T[]): number;
  remove(what: T | ((item: T) => boolean)): number;
  update(what: T | ((item: T) => boolean), changes: Partial<T> | ((item: T) => Partial<T>)): number;
  clear(): void;
  find(fn: (item: T) => boolean): T | undefined;
  filter(fn: (item: T) => boolean): T[];
  map<U>(fn: (item: T) => U): U[];
  toArray(): T[];
  toJSON(): T[];
  watch(fn: (list: List<T>) => void): Dispose;
}

type Content = string | (() => unknown);
type PillKind = "ok" | "warn" | "bad" | "info" | "in" | "out" | "none";
type ExtensionLook = { icon?: string; name?: string; color?: string };
type Watchable = { watch(fn: (...args: any[]) => void): Dispose | void };
type Rows<T> = T[] | (() => T[]) | List<T>;
type Toggle = boolean | (() => boolean);
type Common = { width?: number; hidden?: Toggle; disabled?: Toggle };
type Entry = { command?: string | string[]; menu?: boolean | string; shortcut?: string };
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
export interface UiNode {
  readonly kind: string;
  readonly name: string;
}
export interface TableNode<T> extends UiNode {
  readonly selected: T | null;
  update(): void;
  scrollToTop(): void;
}
export interface TabsNode extends UiNode {
  select(index: number): void;
}

export interface UiWindow {
  readonly isOpen: boolean;
  open(): this;
  close(): this;
  toggle(): this;
  refresh(): void;
  find(name: string): any;
  dispose(): void;
}
/** @deprecated use UiWindow */
export type Window = UiWindow;

export interface LayoutWindow {
  readonly isOpen: boolean;
  readonly element: any;
  open(): this;
  close(): this;
  toggle(): this;
  dispose(): void;
  find(name: string): any;
  text(name: string): string | null;
  text(name: string, value: unknown): this;
  value(name: string): string | null;
  value(name: string, value: unknown): this;
  checked(name: string): boolean;
  checked(name: string, on: boolean): this;
  show(name: string, visible?: boolean): this;
  enable(name: string, enabled?: boolean): this;
  color(name: string, color: Color): this;
  on(name: string, type: "click" | "change" | "select" | string, fn: (event: any, element: any) => void): Dispose;
  click(name: string, fn: (event: any, element: any) => void): Dispose;
  bind(name: string, target: Ref<any> | [object, string]): this;
}

export type TableColumn<T> = string | [key: string, label?: string, width?: number, align?: string] | { key?: string; label?: string; value?: string | ((row: T) => unknown); width?: number; align?: string };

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
  window(options: string | ({ title?: string; id?: string | false; width?: number; header?: string; x?: number; y?: number; watch?: Watchable | Watchable[]; refresh?: number; onOpen?: () => void; onClose?: () => void } & Entry), build: (ui: UI) => UiNode | UiNode[]): UiWindow;
  layout(xml: string, options?: { title?: string; x?: number; y?: number; center?: boolean } & Entry): LayoutWindow;
  text(content: Content, options?: { bold?: boolean; size?: number; lines?: number; align?: "left" | "center" | "right"; color?: Color | (() => Color) } & Common): UiNode;
  title(content: Content, options?: { lines?: number; size?: number; color?: Color | (() => Color) } & Common): UiNode;
  button(label: Content, run?: () => unknown, options?: { kind?: "red" | "green"; red?: boolean; green?: boolean; height?: number } & Common): UiNode;
  copy(label: Content, text: Content, options?: { kind?: "red" | "green"; height?: number } & Common): UiNode;
  field(label: Content, content: UiNode | Content, options?: { labelWidth?: number } & Common): UiNode;
  image(source: string | ExtensionLook | (() => string | ExtensionLook), options?: { size?: number; height?: number } & Common): UiNode;
  pill(content: Content, options?: { kind?: PillKind | (() => PillKind) } & Common): UiNode;
  card(children: UiNode | UiNode[], options?: { onClick?: () => void; fill?: Color; edge?: Color; padding?: number; gap?: number } & Common): UiNode;
  list<T>(options: { rows: Rows<T>; item: (ui: UI, row: T, index: number) => UiNode | UiNode[]; key?: (row: T, index: number) => unknown; height?: number; gap?: number; version?: () => unknown; keepScroll?: boolean; itemGap?: number } & Common): UiNode;
  pages(target: () => string, pages: Record<string, UiNode | UiNode[]>, options?: Common): UiNode;
  markdown(content: Content, options?: { height?: number } & Common): UiNode;
  input(label: string | null, ref: Ref<string> | Ref<number>, options?: { number?: boolean } & Common): UiNode;
  number(label: string | null, ref: Ref<number>, options?: { min?: number; max?: number; step?: number } & Common): UiNode;
  toggle(label: string, ref: Ref<boolean>, options?: Common): UiNode;
  select<T>(label: string | null, ref: Ref<T>, choices: Array<T | [T, string]> | (() => Array<T | [T, string]>), options?: Common): UiNode;
  table<T>(options: { columns: Array<TableColumn<T>>; rows: Rows<T>; height?: number; key?: (row: T, index: number) => unknown; selected?: Ref<T | null> | [object, string]; format?: (row: T, key: string) => unknown; onSelect?: (row: T) => void; follow?: boolean; selectable?: boolean } & Common): TableNode<T>;
  hex(bytes: Uint8Array | (() => Uint8Array), options?: { height?: number } & Common): TableNode<unknown>;
  code(content: Content, options?: { height?: number; title?: string; wrap?: number } & Common): TableNode<unknown>;
  avatar(figure: Content, options?: { height?: number; head?: boolean } & Common): UiNode;
  row(...children: UiNode[]): UiNode;
  column(...children: UiNode[]): UiNode;
  section(title: string | null, ...children: UiNode[]): UiNode;
  tabs(pages: Record<string, UiNode | UiNode[]>, options?: { onChange?: (title: string) => void; headers?: Record<string, string> }): TabsNode;
  space(size?: number): UiNode;
  separator(): UiNode;
  command(words: string | string[], run: (rest: string, words: string[]) => void): Dispose;
  menu(caption: string, run: () => void): Dispose;
  shortcut(combo: string, run: (event: KeyboardEvent) => void): Dispose;
  toast(message: string, options?: { title?: string; duration?: number }): void;
  confirm(message: string, options?: { title?: string; yes?: string; no?: string }): Promise<boolean>;
  html(options: string | { title?: string; id?: string; width?: number; height?: number; watch?: Watchable | Watchable[]; onOpen?: () => void; onClose?: () => void }, build: (h: H, view: HtmlView) => globalThis.Node | globalThis.Node[]): HtmlView;
  h: H;
  ref<T = unknown>(target: Ref<T> | [object, string] | State<any>, key?: string): Ref<T>;
  build(xml: string): unknown;
  xml: Xml;
  Row: new (data: { key: unknown }, cells: (column: string) => unknown) => unknown;
  tableView(container: unknown, columns: Array<[id: string, caption: string, width: number, align?: string]>, selectable?: boolean): unknown;
  desktop(): unknown | null;
  styles(type: string): { list: { style: number; intent: string; theme: string }[]; themeOf(style: number): string; convert(theme: string, style: number): number } | null;
  bitmap(address: string): Promise<unknown>;
  controls(view: unknown | (() => unknown)): {
    find(name: string): any;
    setText(name: string, value: unknown): void;
    show(name: string, visible: boolean): void;
    tint(name: string, hex: string | number): void;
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
  readonly info: { name?: string; description?: string; version?: string; author?: string; client?: string; settings?: SettingField[]; [key: string]: unknown };
  readonly images: Record<string, string>;
  readonly layouts: Record<string, string>;
  readonly active: boolean;
  readonly errors: Array<{ time: string; what: string; message: string; stack: string }>;
  readonly packets: Packets;
  readonly game: Game;
  readonly ui: UI;
  readonly storage: { get<T>(key: string, fallback?: T): T; set(key: string, value: unknown): void; remove(key: string): void; all(): Record<string, unknown>; clear(): void };
  readonly settings: State<Record<string, any>>;
  state<T extends object>(initial: T, options?: { persist?: boolean | string; keys?: Array<keyof T & string> }): State<T>;
  list<T = any>(name: string, options?: { persist?: boolean; max?: number }): List<T>;
  mapIds(map: IdMap): Dispose;
  readonly tap: Tap;
  readonly assets: { override(bundle: string, change: BundleChange): Dispose; text(entry: object): string; setText(entry: object, text: string): void };
  on(type: "connect", fn: (event: ConnectEvent) => void): Dispose;
  on(type: "disconnect", fn: (event: DisconnectEvent) => void): Dispose;
  on(type: "extension-started" | "extension-stopped", fn: (event: { id: string }) => void): Dispose;
  on(type: "extension-error", fn: (event: { id: string; what: string; error: unknown }) => void): Dispose;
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
type IdMap = { send?: (id: number, connection: unknown, encrypted: boolean) => number | void; receive?: (id: number, connection: unknown) => number | void };
type BundleChange = string | ((entries: any[], index: object) => any[] | void | Promise<any[] | void>);
type Tap = { incoming(fn: (message: TappedIncoming) => void): Dispose; outgoing(fn: (message: TappedOutgoing) => void): Dispose };

export interface OC {
  extension(id?: string): Extension;
  readonly packets: Packets;
  readonly game: Game;
  readonly ui: UI;
  Packet: typeof Packet;
  base(): string;
  on(type: string, fn: (event: any) => void): Dispose;
  class(name: string): any;
  wrap(className: string | Function, method: string, fn: (this: any, original: (...args: any[]) => any, ...args: any[]) => any): Dispose;
  get(object: object, field: string): unknown;
  set(object: object, field: string, value: unknown): void;
  ready(work: Promise<unknown> | (() => Promise<unknown>)): void;
  login(ticket: string): boolean;
  readonly waiting: boolean;
  texts(): void;
  release: { name: string; built: string; script: string; config: Record<string, any>; protocol: object | null };
  readonly session: Record<string, unknown> | null;
  messages(): { events: Record<string, number>; composers: Record<string, number> };
  tap: Tap;
  onMessage(name: string, fn: (parser: any, event: unknown) => void): () => void;
  useProtocol(data: object, from?: string): void;
  onAnyMessage(fn: (message: { name: string; id: number; values: any; event: unknown; bytes: Uint8Array | null; reads: Array<[PartKind, unknown]> | null; left: Uint8Array | null; injected: boolean; blocked: boolean }) => void): Dispose;
  onAnySend(fn: (message: { name: string; id: number; values: unknown[] | null; composer: unknown; sent: unknown; bytes: Uint8Array | null; raw?: boolean }) => void): Dispose;
  send(name: string, ...args: unknown[]): boolean;
  inject(name: string, values?: Record<string, unknown>): number;
  script(address: string, data?: Record<string, string>): Promise<void>;
  sendRaw(id: number, bytes: Uint8Array): boolean;
  injectRaw(id: number, bytes: Uint8Array): number;
  mapIds(map: IdMap): Dispose;
  assets: { override(bundle: string, change: BundleChange): Dispose; text(entry: object): string; setText(entry: object, text: string): void };
  extensions: {
    list(): Promise<Array<Record<string, any>>>;
    info(id: string): Extension["info"];
    resolve(source: string, options?: { commit?: string; id?: string }): Promise<Record<string, any>>;
    resolveFiles(files: Iterable<File>): Promise<Record<string, any>>;
    install(source: string | Iterable<File>, options?: { id?: string; commit?: string; store?: boolean | null; temporary?: boolean }): Promise<Record<string, any>>;
    remove(id: string): Promise<{ live: boolean }>;
    enable(id: string, on: boolean): Promise<{ live: boolean }>;
    restart(id: string): Promise<{ live: boolean }>;
    store(): Promise<Array<Record<string, any> & { client: string; needs: string }>>;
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
