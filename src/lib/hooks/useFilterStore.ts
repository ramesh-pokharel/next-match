import { create } from "zustand";

type FilterState = {
    query: string | null;
    setQuery: (query: string) => void;
};

export const useFilterStore = create<FilterState>(set => ({
    query: null, 
    setQuery: query => set({query}),
}));