import type { StorefrontId, StorefrontState } from '../types';
import { STOREFRONTS } from '../storefronts';

const KEY_PREFIX = 'certguard_v1_';

export function loadStorefrontState(id: StorefrontId): StorefrontState {
  try {
    const raw = localStorage.getItem(KEY_PREFIX + id);
    if (raw) return JSON.parse(raw) as StorefrontState;
  } catch {
    // ignore storage errors
  }
  return structuredClone(STOREFRONTS[id].defaultState);
}

export function saveStorefrontState(id: StorefrontId, state: StorefrontState) {
  try {
    localStorage.setItem(KEY_PREFIX + id, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function resetStorefrontState(id: StorefrontId): StorefrontState {
  const fresh = structuredClone(STOREFRONTS[id].defaultState);
  saveStorefrontState(id, fresh);
  return fresh;
}
