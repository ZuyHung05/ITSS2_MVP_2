import { Component, computed, signal } from '@angular/core';

const storageKey = 'teampace.sidebarWidth';

@Component({
  selector: 'app-sidebar-resizer',
  standalone: true,
  template: '',
  host: {
    role: 'separator',
    tabindex: '0',
    'aria-label': 'Độ rộng thanh điều hướng',
    'aria-orientation': 'vertical',
    'aria-controls': 'main-navigation',
    title: 'Kéo để đổi độ rộng, nhấp đúp để đặt lại',
    '[attr.aria-valuenow]': 'width()',
    '[attr.aria-valuemin]': 'minimum',
    '[attr.aria-valuemax]': 'maximum()',
    '[class.dragging]': 'drag !== null',
    '(window:resize)': 'onResize()',
    '(pointerdown)': 'start($event)',
    '(pointermove)': 'move($event)',
    '(lostpointercapture)': 'finish($event)',
    '(dblclick)': 'reset()',
    '(keydown)': 'onKey($event)'
  },
  styles: [`
    :host {
      position: sticky;
      top: 0;
      z-index: 10;
      flex: 0 0 16px;
      margin-inline: -8px;
      height: 100dvh;
      display: grid;
      place-items: center;
      cursor: col-resize;
      touch-action: none;
      user-select: none;
    }
    :host::before, :host::after {
      content: '';
      grid-area: 1 / 1;
      border-radius: 6px;
    }
    :host::before { width: 2px; height: 100%; }
    :host::after { width: 6px; height: 54px; background: #9db7cf; }
    :host:is(:hover, :focus-visible, .dragging)::before { background: #91d5ff; }
    :host:is(:hover, :focus-visible, .dragging)::after { background: #108ee9; }
    @media (max-width: 1023px) { :host { display: none; } }
  `]
})
export class SidebarResizerComponent {
  readonly minimum = 300;
  private readonly viewport = signal(window.innerWidth);
  private readonly preferred = signal(Number(localStorage.getItem(storageKey)) || null);
  readonly maximum = computed(() => Math.max(this.minimum, Math.min(520, Math.floor(this.viewport() * .38))));
  readonly width = computed(() => {
    const initial = Math.min(424, Math.max(328, Math.round(this.viewport() * .265)));
    return this.clamp(this.preferred() ?? initial);
  });
  drag: { id: number; startX: number; width: number } | null = null;

  onResize() { this.viewport.set(window.innerWidth); }

  private clamp(value: number) {
    return Math.max(this.minimum, Math.min(Math.round(value), this.maximum()));
  }

  start(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.drag = { id: event.pointerId, startX: event.clientX, width: this.width() };
  }

  move(event: PointerEvent) {
    if (event.pointerId !== this.drag?.id) return;
    this.preferred.set(this.clamp(this.drag.width + event.clientX - this.drag.startX));
  }

  finish(event: PointerEvent) {
    if (event.pointerId !== this.drag?.id) return;
    if (this.drag.width !== this.width()) localStorage.setItem(storageKey, String(this.width()));
    this.drag = null;
  }

  reset() {
    this.preferred.set(null);
    localStorage.removeItem(storageKey);
  }

  onKey(event: KeyboardEvent) {
    const value = this.width();
    const positions: Record<string, number> = {
      ArrowLeft: value - 16, ArrowRight: value + 16, Home: this.minimum, End: this.maximum()
    };
    if (event.key === 'Enter') {
      this.reset();
    } else if (Object.hasOwn(positions, event.key)) {
      this.preferred.set(this.clamp(positions[event.key]));
      localStorage.setItem(storageKey, String(this.width()));
    } else {
      return;
    }
    event.preventDefault();
  }
}
