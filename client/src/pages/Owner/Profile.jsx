import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { uploadImage } from '../../lib/upload';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/auth';

const countries = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },
  { code: 'JP', name: 'Japan' },
  { code: 'IN', name: 'India' },
  { code: 'BR', name: 'Brazil' },
  { code: 'MX', name: 'Mexico' },
  { code: 'CN', name: 'China' },
  { code: 'RU', name: 'Russia' },
  { code: 'ZA', name: 'South Africa' }
];

const states = {
  'US': ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'],
  'CA': ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'],
  'GB': ['England', 'Scotland', 'Wales', 'Northern Ireland'],
  'AU': ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT']
};

const propertyTypes = [
  'Apartment', 'House', 'Condo', 'Villa', 'Cottage', 'Cabin', 
  'Loft', 'Studio', 'Townhouse', 'Penthouse', 'Guesthouse', 'Other'
];

const amenities = [
  'WiFi', 'Kitchen', 'Parking', 'Pool', 'Gym', 'Hot Tub', 'Fireplace',
  'Air Conditioning', 'Heating', 'TV', 'Washing Machine', 'Dryer',
  'Dishwasher', 'Microwave', 'Refrigerator', 'Coffee Maker', 'Balcony',
  'Garden', 'Patio', 'BBQ Grill', 'Security System', 'Elevator'
];

const languages = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 
  'Russian', 'Chinese', 'Japanese', 'Korean', 'Arabic', 'Hindi', 
  'Dutch', 'Swedish', 'Norwegian', 'Danish', 'Finnish', 'Polish',
  'Czech', 'Hungarian', 'Greek', 'Turkish', 'Hebrew', 'Thai',
  'Vietnamese', 'Indonesian', 'Malay', 'Tagalog', 'Swahili', 'Other'
];

const genders = ['Male', 'Female', 'Non-binary', 'Prefer not to say', 'Other'];

