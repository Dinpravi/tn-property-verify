import { create } from 'zustand';
import { FilterState, Property } from '../types';

interface PropertyState {
  filters: FilterState;
  savedIds: string[];
  compareList: Property[];
  // Actions
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  addSaved: (id: string) => void;
  removeSaved: (id: string) => void;
  setSavedIds: (ids: string[]) => void;
  addToCompare: (property: Property) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
}

const defaultFilters: FilterState = {};

export const usePropertyStore = create<PropertyState>((set, get) => ({
  filters: defaultFilters,
  savedIds: [],
  compareList: [],

  setFilters: (filters) =>
    set((s) => ({ filters: { ...s.filters, ...filters } })),

  resetFilters: () => set({ filters: defaultFilters }),

  addSaved: (id) =>
    set((s) =>
      s.savedIds.includes(id)
        ? s
        : { savedIds: [...s.savedIds, id] }
    ),

  removeSaved: (id) =>
    set((s) => ({ savedIds: s.savedIds.filter((i) => i !== id) })),

  setSavedIds: (ids) => set({ savedIds: ids }),

  addToCompare: (property) =>
    set((s) => {
      if (s.compareList.length >= 3) return s; // max 3
      if (s.compareList.find((p) => p.id === property.id)) return s;
      return { compareList: [...s.compareList, property] };
    }),

  removeFromCompare: (id) =>
    set((s) => ({
      compareList: s.compareList.filter((p) => p.id !== id),
    })),

  clearCompare: () => set({ compareList: [] }),
}));
