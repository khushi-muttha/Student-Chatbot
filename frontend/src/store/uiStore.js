import { create } from 'zustand';

const useUiStore = create((set) => ({
  sidebarOpen: true,
  selectedDocumentIds: [],

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  setSelectedDocumentIds: (ids) => set({ selectedDocumentIds: ids }),
  toggleDocumentSelection: (docId) =>
    set((state) => ({
      selectedDocumentIds: state.selectedDocumentIds.includes(docId)
        ? state.selectedDocumentIds.filter((id) => id !== docId)
        : [...state.selectedDocumentIds, docId],
    })),
}));

export default useUiStore;
