import { configureStore } from '@reduxjs/toolkit';
import activityLogsReducer from '@/features/activityLogs/activityLogsSlice';
import authReducer from '@/features/auth/authSlice';
import productsReducer from '@/features/products/productsSlice';
import rolesReducer from '@/features/roles/rolesSlice';
import salesReducer from '@/features/sales/salesSlice';
import targetsReducer from '@/features/targets/targetsSlice';
import uiReducer from '@/features/ui/uiSlice';
import usersReducer from '@/features/users/usersSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    users: usersReducer,
    products: productsReducer,
    sales: salesReducer,
    targets: targetsReducer,
    roles: rolesReducer,
    activityLogs: activityLogsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
