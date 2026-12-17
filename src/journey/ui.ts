// The HTML layer of the journey: the welcome chat, the map HUD and the level player.
// The 3D campus sits behind it on the canvas; every action here also works without 3D.
import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import tutor from "./tutor.svg?raw";
import { content } from "../content/index.ts";
import {
  awardedXp, backgrounds, completeLevel, type ThemeSetting, levelState, newJourney, nextLevel, rankFor, scoreLevel, spotlight, targets, totalXp,
  zoneState, type Journey, type Profile
} from "./progress.ts";
import { checkCount, levelScript, type BotStep } from "./script.ts";
import { isActiveAnswer, keyboardAnswerIndex } from "./interaction.ts";
import { nextModalTabIndex } from "./focus.ts";
import { lessonById, zoneOf, zones, type Zone } from "./zones.ts";

const viewKeys: Record<string, ViewAction> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", "+": "in", "=": "in", "-": "out", _: "out", "0": "home"
};

export type MapPick = { kind: "zone"; zoneId: string } | { kind: "level"; lessonId: string };
export type MapLabel = { id: string; x: number; y: number; visible: boolean };

/** What the UI needs from the 3D map. Absent when the device has no WebGL 2 or WebGPU. */
export type MapView = {
  setJourney(journey: Journey): void;
  focusZone(zoneId: string): void;
  setReducedMotion(reduced: boolean): void;
  /** Daytime campus for the light theme, night campus for the dark one. */
  setTheme(theme: "light" | "dark"): void;
  /** One step of the on-screen camera controls; "home" shows the whole campus again. */
  moveView(action: ViewAction): void;
};
export type ViewAction = "in" | "out" | "left" | "right" | "up" | "down" | "home";

type Answer = { wrong: number[]; correct: boolean };
type LevelRun = {
  lessonId: string;
  script: BotStep[];
  shown: number;
  answers: Record<number, Answer>;
  finished: boolean;
  xpDelta?: number;
};

type WelcomeStep = "hello" | "name" | "background" | "target" | "ready";

const TUTOR = "Dex";
const CARD_TAGS: Record<string, string> = { accent: "Key idea", amber: "Watch out", blue: "Try this", red: "Common trap" };
// Gentle, varied nudges after a wrong answer: a tutor, not a buzzer.
const NUDGES = [
  "Close, but not quite. Picture yourself sitting next to the customer: which move helps them most? Have another go.",
  "Good instinct to try, but there's a better move here. Read the options again, slowly.",
  "Not this one, and that's fine: this is exactly how it sticks. One more try!"
];

export class FdeJourney extends LitElement {
  static properties = {
    journey: { state: true }, screen: { state: true }, welcome: { state: true }, map: { state: true }, draft: { state: true },
    selected: { state: true }, run: { state: true }, menuOpen: { state: true }, nameError: { state: true }, storageNotice: { state: true }
  };

  /** Persists the journey. Set by main.ts. */
  save: (journey: Journey) => void = () => {};
  /** Told whenever the screen changes, so the campus can stop drawing behind an open level. */
  onScreen: (screen: FdeJourney["screen"]) => void = () => {};
  map: MapView | null = null;

  journey: Journey = newJourney();
  screen: "welcome" | "map" | "level" = "welcome";
  private welcome: WelcomeStep = "hello";
  private draft: Partial<Profile> = {};
  private nameError = "";
  storageNotice = "";
  private selected = zones[0]!.id;
  private run: LevelRun | null = null;
  private menuOpen = false;
  private returnFocusLesson: string | null = null;
  private focusStage = "";

  private darkQuery = matchMedia("(prefers-color-scheme: dark)");
  private motionQuery = matchMedia("(prefers-reduced-motion: reduce)");

  start(journey: Journey) {
    this.journey = journey;
    this.applyTheme();
    this.applyMotion();
    this.screen = journey.profile ? "map" : "welcome";
    this.selected = nextLevel(journey)?.zone.id ?? zones[0]!.id;
    this.map?.setJourney(journey);
  }

  connectedCallback() {
    super.connectedCallback();
    addEventListener("keydown", this.onKey);
    addEventListener("focusin", this.onFocusIn);
    this.darkQuery.addEventListener("change", this.applyTheme);
    this.motionQuery.addEventListener("change", this.applyMotion);
  }

  /** The theme actually shown: the player's choice, or the device's when they chose "system". */
  get resolvedTheme(): "light" | "dark" {
    const setting = this.journey.settings.theme;
    return setting === "system" ? (this.darkQuery.matches ? "dark" : "light") : setting;
  }

  /** Applies the theme to the page (CSS variables) and to the 3D campus. */
  applyTheme = () => {
    const theme = this.resolvedTheme;
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#1a1438" : "#8fd6ff");
    this.map?.setTheme(theme);
  };

  private setThemeSetting(theme: ThemeSetting) {
    this.commit({ ...this.journey, settings: { ...this.journey.settings, theme } });
    this.applyTheme();
  }

  private themeSwitch() {
    const options: [ThemeSetting, string, string][] = [["light", "☀️", "Light"], ["dark", "🌙", "Dark"], ["system", "💻", "System"]];
    return html`<div class="theme-switch" role="group" aria-label="Theme">
      ${options.map(([id, icon, label]) => html`<button aria-pressed=${this.journey.settings.theme === id ? "true" : "false"}
        title="${label} theme" @click=${() => this.setThemeSetting(id)}><span aria-hidden="true">${icon}</span> ${label}</button>`)}
    </div>`;
  }

  // ---- on-screen camera controls: tap for one step, hold to keep moving ----------------------

  private holdTimer = 0;
  private startHold(event: PointerEvent, action: ViewAction) {
    event.preventDefault();
    this.stopHold();
    this.map?.moveView(action);
    if (action !== "home") this.holdTimer = window.setInterval(() => this.map?.moveView(action), 90);
  }
  private stopHold = () => { clearInterval(this.holdTimer); this.holdTimer = 0; };

