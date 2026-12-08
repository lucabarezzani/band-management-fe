import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getInstruments } from '../api/instruments';

const initialState = {
    list: [],
    status: 'idle', // idle | loading | failed | succeeded
    error: null,
};

const toSerializableError = (e) => ({
    message: e.message,
    fieldErrors: e.fieldErrors ?? {},
});

export const getAllInstruments = createAsyncThunk('instruments/getAll', async (_, { rejectWithValue }) => {
    try {
       return await getInstruments();
    } catch (e) {
        return rejectWithValue(toSerializableError(e));
    }
});

const instrumentSlice = createSlice({
    name:'instruments',
    initialState,
    reducers:{
        clearError(state) {
            return { ...state, error: null };
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllInstruments.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(getAllInstruments.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.error = null;
                state.list = action.payload
            })
            .addCase(getAllInstruments.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
    }
});

export const { clearError } = instrumentSlice.actions;
export default instrumentSlice.reducer;