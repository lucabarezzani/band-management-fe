import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { login as loginRequest, getMe } from '../api/auth';
import { TOKEN_KEY } from '../api/client';

const initialState = {
    token: localStorage.getItem(TOKEN_KEY),
    user: null,
    status: 'idle', // idle | loading | failed
    error: null,
};

const toSerializableError = (e) => ({
    message: e.message,
    fieldErrors: e.fieldErrors ?? {},
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
    try {
        return await getMe();
    } catch (e) {
        return rejectWithValue(toSerializableError(e));
    }
});

export const login = createAsyncThunk('auth/login', async (credentials, { dispatch, rejectWithValue }) => {
    try {
        const { accessToken } = await loginRequest(credentials);
        localStorage.setItem(TOKEN_KEY, accessToken);
        dispatch(tokenReceived(accessToken));
        return await dispatch(fetchMe()).unwrap();
    } catch (e) {
        // e può essere un ApiError (login) o il valore di rejectWithValue (fetchMe)
        localStorage.removeItem(TOKEN_KEY);
        return rejectWithValue(e instanceof Error ? toSerializableError(e) : e);
    }
  },
);

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        tokenReceived(state, action) {
            state.token = action.payload;
        },
        clearAuth() {
            return { token: null, user: null, status: 'idle', error: null };
        },
        clearError(state) {
            return {...state, error: null}
        },
        userUpdated(state, action) {
            state.user = action.payload
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.user = action.payload;
                state.status = 'idle';
            })
            .addCase(login.rejected, (state, action) => {
                state.token = null;
                state.user = null;
                state.status = 'failed';
                state.error = action.payload ?? { message: action.error.message, fieldErrors: {} };
            })
            .addCase(fetchMe.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchMe.fulfilled, (state, action) => {
                state.user = action.payload;
                state.status = 'idle';
            })
            .addCase(fetchMe.rejected, (state, action) => {
            // se era un 401 il client ha già chiamato logout
                state.status = 'failed';
                state.error = action.payload ?? { message: action.error.message, fieldErrors: {} };
            });
    },
});

const { tokenReceived, clearAuth } = authSlice.actions;

export const logout = () => (dispatch) => {
    localStorage.removeItem(TOKEN_KEY);
    dispatch(clearAuth());
};

export const { clearError, userUpdated } = authSlice.actions;
export default authSlice.reducer;