  private viewControls() {
    if (!this.map) return nothing;
    const button = (action: ViewAction, icon: string, label: string) => html`<button class="vc ${action}" aria-label=${label} title=${label}
      @pointerdown=${(event: PointerEvent) => this.startHold(event, action)} @pointerup=${this.stopHold} @pointerleave=${this.stopHold}
      @pointercancel=${this.stopHold} @click=${(event: MouseEvent) => { if (event.detail === 0) this.map?.moveView(action); }}
      @contextmenu=${(event: Event) => event.preventDefault()}>${icon}</button>`;
    return html`<div class="view-controls panel" role="group" aria-label="Campus view controls">
      <div class="dpad">
        ${button("up", "▲", "Move up")}${button("left", "◀", "Move left")}${button("home", "⌂", "Show the whole campus")}
        ${button("right", "▶", "Move right")}${button("down", "▼", "Move down")}
      </div>
      <div class="zoom">${button("in", "+", "Zoom in")}${button("out", "−", "Zoom out")}</div>
    </div>`;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    removeEventListener("keydown", this.onKey);
    removeEventListener("focusin", this.onFocusIn);
    this.stopHold();
    this.darkQuery.removeEventListener("change", this.applyTheme);
    this.motionQuery.removeEventListener("change", this.applyMotion);
  }

  // ---- 3D map callbacks -------------------------------------------------------------------

  pick(target: MapPick) {
    if (this.screen !== "map") return;
    if (target.kind === "zone") return this.selectZone(target.zoneId);
    const zone = zoneOf(target.lessonId);
    if (!zone) return;
    this.selectZone(zone.id);
    if (levelState(this.journey, zone, target.lessonId) !== "locked") this.openLevel(target.lessonId);
  }

  /** Moves the floating map labels; called every frame, so it skips Lit and writes styles directly. */
  placeLabels(labels: readonly MapLabel[]) {
    for (const label of labels) {
      const element = this.renderRoot.querySelector<HTMLElement>(`[data-label="${label.id}"]`);
      if (!element) continue;
      element.style.transform = `translate(${label.x}px, ${label.y}px) translate(-50%, -100%)`;
      element.hidden = !label.visible || this.screen !== "map";
    }
  }

  // ---- state changes ----------------------------------------------------------------------

  private commit(journey: Journey) {
    this.journey = journey;
    this.save(journey);
    this.map?.setJourney(journey);
  }

  private selectZone(zoneId: string) {
    this.selected = zoneId;
    this.map?.focusZone(zoneId);
  }

  private openLevel(lessonId: string) {
    const lesson = lessonById.get(lessonId);
    const zone = zoneOf(lessonId);
    if (!lesson || !zone || levelState(this.journey, zone, lessonId) === "locked") return;
    this.run = { lessonId, script: levelScript(lesson), shown: 1, answers: {}, finished: false };
    this.screen = "level";
    this.menuOpen = false;
  }

  private closeLevel() {
    this.returnFocusLesson = this.run?.lessonId ?? null;
    this.run = null;
    this.screen = "map";
  }

  private advance() {
    const run = this.run;
    if (!run || run.finished || this.waitingOnCheck()) return;
    if (run.shown < run.script.length) {
      this.run = { ...run, shown: run.shown + 1 };
      return;
    }
    const checks = checkCount(run.script);
    const firstTry = Object.values(run.answers).filter(answer => answer.correct && answer.wrong.length === 0).length;
    const next = completeLevel(this.journey, run.lessonId, { checks, firstTry });
    this.run = { ...run, finished: true, xpDelta: awardedXp(this.journey, next, run.lessonId) };
    this.commit(next);
  }

  private waitingOnCheck() {
    const run = this.run;
    if (!run) return false;
    const index = run.shown - 1;
    const step = run.script[index];
    return step?.kind === "check" && !run.answers[index]?.correct;
  }

  private answer(index: number, option: number) {
    const run = this.run;
    const step = run?.script[index];
    if (!run || step?.kind !== "check" || !isActiveAnswer(run.shown, run.finished, index, option, step.check.options.length)) return;
    const previous = run.answers[index] ?? { wrong: [], correct: false };
    if (previous.correct || previous.wrong.includes(option)) return;
    const next = option === step.check.answer ? { ...previous, correct: true } : { ...previous, wrong: [...previous.wrong, option] };
    this.run = { ...run, answers: { ...run.answers, [index]: next } };
  }

  private finishWelcome(target: Profile["target"]) {
    const profile: Profile = { name: this.draft.name!, background: this.draft.background!, target };
    this.draft = { ...this.draft, target };
    this.welcome = "ready";
    this.commit({ ...this.journey, profile });
  }

  private submitName(event: Event) {
    event.preventDefault();
    const input = this.renderRoot.querySelector<HTMLInputElement>("#player-name");
    const name = input?.value.trim() ?? "";
    if (!name) { this.nameError = "Please type a name so I know what to call you."; return; }
    if (name.length > 40) { this.nameError = "Please keep it to 40 characters or fewer."; return; }
    this.nameError = "";
    this.draft = { ...this.draft, name };
    this.welcome = "background";
  }

  /** Apply the effective OS/user preference to both DOM and campus, including live OS changes. */
  applyMotion = () => {
    const reduced = this.journey.settings.reducedMotion || this.motionQuery.matches;
    this.toggleAttribute("data-reduced-motion", reduced);
    this.map?.setReducedMotion(reduced);
  };

  private toggleMotion() {
    const reduced = !this.journey.settings.reducedMotion;
    this.commit({ ...this.journey, settings: { ...this.journey.settings, reducedMotion: reduced } });
    this.applyMotion();
  }

  private startOver() {
    if (!confirm("Start over? Your name and every cleared level will be erased.")) return;
    this.draft = {};
    this.welcome = "hello";
    this.menuOpen = false;
    this.commit({ ...newJourney(), settings: this.journey.settings });
    this.screen = "welcome";
    this.selectZone(zones[0]!.id);
  }

  private modal() {
    return this.renderRoot.querySelector<HTMLElement>(".level[role=dialog]");
  }

