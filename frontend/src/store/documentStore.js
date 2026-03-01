import { create } from 'zustand';
import { getDocuments, deleteDocument as deleteDocApi } from '../services/documentApi';

const useDocumentStore = create((set, get) => ({
  documents: [],
  loading: false,
  error: null,

  fetchDocuments: async () => {
    set({ loading: true, error: null });
    try {
      const docs = await getDocuments();
      set({ documents: docs, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  addDocument: (doc) => {
    set((state) => ({ documents: [doc, ...state.documents] }));
  },

  updateDocument: (docId, updates) => {
    set((state) => ({
      documents: state.documents.map((d) =>
        d.id === docId ? { ...d, ...updates } : d
      ),
    }));
  },

  removeDocument: async (docId) => {
    try {
      await deleteDocApi(docId);
      set((state) => ({
        documents: state.documents.filter((d) => d.id !== docId),
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  getReadyDocuments: () => {
    return get().documents.filter((d) => d.status === 'ready');
  },
}));

export default useDocumentStore;
