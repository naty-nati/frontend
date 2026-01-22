'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setCredentials } from '@/lib/slices/authSlice';
import { fetchPropertyById, deleteProperty } from '@/lib/slices/propertiesSlice';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';

export default function PropertyDetailPage() {
  const router = useRouter();
  const params = useParams();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { currentProperty, loading, error } = useAppSelector((state) => state.properties);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const propertyId = params.id as string;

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
    if (isAuthenticated && propertyId) {
      dispatch(fetchPropertyById(propertyId));
    }
  }, [isAuthenticated, propertyId, dispatch]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this property?')) {
      return;
    }

    setIsDeleting(true);
    try {
      await dispatch(deleteProperty(propertyId)).unwrap();
      router.push('/home');
    } catch (error) {
      console.error('Failed to delete property:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(price);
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

  if (loading) {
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

  if (error || !currentProperty) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-600 dark:text-red-400 mb-4">
              {error || 'Property not found'}
            </p>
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
        <Link href="/home" className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-primary mb-6">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Properties
        </Link>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          {/* Image Gallery */}
          <div className="relative h-96 bg-gray-200 dark:bg-gray-700">
            {currentProperty.images && currentProperty.images.length > 0 ? (
              <img
                src={currentProperty.images[0]}
                alt={currentProperty.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
            )}
            {currentProperty.status && (
              <div className="absolute top-4 right-4">
                <span className={`px-3 py-1 text-sm font-semibold rounded ${
                  currentProperty.status === 'for-sale' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                }`}>
                  {currentProperty.status === 'for-sale' ? 'For Sale' : 'For Rent'}
                </span>
              </div>
            )}
          </div>

          <div className="p-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6">
              <div className="mb-4 md:mb-0">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {currentProperty.title}
                </h1>
                <div className="flex items-center text-gray-600 dark:text-gray-400 mb-4">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {currentProperty.location}
                </div>
              </div>
              <div className="flex flex-col items-start md:items-end">
                <p className="text-4xl font-bold text-primary mb-4">
                  {formatPrice(currentProperty.price)}
                </p>
                {user && user.role !== 'user' && (
                  <div className="flex gap-2">
                    <Link href={`/properties/${propertyId}/edit`}>
                      <Button variant="outline">Edit</Button>
                    </Link>
                    <Button 
                      variant="destructive" 
                      onClick={handleDelete}
                      disabled={isDeleting}
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Property Details */}
            {(currentProperty.bedrooms !== undefined || currentProperty.bathrooms !== undefined || currentProperty.area !== undefined) && (
              <div className={`grid gap-6 mb-8 p-6 bg-gray-50 dark:bg-gray-700/50 rounded-lg ${
                [currentProperty.bedrooms, currentProperty.bathrooms, currentProperty.area].filter(v => v !== undefined).length === 1
                  ? 'grid-cols-1'
                  : [currentProperty.bedrooms, currentProperty.bathrooms, currentProperty.area].filter(v => v !== undefined).length === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-3'
              }`}>
                {currentProperty.bedrooms !== undefined && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {currentProperty.bedrooms}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Bedrooms</div>
                  </div>
                )}
                {currentProperty.bathrooms !== undefined && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {currentProperty.bathrooms}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Bathrooms</div>
                  </div>
                )}
                {currentProperty.area !== undefined && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {currentProperty.area} sqft
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Area</div>
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                Description
              </h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                {currentProperty.description}
              </p>
            </div>

            {/* Additional Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentProperty.phone && (
                <div>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Phone</span>
                  <p className="text-gray-900 dark:text-white">{currentProperty.phone}</p>
                </div>
              )}
              {currentProperty.type && (
                <div>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Property Type</span>
                  <p className="text-gray-900 dark:text-white capitalize">{currentProperty.type}</p>
                </div>
              )}
              {currentProperty.status && (
                <div>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Status</span>
                  <p className="text-gray-900 dark:text-white capitalize">
                    {currentProperty.status === 'for-sale' ? 'For Sale' : 'For Rent'}
                  </p>
                </div>
              )}
              {currentProperty.ownerId && typeof currentProperty.ownerId === 'object' && (
                <div>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Owner</span>
                  <p className="text-gray-900 dark:text-white">{currentProperty.ownerId.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{currentProperty.ownerId.email}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

