import { Injectable, computed, effect, signal } from '@angular/core';
import {
  CvData,
  CvProfile,
  CvSettings,
  ListSectionKey,
  PersonalInfo,
  defaultSettings,
  emptyCvData,
  newId,
  newListItem,
} from './models';

const PROFILES_KEY = 'cvmaker.profiles.v1';
// Pre-profiles storage keys (v1.0) — migrated on first load, then removed.
const LEGACY_DATA_KEY = 'cvmaker.data.v1';
const LEGACY_SETTINGS_KEY = 'cvmaker.settings.v1';

interface ProfilesState {
  activeId: string;
  profiles: CvProfile[];
}

function normalizeData(data: Partial<CvData> | undefined): CvData {
  return { ...emptyCvData(), ...(data ?? {}) };
}

function normalizeSettings(settings: Partial<CvSettings> | undefined): CvSettings {
  return { ...defaultSettings(), ...(settings ?? {}) };
}

function newProfile(name: string, data?: CvData, settings?: CvSettings): CvProfile {
  return {
    id: newId(),
    name,
    updatedAt: new Date().toISOString(),
    data: normalizeData(data),
    settings: normalizeSettings(settings),
  };
}

function loadState(defaultName: string): ProfilesState {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProfilesState;
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const profiles = parsed.profiles.map((p) => ({
          ...p,
          data: normalizeData(p.data),
          settings: normalizeSettings(p.settings),
        }));
        const activeId = profiles.some((p) => p.id === parsed.activeId)
          ? parsed.activeId
          : profiles[0].id;
        return { activeId, profiles };
      }
    }

    // Migrate from the single-CV storage format.
    const legacyData = localStorage.getItem(LEGACY_DATA_KEY);
    const legacySettings = localStorage.getItem(LEGACY_SETTINGS_KEY);
    const profile = newProfile(
      defaultName,
      legacyData ? (JSON.parse(legacyData) as CvData) : undefined,
      legacySettings ? (JSON.parse(legacySettings) as CvSettings) : undefined
    );
    localStorage.removeItem(LEGACY_DATA_KEY);
    localStorage.removeItem(LEGACY_SETTINGS_KEY);
    return { activeId: profile.id, profiles: [profile] };
  } catch {
    const profile = newProfile(defaultName);
    return { activeId: profile.id, profiles: [profile] };
  }
}

function save(state: ProfilesState): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(state));
  } catch {
    // Quota exceeded — the app keeps working, just without persistence.
  }
}

@Injectable({ providedIn: 'root' })
export class CvStore {
  readonly data: ReturnType<typeof signal<CvData>>;
  readonly settings: ReturnType<typeof signal<CvSettings>>;

  private readonly profileList = signal<CvProfile[]>([]);
  private readonly activeId = signal('');

  /** Lightweight list for the profile switcher UI. */
  readonly profiles = computed(() =>
    this.profileList().map((p) => ({ id: p.id, name: p.name }))
  );
  readonly activeProfileId = computed(() => this.activeId());
  readonly activeProfileName = computed(
    () => this.profileList().find((p) => p.id === this.activeId())?.name ?? ''
  );

  constructor() {
    const state = loadState('CV 1');
    this.profileList.set(state.profiles);
    this.activeId.set(state.activeId);
    const active = state.profiles.find((p) => p.id === state.activeId)!;
    this.data = signal<CvData>(active.data);
    this.settings = signal<CvSettings>(active.settings);

    effect(() => {
      const activeId = this.activeId();
      const data = this.data();
      const settings = this.settings();
      const profiles = this.profileList().map((p) =>
        p.id === activeId ? { ...p, data, settings, updatedAt: new Date().toISOString() } : p
      );
      save({ activeId, profiles });
    });
  }

  /* ------------------------- Profiles ------------------------- */

  switchProfile(id: string): void {
    if (id === this.activeId()) return;
    const target = this.profileList().find((p) => p.id === id);
    if (!target) return;
    this.snapshotActive();
    this.activeId.set(id);
    this.data.set(target.data);
    this.settings.set(target.settings);
  }

  addProfile(name: string, duplicateCurrent = false): void {
    const profile = duplicateCurrent
      ? newProfile(name, this.data(), this.settings())
      : newProfile(name, undefined, { ...defaultSettings(), direction: this.settings().direction });
    this.snapshotActive();
    this.profileList.update((list) => [...list, profile]);
    this.activeId.set(profile.id);
    this.data.set(profile.data);
    this.settings.set(profile.settings);
  }

  renameProfile(name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    this.profileList.update((list) =>
      list.map((p) => (p.id === this.activeId() ? { ...p, name: trimmed } : p))
    );
  }

  /** Deletes the active profile. Returns false if it is the last one. */
  deleteProfile(): boolean {
    const list = this.profileList();
    if (list.length <= 1) return false;
    const remaining = list.filter((p) => p.id !== this.activeId());
    const next = remaining[0];
    this.profileList.set(remaining);
    this.activeId.set(next.id);
    this.data.set(next.data);
    this.settings.set(next.settings);
    return true;
  }

  private snapshotActive(): void {
    const activeId = this.activeId();
    const data = this.data();
    const settings = this.settings();
    this.profileList.update((list) =>
      list.map((p) => (p.id === activeId ? { ...p, data, settings } : p))
    );
  }

  /* ------------------------- CV data ------------------------- */

  updatePersonal(patch: Partial<PersonalInfo>): void {
    this.data.update((d) => ({ ...d, personal: { ...d.personal, ...patch } }));
  }

  updateSettings(patch: Partial<CvSettings>): void {
    this.settings.update((s) => ({ ...s, ...patch }));
  }

  addItem(section: ListSectionKey): void {
    this.data.update((d) => ({ ...d, [section]: [...d[section], newListItem(section)] }));
  }

  updateItem(section: ListSectionKey, id: string, patch: object): void {
    this.data.update((d) => ({
      ...d,
      [section]: d[section].map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  removeItem(section: ListSectionKey, id: string): void {
    this.data.update((d) => ({
      ...d,
      [section]: d[section].filter((item) => item.id !== id),
    }));
  }

  moveItem(section: ListSectionKey, id: string, delta: -1 | 1): void {
    this.data.update((d) => {
      const list = [...d[section]];
      const index = list.findIndex((item) => item.id === id);
      const target = index + delta;
      if (index < 0 || target < 0 || target >= list.length) return d;
      const [item] = list.splice(index, 1);
      list.splice(target, 0, item);
      return { ...d, [section]: list };
    });
  }

  setAll(data: CvData, settings?: CvSettings): void {
    this.data.set(normalizeData(data));
    if (settings) this.settings.set(normalizeSettings(settings));
  }

  reset(): void {
    this.data.set(emptyCvData());
  }
}
