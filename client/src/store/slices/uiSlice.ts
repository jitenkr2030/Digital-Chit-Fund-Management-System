import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { UIState, Breadcrumb, Notification } from '../../types';

const initialState: UIState = {
  sidebarOpen: true,
  theme: 'light',
  loading: {
    global: false,
    components: {},
  },
  modals: {
    createGroup: false,
    inviteMember: false,
    paymentDialog: false,
    payoutDialog: false,
    confirmDialog: false,
    profileDialog: false,
    settingsDialog: false,
  },
  notifications: [],
  language: localStorage.getItem('language') || 'en',
  breadcrumbs: [],
};

// UI slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Sidebar
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },

    // Theme
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
      localStorage.setItem('theme', action.payload);
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
    },

    // Loading States
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.global = action.payload;
    },
    setComponentLoading: (state, action: PayloadAction<{ component: string; loading: boolean }>) => {
      const { component, loading } = action.payload;
      state.loading.components[component] = loading;
    },
    clearAllLoading: (state) => {
      state.loading.global = false;
      state.loading.components = {};
    },

    // Modals
    openModal: (state, action: PayloadAction<string>) => {
      state.modals[action.payload] = true;
    },
    closeModal: (state, action: PayloadAction<string>) => {
      state.modals[action.payload] = false;
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(key => {
        state.modals[key] = false;
      });
    },
    toggleModal: (state, action: PayloadAction<string>) => {
      state.modals[action.payload] = !state.modals[action.payload];
    },

    // Notifications
    addUINotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'createdAt'>>) => {
      const notification: Notification = {
        ...action.payload,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      state.notifications.unshift(notification);
      
      // Keep only last 5 notifications
      if (state.notifications.length > 5) {
        state.notifications = state.notifications.slice(0, 5);
      }
    },
    removeUINotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    clearUINotifications: (state) => {
      state.notifications = [];
    },

    // Language
    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
      localStorage.setItem('language', action.payload);
    },

    // Breadcrumbs
    setBreadcrumbs: (state, action: PayloadAction<Breadcrumb[]>) => {
      state.breadcrumbs = action.payload;
    },
    addBreadcrumb: (state, action: PayloadAction<Breadcrumb>) => {
      state.breadcrumbs.push(action.payload);
    },
    clearBreadcrumbs: (state) => {
      state.breadcrumbs = [];
    },

    // Reset UI State
    resetUIState: (state) => {
      state.loading.global = false;
      state.loading.components = {};
      Object.keys(state.modals).forEach(key => {
        state.modals[key] = false;
      });
      state.notifications = [];
      state.breadcrumbs = [];
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  setTheme,
  toggleTheme,
  setGlobalLoading,
  setComponentLoading,
  clearAllLoading,
  openModal,
  closeModal,
  closeAllModals,
  toggleModal,
  addUINotification,
  removeUINotification,
  clearUINotifications,
  setLanguage,
  setBreadcrumbs,
  addBreadcrumb,
  clearBreadcrumbs,
  resetUIState,
} = uiSlice.actions;

// Selectors
export const selectUI = (state: any): UIState => state.ui;

// Specific selectors
export const selectSidebarOpen = (state: any): boolean => state.ui.sidebarOpen;
export const selectTheme = (state: any): 'light' | 'dark' => state.ui.theme;
export const selectGlobalLoading = (state: any): boolean => state.ui.loading.global;
export const selectComponentLoading = (state: any, component: string): boolean => 
  state.ui.loading.components[component] || false;
export const selectModalOpen = (state: any, modalName: string): boolean => 
  state.ui.modals[modalName] || false;
export const selectUINotifications = (state: any) => state.ui.notifications;
export const selectLanguage = (state: any): string => state.ui.language;
export const selectBreadcrumbs = (state: any) => state.ui.breadcrumbs;

// Thunk action creators
export const uiActions = {
  ...uiSlice.actions,
};

export default uiSlice.reducer;