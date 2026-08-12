import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { BidiModule } from '@angular/cdk/bidi';
import { CvStore } from '../core/cv-store.service';
import { I18nService } from '../core/i18n.service';
import { sampleData } from '../core/sample-data';
import { CvData, CvSettings, SectionKey } from '../core/models';
import { CvForm } from './cv-form';
import { CvSheet } from '../preview/cv-sheet';

interface Toast {
  msg: string;
  kind: 'ok' | 'err';
}

/** A4 page height at 96dpi CSS pixels (297mm). */
const PAGE_HEIGHT_PX = (297 / 25.4) * 96;

type ExportFormat = 'pdf' | 'jpg' | 'docx';

@Component({
  selector: 'app-builder-page',
  imports: [CvForm, CvSheet, CdkDropList, CdkDrag, BidiModule],
  templateUrl: './builder-page.html',
  styleUrl: './builder-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BuilderPage {
  readonly store = inject(CvStore);
  readonly i18n = inject(I18nService);

  readonly presetColors = ['#2563eb', '#0f766e', '#7c3aed', '#b91c1c', '#c2410c', '#1f2937'];

  readonly exporting = signal<null | ExportFormat>(null);
  readonly toast = signal<Toast | null>(null);

  /* --- Preview auto-fit scaling --- */
  readonly scale = signal(1);
  readonly sheetHeight = signal(1123);
  private readonly scalerRef = viewChild.required<ElementRef<HTMLElement>>('scaler');
  private readonly sheetWrapRef = viewChild.required<ElementRef<HTMLElement>>('sheetWrap');

  /** Y offsets (unscaled px) where the PDF will move to a new page. */
  readonly pageBreakOffsets = computed(() => {
    const pages = Math.ceil(this.sheetHeight() / PAGE_HEIGHT_PX);
    return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => (i + 1) * PAGE_HEIGHT_PX);
  });

  private toastTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    afterNextRender(() => {
      const scaler = this.scalerRef().nativeElement;
      const wrap = this.sheetWrapRef().nativeElement;
      const fit = () => {
        const available = scaler.clientWidth - 32;
        const sheetWidth = wrap.offsetWidth || 794;
        this.scale.set(Math.min(1, available / sheetWidth));
        this.sheetHeight.set(wrap.offsetHeight);
      };
      const observer = new ResizeObserver(fit);
      observer.observe(scaler);
      observer.observe(wrap);
      fit();
    });
  }

  t(key: string): string {
    return this.i18n.t(key);
  }

  val(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }

  /* --- Section reorder (drag & drop) --- */
  onSectionDrop(event: CdkDragDrop<SectionKey[]>): void {
    const order = [...this.store.settings().sectionOrder];
    moveItemInArray(order, event.previousIndex, event.currentIndex);
    this.store.updateSettings({ sectionOrder: order });
  }

  /* --- Profiles --- */
  newProfile(): void {
    const name = prompt(this.t('profileNamePrompt'), `CV ${this.store.profiles().length + 1}`);
    if (name?.trim()) this.store.addProfile(name.trim());
  }

  duplicateProfile(): void {
    const suggested = `${this.store.activeProfileName()} ${this.t('copySuffix')}`;
    const name = prompt(this.t('profileNamePrompt'), suggested);
    if (name?.trim()) this.store.addProfile(name.trim(), true);
  }

  renameProfile(): void {
    const name = prompt(this.t('profileNamePrompt'), this.store.activeProfileName());
    if (name?.trim()) this.store.renameProfile(name.trim());
  }

  deleteProfile(): void {
    if (this.store.profiles().length <= 1) {
      this.showToast(this.t('cannotDeleteLast'), 'err');
      return;
    }
    if (!confirm(this.t('confirmDeleteProfile'))) return;
    this.store.deleteProfile();
  }

  /* --- Export PDF / JPG / DOCX --- */
  async export(format: ExportFormat): Promise<void> {
    if (this.exporting()) return;
    this.exporting.set(format);
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format, data: this.store.data(), settings: this.store.settings() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const name = (this.store.data().personal.fullName || 'cv').trim().replace(/\s+/g, '-');
      downloadBlob(blob, `${name}.${format}`);
      this.showToast(this.t('exportDone'), 'ok');
    } catch {
      this.showToast(this.t('exportError'), 'err');
    } finally {
      this.exporting.set(null);
    }
  }

  /* --- Header actions --- */
  loadSample(): void {
    if (this.hasContent() && !confirm(this.t('confirmSample'))) return;
    this.store.setAll(sampleData(this.store.settings().direction));
  }

  resetAll(): void {
    if (!confirm(this.t('confirmReset'))) return;
    this.store.reset();
  }

  exportJson(): void {
    const payload = {
      app: 'cv-maker',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: this.store.data(),
      settings: this.store.settings(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'cv-backup.json');
  }

  async importJson(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as {
        data?: CvData;
        settings?: CvSettings;
      };
      if (!parsed.data?.personal) throw new Error('invalid');
      this.store.setAll(parsed.data, parsed.settings);
      this.showToast(this.t('importDone'), 'ok');
    } catch {
      this.showToast(this.t('importError'), 'err');
    }
  }

  private hasContent(): boolean {
    const d = this.store.data();
    return (
      !!d.personal.fullName ||
      d.experience.length > 0 ||
      d.education.length > 0 ||
      d.skills.length > 0
    );
  }

  private showToast(msg: string, kind: Toast['kind']): void {
    clearTimeout(this.toastTimer);
    this.toast.set({ msg, kind });
    this.toastTimer = setTimeout(() => this.toast.set(null), 4000);
  }
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