  private modalTabs(modal: HTMLElement) {
    // Current lesson controls are native buttons and explicitly focusable scroll regions.
    return [...modal.querySelectorAll<HTMLElement>('button, [tabindex]')].filter(el =>
      el.tabIndex >= 0 && !el.matches(":disabled") && !el.closest('[hidden], [inert], [aria-hidden="true"]') &&
      el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible");
  }

  private activeElement() {
    return this.renderRoot instanceof ShadowRoot ? this.renderRoot.activeElement : document.activeElement;
  }

  private containTab(event: KeyboardEvent) {
    const modal = this.modal();
    if (!modal) return;
    const tabs = this.modalTabs(modal), active = this.activeElement();
    const index = tabs.findIndex(el => el === active);
    const preceding = active && modal.contains(active) ? tabs.filter(el =>
      Boolean(el.compareDocumentPosition(active) & Node.DOCUMENT_POSITION_FOLLOWING)).length : 0;
    const next = nextModalTabIndex(tabs.length, index, event.shiftKey, preceding);
    event.preventDefault();
    (next === null ? modal : tabs[next])?.focus();
  }

  private onFocusIn = (event: FocusEvent) => {
    if (this.screen !== "level") return;
    const modal = this.modal();
    if (!modal || event.composedPath().includes(modal)) return;
    (this.modalTabs(modal)[0] ?? modal).focus();
  };

  private onKey = (event: KeyboardEvent) => {
    const target = event.composedPath()[0];
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    if (this.screen === "level" && event.key === "Tab") { this.containTab(event); return; }
    // Escape must work even when the dialog has focused a native button.
    if (this.screen === "level" && event.key === "Escape") { event.preventDefault(); this.closeLevel(); return; }
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || (target instanceof HTMLElement && target.isContentEditable)) return;
    if (this.screen === "map" && this.map && !this.menuOpen) {
      const action = viewKeys[event.key];
      if (action) { event.preventDefault(); this.map.moveView(action); }
      return;
    }
    if (this.screen !== "level" || !this.run) return;
    if (this.run.finished) return;
    if (this.waitingOnCheck()) {
      const step = this.run.script[this.run.shown - 1];
      const option = step?.kind === "check" ? keyboardAnswerIndex(event.key, step.check.options.length) : null;
      if (option !== null) { event.preventDefault(); this.answer(this.run.shown - 1, option); }
    } else if (!(target instanceof HTMLButtonElement) && !(target instanceof HTMLElement && target.matches(".log, .table-wrap")) && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      this.advance();
    }
  };

  updated(changed: PropertyValues<this>) {
    if (changed.has("screen")) this.onScreen(this.screen);
    // Focus only on meaningful transitions, not on theme/settings or unrelated Lit updates.
    const stage = this.screen === "welcome" ? "welcome:" + this.welcome
      : this.screen === "level" ? `level:${this.run?.lessonId}:${this.run?.shown}:${this.run?.finished}:${this.waitingOnCheck()}` : "map";
    const entered = stage !== this.focusStage;
    this.focusStage = stage;
    const active = this.activeElement();
    const modal = this.modal();
    const log = this.renderRoot.querySelector<HTMLElement>(".log");
    if ((entered || (modal && (!active || active.matches(":disabled")))) && log) log.scrollTop = log.scrollHeight;
    if (this.screen === "map" && this.returnFocusLesson) {
      const id = this.returnFocusLesson;
      this.returnFocusLesson = null;
      const button = [...this.renderRoot.querySelectorAll<HTMLButtonElement>("[data-level-id]")].find(item => item.dataset.levelId === id && !item.disabled);
      (button ?? this.renderRoot.querySelector<HTMLElement>("#zone-title"))?.focus();
    } else if (entered) {
      const focus = this.renderRoot.querySelector<HTMLElement>("[data-autofocus]");
      (focus ?? (this.screen === "map" ? this.renderRoot.querySelector<HTMLElement>("#zone-title") : modal))?.focus();
    } else if (modal && (!active || !modal.contains(active) || active.matches(":disabled"))) {
      const answer = modal.querySelector<HTMLButtonElement>(".answer:not([disabled])");
      (answer ?? this.modalTabs(modal)[0] ?? modal).focus();
    }
  }

  // ---- rendering --------------------------------------------------------------------------

  render() {
    return html`
      ${this.labels()}
      ${this.screen === "welcome" ? this.welcomeScreen() : nothing}
      ${this.screen !== "welcome" ? this.hud() : nothing}
      ${this.screen === "level" ? this.levelScreen() : nothing}`;
  }

  private bot(body: TemplateResult | string, extra = "") {
    return html`<div class="msg bot ${extra}"><span class="avatar" aria-hidden="true">${unsafeHTML(tutor)}</span><div class="bubble">${body}</div></div>`;
  }

  private me(text: string) {
    return html`<div class="msg me"><div class="bubble">${text}</div></div>`;
  }

  private storageStatus() {
    return this.storageNotice ? html`<p class="storage-notice" role="status">${this.storageNotice}</p>` : nothing;
  }

