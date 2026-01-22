import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export interface User {
  _id: string;
  id?: string; // Normalized
  name: string;
  email: string;
  role: 'user' | 'agent' | 'admin';
  createdAt?: string;
  updatedAt?: string;
}

interface UsersState {
  users: User[];
  loading: boolean;
  error: string | null;
}

const initialState: UsersState = {
  users: [],
  loading: false,
  error: null,
};

// Get auth token helper
const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

// Normalize user from API response (convert _id to id)
const normalizeUser = (user: any): User => {
  return {
    ...user,
    id: user._id || user.id,
  };
};

// Fetch all users (admin only)
export const fetchUsers = createAsyncThunk(
  'users/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return rejectWithValue('Not authenticated');
      }

      const response = await fetch('https://propertybackend-q9dk.onrender.com/auth/users', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(errorData.message || 'Failed to fetch users');
      }

      const data = await response.json();
      
      // Handle array response
      if (Array.isArray(data)) {
        return data.map(normalizeUser);
      }
      
      return [];
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

// Update user (admin only)
export const updateUser = createAsyncThunk(
  'users/update',
  async ({ id, ...userData }: Partial<User> & { id: string }, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return rejectWithValue('Not authenticated');
      }

      const response = await fetch(`https://propertybackend-q9dk.onrender.com/auth/users/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(errorData.message || 'Failed to update user');
      }

      const user = await response.json();
      return normalizeUser(user);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

// Delete user (admin only)
export const deleteUser = createAsyncThunk(
  'users/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return rejectWithValue('Not authenticated');
      }

      const response = await fetch(`https://propertybackend-q9dk.onrender.com/auth/users/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(errorData.message || 'Failed to delete user');
      }

      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
        state.error = null;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.loading = false;
        const updatedUser = normalizeUser(action.payload);
        const index = state.users.findIndex((u) => (u.id || u._id) === (updatedUser.id || updatedUser._id));
        if (index !== -1) {
          state.users[index] = updatedUser;
        }
        state.error = null;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.loading = false;
        state.users = state.users.filter((u) => (u.id || u._id) !== action.payload);
        state.error = null;
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = usersSlice.actions;
export default usersSlice.reducer;

