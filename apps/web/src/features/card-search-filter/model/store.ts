import { create } from 'zustand'

interface CardFilterState {
  query: string
  listId: string | null
  setQuery: (query: string) => void
  setListId: (listId: string | null) => void
  reset: () => void
}

export const useCardFilterStore = create<CardFilterState>((set) => ({
  query: '',
  listId: null,
  setQuery: (query) => set({ query }),
  setListId: (listId) => set({ listId }),
  reset: () => set({ query: '', listId: null }),
}))
