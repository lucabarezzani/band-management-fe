import {configureStore} from "@reduxjs/toolkit"
import authReducer from "./authSlice"
import instrumentsReducer from "./instrumentsSlice"

const store = configureStore({
    reducer: {
        auth: authReducer,
        instruments: instrumentsReducer,
    }
})

export default store;