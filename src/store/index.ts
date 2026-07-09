import { configureStore } from "@reduxjs/toolkit";
import { auditRefreshMiddleware } from "./middleware/auditRefreshMiddleware";
import auditReducer from "./slices/auditSlice";
import customersReducer from "./slices/customersSlice";
import itemsReducer from "./slices/itemsSlice";
import ordersReducer from "./slices/ordersSlice";
import transportTypesReducer from "./slices/transportTypesSlice";
import uiReducer from "./slices/uiSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      customers: customersReducer,
      transportTypes: transportTypesReducer,
      items: itemsReducer,
      orders: ordersReducer,
      audit: auditReducer,
      ui: uiReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(auditRefreshMiddleware),
    devTools: process.env.NODE_ENV !== "production",
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
