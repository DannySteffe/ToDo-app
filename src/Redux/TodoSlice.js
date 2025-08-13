import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_BASE = "https://689b4538e727e9657f646d36.mockapi.io/fetch";

// Thunks for API calls
export const fetchTasks = createAsyncThunk("todos/fetchTasks", async () => {
  const res = await fetch(API_BASE);
  if (!res.ok) throw new Error("Failed to fetch tasks");
  return res.json();
});

export const addTask = createAsyncThunk("todos/addTask", async (task) => {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: task, completed: false })
  });
  return res.json();
});

export const toggleComplete = createAsyncThunk(
  "todos/toggleComplete",
  async ({ id, currentStatus }) => {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !currentStatus })
    });
    return res.json();
  }
);

export const deleteTask = createAsyncThunk("todos/deleteTask", async (id) => {
  await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  return id;
});

const todoSlice = createSlice({
  name: "todos",
  initialState: {
    tasks: [],
    isLoading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch tasks
      .addCase(fetchTasks.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
      })
      // Add task
      .addCase(addTask.fulfilled, (state, action) => {
        state.tasks.unshift(action.payload);
      })
      // Toggle complete
      .addCase(toggleComplete.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex(t => t.id === action.payload.id);
        if (idx >= 0) state.tasks[idx] = action.payload;
      })
      // Delete task
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter(t => t.id !== action.payload);
      });
  }
});

export default todoSlice.reducer;