  private welcomeScreen() {
    const order: WelcomeStep[] = ["hello", "name", "background", "target", "ready"];
    const at = order.indexOf(this.welcome);
    const reached = (step: WelcomeStep) => at >= order.indexOf(step);
    const { name, background, target } = this.draft;
    const backgroundLabel = backgrounds.find(item => item.id === background)?.label;
    const targetLabel = targets.find(item => item.id === target)?.label;
    const firstZone = zones[0]!;

    return html`<section class="welcome panel" aria-labelledby="welcome-title">
      <header class="welcome-head">
        <div>
          <p class="eyebrow">FDE Campus</p>
          <h1 id="welcome-title">Welcome, future Forward Deployed Engineer</h1>
        </div>
        ${this.themeSwitch()}
      </header>
      <div class="log" role="log" tabindex="0" aria-label="Welcome conversation" aria-live="polite" aria-relevant="additions text">
        ${this.storageStatus()}
        ${this.bot(html`Hi there! I'm <strong>${TUTOR}</strong>, your FDE tutor. 🎓`)}
        ${this.bot("Forward Deployed Engineers sit with real customers, find the real problem and ship software that fixes it. I'll teach you the job one bite-sized lesson at a time, with quick checks along the way.")}
        ${reached("name") ? html`${this.me("Let's begin")}${this.bot("Before we start, what should I call you?")}` : nothing}
        ${reached("background") ? html`${this.me(name!)}${this.bot(html`Lovely to meet you, <strong>${name}</strong>! So I can pitch things at the right level, where are you starting from?`)}` : nothing}
        ${reached("target") ? html`${this.me(backgroundLabel!)}${this.bot("Great. Is there a company's FDE interview you're aiming for? No pressure: \"not decided yet\" is a perfectly good answer.")}` : nothing}
        ${reached("ready") ? html`${this.me(targetLabel!)}${this.bot(html`Perfect, ${name}! Our classroom is the <strong>${firstZone.name}</strong> here on campus:
          ${firstZone.levels.length} short lessons, each ending with a quick check. Clear one and I'll unlock the next. Ready when you are!`)}` : nothing}
      </div>
      <div class="controls">
        ${this.welcome === "hello" ? html`<button class="primary" data-autofocus @click=${() => { this.welcome = "name"; }}>Let's begin</button>` : nothing}
        ${this.welcome === "name" ? html`<form class="name-form" @submit=${this.submitName}>
            <label for="player-name">Your name</label>
            <div class="row">
              <input id="player-name" name="name" autocomplete="nickname" maxlength="40" data-autofocus
                aria-invalid=${this.nameError ? "true" : "false"} aria-describedby="name-error" .value=${name ?? ""}>
              <button class="primary" type="submit">Continue</button>
            </div>
            <p id="name-error" class="error" role="alert">${this.nameError}</p>
          </form>` : nothing}
        ${this.welcome === "background" ? html`<div class="options" role="group" aria-label="Where you are starting from">
            ${backgrounds.map((item, i) => html`<button ?data-autofocus=${i === 0} @click=${() => { this.draft = { ...this.draft, background: item.id }; this.welcome = "target"; }}>
              <strong>${item.label}</strong><span>${item.detail}</span></button>`)}
          </div>` : nothing}
        ${this.welcome === "target" ? html`<div class="options" role="group" aria-label="Target company">
            ${targets.map((item, i) => html`<button ?data-autofocus=${i === 0} @click=${() => this.finishWelcome(item.id)}><strong>${item.label}</strong></button>`)}
          </div>` : nothing}
        ${this.welcome === "ready" ? html`<button class="primary" data-autofocus @click=${() => { this.screen = "map"; this.selectZone(firstZone.id); }}>Open the map</button>` : nothing}
      </div>
    </section>`;
  }

  private labels() {
    const next = spotlight(this.journey, this.selected);
    return html`<div class="labels" aria-hidden="true">
      ${zones.map(zone => {
        const state = zoneState(this.journey, zone);
        return html`<span class="label zone-label ${state}" data-label="zone:${zone.id}" hidden>
          ${state === "cleared" ? "★ " : state === "locked" ? "🔒 " : ""}${zone.name}${state === "soon" ? html`<small>Coming soon</small>` : nothing}</span>`;
      })}
      <span class="label play-label" data-label="play" hidden>${next ? `Play ${next.zone.levels.indexOf(next.lessonId) + 1}!` : ""}</span>
    </div>`;
  }

  private hud() {
    const profile = this.journey.profile;
    const xp = totalXp(this.journey);
    const { current, next } = rankFor(xp);
    const toNext = next ? (xp - current.min) / (next.min - current.min) : 1;
    const zone = zones.find(item => item.id === this.selected) ?? zones[0]!;
    const inert = this.screen === "level";

    return html`<div class="hud" ?inert=${inert} aria-hidden=${inert ? "true" : "false"}>
      <section class="player panel" aria-label="Player">
        <span class="avatar" aria-hidden="true">${unsafeHTML(tutor)}</span>
        <div class="who">
          <strong>${profile?.name}</strong>
          <span>${current.name} · ${xp} XP</span>
          <span class="bar" role="progressbar" aria-label=${next ? `Progress to ${next.name}` : "Top rank reached"}
            aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(toNext * 100)}><span style="width:${toNext * 100}%"></span></span>
        </div>
        <button class="icon" aria-label="Settings" aria-expanded=${this.menuOpen ? "true" : "false"} @click=${() => { this.menuOpen = !this.menuOpen; }}>⚙</button>
        ${this.menuOpen ? html`<div class="menu">
          ${this.themeSwitch()}
          <label><input type="checkbox" .checked=${this.journey.settings.reducedMotion} @change=${() => this.toggleMotion()}> Reduce motion</label>
          <button class="danger" @click=${() => this.startOver()}>Start over</button>
        </div>` : nothing}
      </section>
      ${this.zonePanel(zone)}
      <nav class="zones panel" aria-label="Campus buildings">
        ${zones.map(item => {
          const state = zoneState(this.journey, item);
          return html`<button class="zone-tab ${state}" aria-current=${item.id === zone.id ? "true" : "false"} @click=${() => this.selectZone(item.id)}>
            ${item.name}<small>${state === "cleared" ? "Cleared" : state === "locked" ? "Locked" : state === "soon" ? "Coming soon" : "Open"}</small></button>`;
        })}
      </nav>
      ${this.viewControls()}
    </div>`;
  }

  private zonePanel(zone: Zone) {
    const state = zoneState(this.journey, zone);
    const cleared = zone.levels.filter(id => this.journey.levels[id]).length;
    const playable = zone.levels.find(id => levelState(this.journey, zone, id) === "open");
    const required = zones.find(item => item.id === zone.requires);

    return html`<section class="zone panel" aria-labelledby="zone-title">
      <p class="eyebrow">${zone.topic}</p>
      <h2 id="zone-title" tabindex="-1">${zone.name}</h2>
      <p class="blurb">${zone.blurb}</p>
      ${state === "soon" ? this.bot("We're still fitting out this building. Its lessons arrive in a later update, and I can't wait to teach them!", "small") : nothing}
      ${state === "locked" ? this.bot(`Finish every level in ${required?.name ?? "the earlier buildings"} first, then I'll unlock this one for you.`, "small") : nothing}
      ${state === "open" && playable ? this.bot(playable === zone.levels[0] ? "Tap the glowing pad on the walkway, or the button below, to start your first lesson." : "Welcome back! Your next lesson is waiting on the glowing pad.", "small") : nothing}
      ${state === "cleared" ? this.bot(html`You've finished every lesson here. I'm so proud of you, ${this.journey.profile?.name ?? "friend"}! 🎉`, "small") : nothing}
      ${zone.levels.length ? html`
        ${this.storageStatus()}
        <p class="count">${cleared} of ${zone.levels.length} levels cleared</p>
        ${playable ? html`<button class="primary" @click=${() => this.openLevel(playable)}>
          Play level ${zone.levels.indexOf(playable) + 1}: ${lessonById.get(playable)?.title}</button>` : nothing}
        <ol class="levels">
          ${zone.levels.map((id, i) => {
            const level = levelState(this.journey, zone, id);
            const record = this.journey.levels[id];
            const lesson = lessonById.get(id)!;
            return html`<li><button class="lvl ${level}" data-level-id=${id} ?disabled=${level === "locked"} @click=${() => this.openLevel(id)}
                aria-label="Level ${i + 1}: ${lesson.title}. ${level === "cleared" ? `Cleared with ${record!.stars} of 3 stars` : level === "open" ? "Ready to play" : "Locked"}">
              <span class="num">${i + 1}</span>
              <span class="title">${lesson.title}</span>
              <span class="meta">${level === "cleared" ? this.stars(record!.stars) : level === "locked" ? "🔒" : `${lesson.minutes} min`}</span>
            </button></li>`;
          })}
        </ol>` : nothing}
    </section>`;
  }

  private stars(count: number) {
    return html`<span class="stars" aria-hidden="true">${"★".repeat(count)}<span class="off">${"☆".repeat(3 - count)}</span></span>`;
  }

  private levelScreen() {
    const run = this.run!;
    const lesson = lessonById.get(run.lessonId)!;
    const zone = zoneOf(run.lessonId)!;
    const number = zone.levels.indexOf(run.lessonId) + 1;
    const visible = run.script.slice(0, run.shown);
    const waiting = this.waitingOnCheck();

    return html`<div class="backdrop">
      <section class="level panel" role="dialog" aria-modal="true" aria-labelledby="level-title" tabindex="-1">
        <header>
          <div>
            <p class="eyebrow">${zone.name} · Level ${number} of ${zone.levels.length}</p>
            <h2 id="level-title">${lesson.title}</h2>
          </div>
          <button class="icon close-level" aria-label="Close level" @click=${() => this.closeLevel()}>✕</button>
          <span class="bar wide" role="progressbar" aria-label="Level progress" aria-valuemin="0" aria-valuemax=${run.script.length}
            aria-valuenow=${run.shown}><span style="width:${(run.shown / run.script.length) * 100}%"></span></span>
        </header>
        <div class="log" role="log" tabindex="0" aria-label="Lesson conversation" aria-live="polite" aria-relevant="additions text">
          ${visible.map((step, index) => this.step(step, index))}
          ${run.finished ? this.complete() : nothing}
          ${this.storageStatus()}
        </div>
        <footer class="controls">
          ${run.finished ? this.completeActions(zone)
            : waiting ? html`<p class="hint">Choose an answer to continue.</p>`
            : html`<button class="primary" data-autofocus @click=${() => this.advance()}>
                ${run.shown < run.script.length ? "Continue" : "Finish level"}</button>`}
        </footer>
      </section>
    </div>`;
  }

  private step(step: BotStep, index: number): TemplateResult {
    switch (step.kind) {
      case "say": return index === 0
        ? this.bot(html`<span class="tag">Today's lesson</span> ${step.text}`)
        : this.bot(step.text);
      case "card": return this.bot(html`<div class="card ${step.tone}"><span class="tag">${CARD_TAGS[step.tone] ?? "Note"}</span>
        ${step.title ? html`<strong>${step.title}</strong>` : nothing}<p>${step.text}</p></div>`);
      case "list": return this.bot(html`${step.title ? html`<strong>${step.title}</strong>` : nothing}<ul>${step.items.map(item => html`<li>${item}</li>`)}</ul>`);
      case "steps": return this.bot(html`${step.title ? html`<strong>${step.title}</strong>` : nothing}
        <ol class="steps">${step.items.map(item => html`<li><strong>${item.label}</strong> ${item.text}</li>`)}</ol>`);
      case "timeline": return this.bot(html`<ol class="timeline">${step.items.map(item => html`<li><span class="tag">${item.label}</span><strong>${item.title}</strong> ${item.text}</li>`)}</ol>`);
      case "table": return this.bot(html`<div class="table-wrap" tabindex="0" role="region" aria-label="Lesson table"><table>
        <thead><tr>${step.head.map(cell => html`<th scope="col">${cell}</th>`)}</tr></thead>
        <tbody>${step.rows.map(row => html`<tr>${row.map((cell, i) => i === 0 ? html`<th scope="row">${cell}</th>` : html`<td>${cell}</td>`)}</tr>`)}</tbody>
      </table></div>`);
      case "diagram": return this.bot(this.diagram(step.name));
      case "code": return this.bot(html`<pre class="code" tabindex="0" aria-label=${`${step.lang || "Code"} example`}><code>${step.text}</code></pre>`);
      case "check": return this.check(step, index);
    }
  }

  private diagram(name: "lifecycle" | "pillars") {
    if (name === "lifecycle") return html`<strong>The deployment loop</strong><ol class="chips">
      ${content.lifecycle.map(stage => html`<li><span class="tag">${stage.num}</span><strong>${stage.short}</strong><span>${stage.tagline}</span></li>`)}</ol>`;
    return html`<strong>The five pillars</strong><ol class="chips">
      ${content.pillars.map((pillar, i) => html`<li><span class="tag">${i + 1}</span><strong>${pillar.name}</strong></li>`)}</ol>`;
  }

  private check(step: Extract<BotStep, { kind: "check" }>, index: number) {
    const answer = this.run!.answers[index] ?? { wrong: [], correct: false };
    const live = !answer.correct && index === this.run!.shown - 1;
    const { check } = step;
    return html`${this.bot(html`<div class="card checkpoint" tabindex="-1" ?data-autofocus=${live && answer.wrong.length === 0}>
        <strong>Quick check ✏️</strong><p id="question-${index}">${check.question}</p><p class="hint small">Pick an answer, or press 1–${check.options.length}.</p></div>`)}
      <div class="answers" role="group" aria-label="Answers" aria-describedby="question-${index}">
        ${check.options.map((option, i) => {
          const wrong = answer.wrong.includes(i);
          const right = answer.correct && i === check.answer;
          return html`<button class="answer ${wrong ? "wrong" : ""} ${right ? "right" : ""}" ?disabled=${!live || wrong}
              @click=${() => this.answer(index, i)}>
            <span class="key" aria-hidden="true">${i + 1}</span>${option}${wrong ? html`<span class="sr"> (not this one)</span>` : right ? html`<span class="sr"> (correct)</span>` : nothing}</button>`;
        })}
      </div>
      ${answer.wrong.length && !answer.correct ? this.bot(NUDGES[(answer.wrong.length - 1) % NUDGES.length]!) : nothing}
      ${answer.correct ? this.bot(html`<strong>${answer.wrong.length ? "You got there! 💪" : "Spot on! 🎉"}</strong> Here's why: ${check.explain}`) : nothing}`;
  }

  private complete() {
    const record = this.journey.levels[this.run!.lessonId]!;
    const run = this.run!;
    const firstTry = Object.values(run.answers).filter(answer => answer.correct && answer.wrong.length === 0).length;
    const earned = scoreLevel({ checks: checkCount(run.script), firstTry });
    const name = this.journey.profile?.name ?? "friend";
    const zone = zoneOf(run.lessonId);
    const opened = zone && zoneState(this.journey, zone) === "cleared" ? zones.filter(item => item.requires === zone.id) : [];
    return html`${this.bot(earned.stars === 3 ? `Brilliant work, ${name}! You aced every check.` : `Nice work, ${name}! Every lesson you finish makes the next one easier.`)}
    <div class="done" role="status">
      <h3>Level cleared!</h3>
      <p class="big-stars">${this.stars(earned.stars)}<span class="sr">${earned.stars} of 3 stars earned</span></p>
      <p>${earned.stars === 3 ? "Every check right on the first try." : "Replay any time to earn more stars."}
        ${run.xpDelta ? `+${run.xpDelta} XP` : "No additional XP"} (best level score: ${record.xp} XP)</p>
    </div>
    ${opened.length ? this.bot(html`<strong>New buildings unlocked! 🔓</strong> You've opened ${opened.map(item => item.name).join(", ")}. Pick whichever pillar you want to learn next.`) : nothing}`;
  }

  private completeActions(zone: Zone) {
    const following = zone.levels[zone.levels.indexOf(this.run!.lessonId) + 1];
    const zoneDone = zoneState(this.journey, zone) === "cleared";
    return html`
      ${following && levelState(this.journey, zone, following) !== "locked"
        ? html`<button class="primary" data-autofocus @click=${() => this.openLevel(following)}>Next level</button>` : nothing}
      <button class=${following ? "" : "primary"} ?data-autofocus=${!following} @click=${() => this.closeLevel()}>
        ${zoneDone && !following ? `${zone.name} cleared! Back to map` : "Back to map"}</button>`;
  }

  static styles = css`
    *, *::before, *::after { box-sizing: border-box; }
    :host { position: fixed; inset: 0; pointer-events: none; font-family: var(--font); color: var(--ink); }
    [hidden] { display: none !important; }
    .panel, .labels .label, .backdrop { pointer-events: auto; }
    .panel { background: var(--panel); border: 3px solid var(--panel-edge); border-radius: 22px;
      box-shadow: 0 6px 0 rgb(139 108 240 / 0.28), 0 18px 34px rgb(60 40 120 / 0.25); }
    h1, h2, h3 { margin: 0; line-height: 1.15; color: var(--heading); font-weight: 900; }
    h1 { font-size: clamp(22px, 3vw, 30px); }
    h2 { font-size: 24px; }
    p { margin: 0; }
    .storage-notice { color: var(--ink); background: var(--surface); border: 2px solid var(--line); border-radius: 12px; padding: 8px 10px; font-size: 13px; overflow-wrap: anywhere; }
    .eyebrow { color: var(--eyebrow); font-size: 12px; font-weight: 900; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 4px; }
    button { font: inherit; font-weight: 700; color: var(--ink); background: var(--surface); border: 2px solid var(--line); border-radius: 14px; padding: 10px 16px;
      cursor: pointer; text-align: left; box-shadow: 0 3px 0 var(--line); transition: transform 0.08s, box-shadow 0.08s; }
    button:hover:not(:disabled) { transform: translateY(-1px); border-color: var(--glow); box-shadow: 0 4px 0 var(--glow); }
    button:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 1px 0 var(--line); }
    button:focus-visible, input:focus-visible, .log:focus-visible, .table-wrap:focus-visible, .checkpoint:focus-visible, #zone-title:focus-visible, .level:focus-visible { outline: 3px solid var(--focus-ring); outline-offset: 2px; }
    /* Programmatic modal Tab focus must remain visible even when a UA's focus-visible heuristic differs.
       Pointer-focused modal controls also show the ring; outside the modal the existing heuristic remains. */
    .level:focus, .level :focus { outline: 3px solid var(--focus-ring); outline-offset: 2px; }
    .level .log:focus, .level .table-wrap:focus { outline-offset: -3px; }
    button:disabled { cursor: default; opacity: 0.6; box-shadow: none; }
    button.primary { background: var(--primary-fill); color: var(--primary-ink); border-color: #2e9a20; font-weight: 900;
      box-shadow: 0 4px 0 #2e8a20; }
    button.primary:hover:not(:disabled) { border-color: #2e9a20; box-shadow: 0 5px 0 #2e8a20; }
    button.icon { padding: 6px 10px; line-height: 1; }
    button.danger { color: var(--error-ink); }
    button.close-level { color: var(--ink); background: var(--surface); }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

    /* chat */
    .log { overflow-y: auto; overflow-x: hidden; min-width: 0; display: flex; flex-direction: column; gap: 10px; padding: 4px 2px 8px; }
    .msg { display: flex; gap: 10px; align-items: flex-end; max-width: 92%; animation: pop 0.3s cubic-bezier(.2,1.4,.5,1); }
    .msg.me { align-self: flex-end; }
    .msg.me .bubble { background: #6cc4ff; color: #153a5b; border-color: #2f8ad8; border-radius: 18px 18px 6px 18px; font-weight: 800; }
    .avatar { flex: none; width: 52px; height: 61px; animation: bob 2.6s ease-in-out infinite; }
    .avatar svg { width: 100%; height: 100%; overflow: visible; }
    .bubble { background: var(--surface); border: 2px solid var(--line); border-radius: 18px 18px 18px 6px; padding: 10px 14px; line-height: 1.5; min-width: 0; overflow-wrap: anywhere; }
    /* Wide tables and code scroll inside their bubble instead of stretching the level off a small screen. */
    .bubble ul, .bubble ol { margin: 6px 0 0; padding-left: 20px; }
    .bubble li + li { margin-top: 6px; }
    .msg.small .bubble { font-size: 14px; }
    .card { border-left: 5px solid var(--accent); padding: 8px 10px; border-radius: 10px; background: var(--card-accent); }
    .card p { margin-top: 4px; }
    .card.amber { border-color: #ffb020; background: var(--card-amber); } .card.blue { border-color: #4fb3ff; background: var(--card-blue); } .card.red { border-color: #ff6b6b; background: var(--card-red); }
    .card.checkpoint { border-color: #ffc93c; background: var(--card-check); }
    .card .tag { margin-bottom: 4px; }
    .hint { color: var(--muted); }
    .hint.small { font-size: 13px; margin-top: 6px; }
    .code { margin: 6px 0 0; padding: 10px 12px; border-radius: 12px; background: #1f1a3d; color: #e9e6ff; overflow-x: auto;
      font: 12.5px/1.5 ui-monospace, "SF Mono", Menlo, Consolas, monospace; white-space: pre; max-width: 100%; }
    .timeline, .chips { list-style: none; padding: 0 !important; display: grid; gap: 8px; }
    .chips { grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); margin-top: 8px !important; }
    .chips li { background: var(--soft); border: 2px solid var(--line); border-radius: 12px; padding: 8px; display: grid; gap: 2px; margin: 0 !important; }
    .chips li span:last-child { color: var(--muted); font-size: 13px; }
    .tag { display: inline-block; background: var(--soft); color: var(--soft-ink); border-radius: 999px; padding: 1px 8px; margin-right: 6px; font-size: 12px; font-weight: 900; }
    .table-wrap { overflow-x: auto; margin-top: 4px; }
    table { border-collapse: collapse; font-size: 13px; min-width: 480px; }
    th, td { text-align: left; padding: 6px 8px; border-bottom: 2px solid var(--rule); vertical-align: top; }
    thead th { color: var(--soft-ink); }
    .answers { display: grid; gap: 8px; margin-left: 60px; }
    .answer { display: flex; gap: 10px; align-items: flex-start; font-weight: 600; }
    .answer .key { flex: none; width: 26px; height: 26px; border-radius: 8px; background: var(--soft); color: var(--soft-ink); display: grid; place-items: center; font-size: 13px; font-weight: 900; }
    .answer.wrong { border-color: #ff6b6b; background: var(--card-red); text-decoration: line-through; }
    .answer.right { border-color: #3fb82c; background: var(--card-good); box-shadow: 0 3px 0 #3fb82c; opacity: 1; }
    .controls { display: flex; gap: 10px; flex-wrap: wrap; justify-content: flex-end; align-items: center; padding-top: 12px; border-top: 2px dashed var(--line); }
    @keyframes pop { from { opacity: 0; transform: translateY(8px) scale(0.96); } }
    @keyframes bob { 50% { transform: translateY(-3px); } }
    :host([data-reduced-motion]) .msg, :host([data-reduced-motion]) .avatar { animation: none; }
    :host([data-reduced-motion]) button { transition: none; }
    :host([data-reduced-motion]) button:hover, :host([data-reduced-motion]) button:active { transform: none; }
    @media (prefers-reduced-motion: reduce) { .msg, .avatar { animation: none; } button { transition: none; } button:hover, button:active { transform: none; } }

    /* theme switch */
    .theme-switch { display: flex; gap: 4px; padding: 3px; background: var(--soft); border-radius: 14px; }
    .theme-switch button { padding: 5px 9px; font-size: 13px; box-shadow: none; border-color: transparent; background: transparent; white-space: nowrap; }
    .theme-switch button[aria-pressed="true"] { background: var(--surface); border-color: var(--glow); box-shadow: 0 2px 0 var(--glow); }
    .welcome-head { display: flex; gap: 12px; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; }

    /* welcome */
    .welcome { position: absolute; inset: 50% auto auto 50%; transform: translate(-50%, -50%); width: min(640px, calc(100vw - 24px)); max-height: calc(100vh - 24px);
      display: flex; flex-direction: column; gap: 14px; padding: 22px; }
    .welcome .log { flex: 1 1 auto; min-height: 0; }
    .welcome .controls { flex: none; flex-direction: column; flex-wrap: nowrap; align-items: stretch; }
    .options { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 8px; align-items: start; }
    .options button { display: grid; gap: 2px; align-content: start; }
    .options span { color: var(--muted); font-size: 13px; font-weight: 600; }
    .name-form { display: grid; gap: 6px; font-weight: 800; }
    .name-form .row { display: flex; gap: 8px; }
    input { flex: 1; min-width: 0; font: inherit; color: inherit; background: var(--surface); border: 2px solid var(--line); border-radius: 14px; padding: 10px 12px; }
    .error { color: var(--error-ink); min-height: 1.2em; font-size: 14px; }

    /* map */
    .labels .label { position: absolute; left: 0; top: 0; pointer-events: none; white-space: nowrap; font-weight: 900; font-size: 13px; color: var(--heading);
      background: var(--surface); border: 2px solid var(--line); border-radius: 999px; padding: 4px 12px; display: grid; justify-items: center;
      box-shadow: 0 3px 0 rgb(139 108 240 / 0.3); }
    .zone-label small { font-weight: 700; color: var(--muted); font-size: 11px; }
    .zone-label.cleared { border-color: #ffc93c; }
    .play-label { background: var(--open-fill) !important; border-color: #fff !important; color: var(--open-ink) !important; font-size: 15px !important;
      box-shadow: 0 3px 0 #c0203f !important; }
    .hud { position: absolute; inset: 0; }
    .player { position: absolute; top: 12px; left: 12px; display: flex; gap: 10px; align-items: center; padding: 8px 12px; }
    .who { display: grid; gap: 2px; min-width: 150px; }
    .who strong { color: var(--heading); font-weight: 900; }
    .who span { color: var(--muted); font-size: 13px; font-weight: 700; }
    .bar { display: block; height: 8px; border-radius: 999px; background: var(--soft); overflow: hidden; }
    .bar span { display: block; height: 100%; background: linear-gradient(90deg, #ffd25a, #ff9a1f); border-radius: 999px; }
    .menu { position: absolute; top: calc(100% + 6px); left: 0; display: grid; gap: 8px; padding: 12px; background: var(--panel); border: 3px solid var(--panel-edge);
      border-radius: 16px; box-shadow: 0 10px 24px rgb(60 40 120 / 0.25); font-weight: 700; }
    .zone { position: absolute; top: 12px; right: 12px; width: min(380px, calc(100vw - 24px)); max-height: calc(100vh - 110px); overflow-y: auto;
      padding: 18px; display: grid; gap: 10px; align-content: start; }
    .blurb { color: var(--muted); line-height: 1.5; font-weight: 600; }
    .count { font-size: 14px; color: var(--muted); font-weight: 800; }
    .levels { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; }
    .lvl { width: 100%; display: grid; grid-template-columns: 30px 1fr auto; gap: 10px; align-items: center; padding: 8px 10px; }
    .lvl .num { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--soft); color: var(--soft-ink); font-weight: 900; font-size: 13px; }
    .lvl.open .num { background: var(--open-fill); color: var(--open-ink); }
    .lvl.cleared .num { background: var(--cleared-fill); color: var(--cleared-ink); }
    .lvl .meta { color: var(--muted); font-size: 13px; }
    .stars { color: var(--cleared-text); letter-spacing: 1px; }
    .stars .off { color: inherit; }
    .zones { position: absolute; left: 12px; bottom: 12px; display: flex; gap: 6px; padding: 6px; max-width: calc(100vw - 420px); overflow-x: auto; }
    .view-controls { position: absolute; left: 12px; bottom: 86px; display: flex; gap: 8px; align-items: center; padding: 8px; }
    .dpad { display: grid; grid-template-columns: repeat(3, 38px); grid-template-rows: repeat(3, 38px); gap: 4px;
      grid-template-areas: ". up ." "left home right" ". down ."; }
    .zoom { display: grid; gap: 4px; }
    .vc { width: 38px; height: 38px; padding: 0; display: grid; place-items: center; font-size: 15px; font-weight: 900; color: var(--heading);
      border-radius: 12px; touch-action: none; user-select: none; -webkit-user-select: none; }
    .vc:active { transform: translateY(2px); box-shadow: none; }
    .vc.up { grid-area: up; } .vc.down { grid-area: down; } .vc.left { grid-area: left; } .vc.right { grid-area: right; }
    .vc.home { grid-area: home; font-size: 18px; }
    .zoom .vc { font-size: 22px; }
    .zone-tab { display: grid; padding: 6px 10px; font-size: 13px; font-weight: 900; white-space: nowrap; }
    .zone-tab small { font-weight: 700; color: var(--muted); font-size: 11px; }
    .zone-tab[aria-current="true"] { border-color: #3fb82c; background: var(--card-good); box-shadow: 0 3px 0 #3fb82c; }
    .zone-tab.cleared small { color: var(--cleared-text); }

    /* level */
    .backdrop { position: absolute; inset: 0; background: rgb(60 40 120 / 0.35); display: grid; grid-template-columns: minmax(0, 1fr); place-items: center; padding: 12px; }
    .level.panel { width: min(760px, 100%); height: min(820px, calc(100dvh - 24px)); display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; }
    .level.panel header { flex: none; display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: start; }
    .level.panel header .wide { grid-column: 1 / -1; height: 10px; }
    .level.panel .log { flex: 1; min-height: 0; }
    .level.panel .controls { flex: none; }
    .level.panel header > div { min-width: 0; overflow-wrap: anywhere; }
    .level.panel .done { max-width: 100%; overflow-wrap: anywhere; }
    @media (max-width: 480px) {
      .level.panel { padding: 12px; }
      .answers { margin-left: 0; }
      .welcome { padding: 14px; }
      .name-form .row { flex-wrap: wrap; }
      .name-form input { flex-basis: 120px; }
    }
    .done { align-self: center; text-align: center; display: grid; gap: 6px; padding: 16px 28px; border-radius: 20px; margin-top: 6px;
      background: linear-gradient(var(--done-a), var(--done-b)); border: 3px solid #ffc93c; box-shadow: 0 5px 0 #f0a400; }
    .done h3 { color: var(--cleared-text); font-size: 24px; }
    .big-stars { font-size: 38px; }

    @media (max-width: 820px) {
      .zone { top: auto; bottom: 78px; right: 12px; left: 12px; width: auto; max-height: 44vh; }
      .zones { right: 12px; max-width: none; }
      .view-controls { left: auto; right: 12px; bottom: auto; top: 100px; flex-direction: column; padding: 6px; gap: 6px; }
      .dpad { grid-template-columns: repeat(3, 32px); grid-template-rows: repeat(3, 32px); gap: 3px; }
      .zoom { grid-auto-flow: column; }
      .vc { width: 32px; height: 32px; font-size: 13px; }
      .player .who { min-width: 110px; }
    }
  `;
}

customElements.define("fde-journey", FdeJourney);

declare global {
  interface HTMLElementTagNameMap { "fde-journey": FdeJourney }
}
