import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from '@reduxjs/toolkit';

// Import slices
import authSlice from './slices/authSlice';
import groupSlice from './slices/groupSlice';
import notificationSlice from './slices/notificationSlice';
import uiSlice from './slices/uiSlice';

// Root state interface
export interface RootState {
  auth: ReturnType<typeof authSlice.reducer>;
  groups: ReturnType<typeof groupSlice.reducer>;
  notifications: ReturnType<typeof notificationSlice.reducer>;
  ui: ReturnType<typeof uiSlice.reducer>;
}

// Root reducer
const rootReducer = combineReducers({
  auth: authSlice.reducer,
  groups: groupSlice.reducer,
  notifications: notificationSlice.reducer,
  ui: uiSlice.reducer,
});

// Persist configuration
const persistConfig = {
  key: 'chit-fund-root',
  storage,
  whitelist: ['auth'], // Only persist auth state
  blacklist: ['ui'], // Don't persist UI state
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'persist/PERSIST',
          'persist/REHYDRATE',
          'persist/PAUSE',
          'persist/PURGE',
          'persist/REGISTER',
        ],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

// Export persistor
export const persistor = persistStore(store);

// Export types
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;

// Auth slice actions and selectors
export { authActions } from './slices/authSlice';
export { selectAuth } from './slices/authSlice';

// Group slice actions and selectors
export { groupActions } from './slices/groupSlice';
export { selectGroups } from './slices/groupSlice';

// Notification slice actions and selectors
export { notificationActions } from './slices/notificationSlice';
export { selectNotifications } from './slices/notificationSlice';

// UI slice actions and selectors
export { uiActions } from './slices/uiSlice';
export { selectUI } from './slices/uiSlice';