'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setCredentials } from '@/lib/slices/authSlice';
import { fetchPropertyById, updateProperty, clearError } from '@/lib/slices/propertiesSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Navbar from '@/components/Navbar';

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { currentProperty, loading, error } = useAppSelector((state) => state.properties);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const propertyId = params.id as string;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    phone: '',
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  useEffect(() => {
    const checkAuth = () => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (token && storedUser) {
          if (!isAuthenticated) {
            try {
              const userData = JSON.parse(storedUser);
              dispatch(setCredentials({ user: userData, token }));
            } catch (error) {
              router.push('/login');
              return;
            }
          }
          setIsCheckingAuth(false);
        } else {
          router.push('/login');
        }
      }
    };

    checkAuth();
  }, [dispatch, router, isAuthenticated]);

  useEffect(() => {
    // Redirect users with role "user" to home page
    if (isAuthenticated && user && user.role === 'user') {
      router.push('/home');
    }
  }, [isAuthenticated, user, router]);

  useEffect(() => {
    if (isAuthenticated && propertyId) {
      dispatch(fetchPropertyById(propertyId));
    }
  }, [isAuthenticated, propertyId, dispatch]);

  useEffect(() => {
    if (currentProperty) {
      setFormData({
        title: currentProperty.title || '',
        description: currentProperty.description || '',
        price: currentProperty.price?.toString() || '',
        location: currentProperty.location || '',
        phone: currentProperty.phone || '',
      });
    }
    dispatch(clearError());
  }, [currentProperty, dispatch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImageFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // If images are selected, use FormData; otherwise use JSON
    if (imageFiles.length > 0) {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('phone', formData.phone);
      
      // Add image files
      imageFiles.forEach((file) => {
        formDataToSend.append('images', file);
      });

      try {
        await dispatch(updateProperty({ id: propertyId, formData: formDataToSend })).unwrap();
        router.push(`/properties/${propertyId}`);
      } catch (error) {
        console.error('Failed to update property:', error);
      }
    } else {
      // Send JSON for text-only updates
      const propertyData = {
        title: formData.title,
        description: formData.description,
        price: formData.price,
        location: formData.location,
        phone: formData.phone,
      };

      try {
        await dispatch(updateProperty({ id: propertyId, ...propertyData })).unwrap();
        router.push(`/properties/${propertyId}`);
      } catch (error) {
        console.error('Failed to update property:', error);
      }
    }
  };

  if (isCheckingAuth || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-white mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (loading && !currentProperty) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-white mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading property...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !currentProperty) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
            <Link href="/home">
              <Button>Back to Properties</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <Link href={`/properties/${propertyId}`} className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-primary mb-6">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Property
        </Link>

        <div className="max-w-3xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
              Edit Property
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Title *
                </label>
                <Input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="Modern 2 Bedroom Apartment"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  placeholder="Spacious apartment near the city center with parking."
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Location *
                </label>
                <Input
                  id="location"
                  name="location"
                  type="text"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="Addis Ababa, Bole"
                />
              </div>

              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Price *
                </label>
                <Input
                  id="price"
                  name="price"
                  type="text"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  placeholder="25000"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone *
                </label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="0948830885"
                />
              </div>

              <div>
                <label htmlFor="images" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Update Images
                </label>
                <input
                  id="images"
                  name="images"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90"
                />
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Select new image files to replace existing images (optional)
                </p>
                {imageFiles.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Selected files: {imageFiles.length}
                    </p>
                    <ul className="mt-1 text-xs text-gray-500 dark:text-gray-400 list-disc list-inside">
                      {imageFiles.map((file, index) => (
                        <li key={index}>{file.name}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 rounded-md">
                  {error}
                </div>
              )}

              <div className="flex gap-4">
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? 'Updating...' : 'Update Property'}
                </Button>
                <Link href={`/properties/${propertyId}`}>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

