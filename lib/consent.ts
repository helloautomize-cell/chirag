"use client";

import { useSyncExternalStore } from "react";

/**
 * Cookie consent store. Persisted in localStorage under `chc_consent`
 * ({a:true|false}); nothing tracking-related loads until `analytics` is true.
 * `ui.open` controls the banner; the footer "Cookie settings" link reopens it
 * in the settings view.
 */

export interface ConsentState {
  /** null = visitor has not chosen yet */
  analytics: boolean | null;
  open: boolean;
  settings: boolean;
}

const KEY = "chc_consent";
const UNSET: ConsentState = { analytics: null, open: false, settings: false };
let state: ConsentState = UNSET;
let hydrated = false;
const listeners = new Set<() => void>();

function readStored(): boolean | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { a?: boolean };
    return parsed.a === true;
  } catch {
    return null;
  }
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const a = readStored();
  state = a === null ? { ...UNSET, open: true } : { analytics: a, open: false, settings: false };
}

function persist(a: boolean) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ v: 1, a }));
  } catch {
    // private mode etc - session-only consent is fine
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export const consent = {
  accept() {
    persist(true);
    state = { analytics: true, open: false, settings: false };
    emit();
  },
  decline() {
    persist(false);
    state = { analytics: false, open: false, settings: false };
    emit();
  },
  save(a: boolean) {
    persist(a);
    state = { analytics: a, open: false, settings: false };
    emit();
  },
  showSettings() {
    state = { analytics: state.analytics, open: true, settings: true };
    emit();
  },
  setSettingsView(settings: boolean) {
    state = { ...state, settings };
    emit();
  },
};

function subscribe(fn: () => void) {
  hydrate();
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function getSnapshot(): ConsentState {
  return state;
}

/** Always the same reference on the server so hydration is stable. */
function getServerSnapshot(): ConsentState {
  return UNSET;
}

export function useConsent(): ConsentState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