export default function OwnerProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const queryClient = useQueryClient();
  const { user, setUser } = useAuth();
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLe26A6Xzwon34hjO0OqyJDH13rQdkKQAwdg&s";
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };

  // Fetch profile data
  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['owner-profile'],
    queryFn: async () => {
      const response = await api.get('/api/owner/profile');
      return response.data;
    }
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (profileData) => {
      const response = await api.put('/api/owner/profile', profileData);
      return response.data;
    },
    onSuccess: async (updatedProfile) => {
      queryClient.invalidateQueries(['owner-profile']);
      // Update auth context with new profile data
      if (setUser && updatedProfile) {
        const updatedUser = { ...(user || {}), ...updatedProfile };
        setUser(updatedUser);
      }
      toast.success('Profile updated successfully!');
      setIsEditing(false);
      setSelectedFile(null);
      setPreviewUrl(null);
    },
    onError: (error) => {
      toast.error('Failed to update profile');
      console.error('Profile update error:', error);
    }
  });

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);

    const profileData = {
      name: formData.get('name'),
      phone: formData.get('phone') || null,
      about: formData.get('about') || null,
      city: formData.get('city') || null,
      state: formData.get('state') || null,
      country: formData.get('country') || null,
      languages: formData.getAll('languages') || [],
      gender: formData.get('gender') || null
    };

    // If a new avatar file is selected, upload it first
    try {
      if (selectedFile) {
        const { url } = await uploadImage(selectedFile);
        if (url) profileData.avatar_url = url;
      }
    } catch (e) {
      console.warn('Avatar upload failed, saving other profile fields', e);
    }

    // Handle empty strings - convert to null for optional fields, keep empty arrays
    Object.keys(profileData).forEach(key => {
      if (profileData[key] === '') {
        if (key === 'languages') {
          profileData[key] = []; // Keep empty array for languages
        } else {
          profileData[key] = null; // Set to null for other optional fields
        }
      }
    });

    updateProfileMutation.mutate(profileData);
  };

  if (isLoading) return <div className="flex justify-center items-center min-h-screen">Loading profile...</div>;
  if (error) return <div className="flex justify-center items-center min-h-screen">Error loading profile: {error.message}</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-semibold text-gray-900 mb-2">Host Profile</h1>
            <p className="text-gray-600">Manage your hosting business and property information</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Picture Section */}
            <div className="lg:col-span-1">
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Picture</h3>
                
                <div className="flex flex-col items-center">
                  <div className="relative mb-4">
                    <img
                      src={previewUrl || resolveImageUrl(profile?.avatar_url)}
                      alt="Profile"
                      className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                    {isEditing && (
                      <label className="absolute bottom-0 right-0 bg-blue-500 text-white rounded-full p-2 cursor-pointer hover:bg-blue-600 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  
                  {isEditing && (
                    <p className="text-sm text-gray-500 text-center">
                      Click the camera icon to upload a new photo
                    </p>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="card p-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <Link
                    to="/owner/properties/new"
                    className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </div>
                    <span className="font-medium text-gray-900">Add Property</span>
                  </Link>
                  
                  <Link
                    to="/owner/properties"
                    className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                      </svg>
                    </div>
                    <span className="font-medium text-gray-900">My Properties</span>
                  </Link>
                  
                  <Link
                    to="/owner/dashboard"
                    className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <span className="font-medium text-gray-900">Bookings</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Profile Information */}
            <div className="lg:col-span-2">
              <div className="card p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Host Information</h3>
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="btn-primary"
                    >
                      Edit Profile
                    </button>
                  ) : (
                    <div className="flex gap-3">
                      <button
                        onClick={() => setIsEditing(false)}
                        className="btn-secondary"
                      >
                        Cancel
                      </button>
                      <button
                        form="profile-form"
                        type="submit"
                        disabled={updateProfileMutation.isPending}
                        className="btn-primary"
                      >
                        {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <form id="profile-form" onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="name"
                          defaultValue={profile?.name || ''}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          defaultValue={profile?.phone || ''}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>

                    {/* About Section */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        About Your Hosting
                      </label>
                      <textarea
                        name="about"
                        rows={4}
                        defaultValue={profile?.about || ''}
                        placeholder="Tell guests about your hosting style and what makes your properties special..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    {/* Location */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          City
                        </label>
                        <input
                          type="text"
                          name="city"
                          defaultValue={profile?.city || ''}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Country
                        </label>
                        <select
                          name="country"
                          defaultValue={profile?.country || ''}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Select Country</option>
                          {countries.map(country => (
                            <option key={country.code} value={country.code}>
                              {country.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          State/Province
                        </label>
                        <select
                          name="state"
                          defaultValue={profile?.state || ''}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Select State</option>
                          {profile?.country && states[profile.country]?.map(state => (
                            <option key={state} value={state}>
                              {state}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Languages */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Languages I Speak
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {languages.map(language => (
                          <label key={language} className="flex items-center">
                            <input
                              type="checkbox"
                              name="languages"
                              value={language}
                              defaultChecked={profile?.languages?.includes(language) || false}
                              className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">{language}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Gender
                      </label>
                      <select
                        name="gender"
                        defaultValue={profile?.gender || ''}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select Gender</option>
                        {genders.map(gender => (
                          <option key={gender} value={gender}>
                            {gender}
                          </option>
                        ))}
                      </select>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6">
                    {/* Display Profile Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Name</label>
                        <p className="text-lg text-gray-900">{profile?.name || 'Not provided'}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                        <p className="text-lg text-gray-900">{profile?.email || 'Not provided'}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
                        <p className="text-lg text-gray-900">{profile?.phone || 'Not provided'}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Location</label>
                        <p className="text-lg text-gray-900">
                          {[profile?.city, profile?.state, profile?.country].filter(Boolean).join(', ') || 'Not provided'}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Languages</label>
                        <p className="text-lg text-gray-900">
                          {profile?.languages?.length > 0 ? profile.languages.join(', ') : 'Not specified'}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Gender</label>
                        <p className="text-lg text-gray-900">{profile?.gender || 'Not specified'}</p>
                      </div>
                    </div>

                    {profile?.about && (
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">About Your Hosting</label>
                        <p className="text-lg text-gray-900">{profile.about}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}