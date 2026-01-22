import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface Owner {
  _id: string;
  name: string;
  email: string;
}

export interface Property {
  id: string; // Normalized from _id
  _id?: string; // Original API field
  title: string;
  description: string;
  price: number;
  location: string;
  phone?: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  type?: 'house' | 'apartment' | 'condo' | 'villa' | 'land';
  status?: 'for-sale' | 'for-rent';
  images?: string[];
  createdAt?: string;
  updatedAt?: string;
  ownerId?: Owner | string;
}

interface PropertiesState {
  properties: Property[];
  currentProperty: Property | null;
  loading: boolean;
  error: string | null;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const initialState: PropertiesState = {
  properties: [],
  currentProperty: null,
  loading: false,
  error: null,
  pagination: undefined,
};

// Get auth token helper
const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

// Normalize property from API response (convert _id to id)
const normalizeProperty = (property: any): Property => {
  return {
    ...property,
    id: property._id || property.id,
  };
};

// Fetch all properties
export const fetchProperties = createAsyncThunk(
  'properties/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const response = await fetch('https://propertybackend-q9dk.onrender.com/properties', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(errorData.message || 'Failed to fetch properties');
      }

      const data = await response.json();
      
      // Handle the API response structure: { properties: [], pagination: {} }
      if (data.properties && Array.isArray(data.properties)) {
        return {
          properties: data.properties.map(normalizeProperty),
          pagination: data.pagination,
        };
      }
      
      // Fallback for array response
      if (Array.isArray(data)) {
        return {
          properties: data.map(normalizeProperty),
          pagination: undefined,
        };
      }
      
      return {
        properties: [],
        pagination: undefined,
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

// Fetch my properties
export const fetchMyProperties = createAsyncThunk(
  'properties/fetchMyProperties',
  async (_, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return rejectWithValue('Not authenticated');
      }

      const response = await fetch('https://propertybackend-q9dk.onrender.com/properties/my-properties', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(errorData.message || 'Failed to fetch my properties');
      }

      const data = await response.json();
      
      // Handle array response directly
      if (Array.isArray(data)) {
        return {
          properties: data.map(normalizeProperty),
        };
      }
      
      return {
        properties: [],
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

// Fetch single property
export const fetchPropertyById = createAsyncThunk(
  'properties/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const response = await fetch(`https://propertybackend-q9dk.onrender.com/properties/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(errorData.message || 'Failed to fetch property');
      }

      const property = await response.json();
      return normalizeProperty(property);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

// Create property
export const createProperty = createAsyncThunk(
  'properties/create',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return rejectWithValue('Not authenticated');
      }

      const response = await fetch('https://propertybackend-q9dk.onrender.com/properties', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type header - browser will set it with boundary for FormData
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(errorData.message || 'Failed to create property');
      }

      const property = await response.json();
      return normalizeProperty(property);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

// Update property
export const updateProperty = createAsyncThunk(
  'properties/update',
  async (payload: { id: string; formData?: FormData } | (Partial<Property> & { id: string }), { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return rejectWithValue('Not authenticated');
      }

      const id = 'id' in payload ? payload.id : '';
      const formData = 'formData' in payload ? payload.formData : undefined;
      const propertyData = 'formData' in payload ? {} : (payload as Partial<Property>);

      // If FormData is provided (for image updates), use it; otherwise use JSON
      const headers: HeadersInit = {
        Authorization: `Bearer ${token}`,
      };

      let body: FormData | string;
      
      if (formData) {
        // FormData - don't set Content-Type, browser will set it with boundary
        body = formData;
      } else {
        // JSON
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(propertyData);
      }

      const response = await fetch(`https://propertybackend-q9dk.onrender.com/properties/${id}`, {
        method: 'PATCH',
        headers,
        body,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(errorData.message || 'Failed to update property');
      }

      const property = await response.json();
      return normalizeProperty(property);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

// Delete property
export const deleteProperty = createAsyncThunk(
  'properties/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      if (!token) {
        return rejectWithValue('Not authenticated');
      }

      // Use _id if available, otherwise use id
      const propertyId = id.includes('_id') ? id : id;
      const response = await fetch(`https://propertybackend-q9dk.onrender.com/properties/${propertyId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(errorData.message || 'Failed to delete property');
      }

      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

const propertiesSlice = createSlice({
  name: 'properties',
  initialState,
  reducers: {
    clearCurrentProperty: (state) => {
      state.currentProperty = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all properties
      .addCase(fetchProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.properties = action.payload.properties;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch my properties
      .addCase(fetchMyProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.properties = action.payload.properties;
        state.error = null;
      })
      .addCase(fetchMyProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch single property
      .addCase(fetchPropertyById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPropertyById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProperty = normalizeProperty(action.payload);
        state.error = null;
      })
      .addCase(fetchPropertyById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create property
      .addCase(createProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProperty.fulfilled, (state, action) => {
        state.loading = false;
        state.properties.unshift(normalizeProperty(action.payload));
        state.error = null;
      })
      .addCase(createProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update property
      .addCase(updateProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProperty.fulfilled, (state, action) => {
        state.loading = false;
        const normalizedProperty = normalizeProperty(action.payload);
        const index = state.properties.findIndex((p) => p.id === normalizedProperty.id);
        if (index !== -1) {
          state.properties[index] = normalizedProperty;
        }
        if (state.currentProperty?.id === normalizedProperty.id) {
          state.currentProperty = normalizedProperty;
        }
        state.error = null;
      })
      .addCase(updateProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Delete property
      .addCase(deleteProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProperty.fulfilled, (state, action) => {
        state.loading = false;
        // action.payload is the id string
        state.properties = state.properties.filter((p) => p.id !== action.payload && p._id !== action.payload);
        if (state.currentProperty?.id === action.payload || state.currentProperty?._id === action.payload) {
          state.currentProperty = null;
        }
        state.error = null;
      })
      .addCase(deleteProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearCurrentProperty, clearError } = propertiesSlice.actions;
export default propertiesSlice.reducer;

