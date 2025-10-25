import { useState } from "react";
import { Edit3, User, Mail, Phone, MapPin, Globe, Users, Calendar } from "lucide-react";
import ProfileForm from "../Forms/ProfileForm";

const ProfileDashboard = ({ profile, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async (values) => {
    await onUpdate(values);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <ProfileForm 
        initial={profile} 
        onSubmit={handleSave}
        onCancel={handleCancel}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600 mt-1">Manage your personal information</p>
        </div>
        <button
          onClick={handleEdit}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
        >
          <Edit3 className="w-4 h-4" />
          Edit Profile
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="card p-6 text-center">
            <div className="relative inline-block mb-4">
              <img
                src={profile.avatar_url || "https://via.placeholder.com/150x150/cccccc/666666?text=No+Photo"}
                alt="Profile"
                className="w-32 h-32 rounded-full object-cover border-4 border-gray-200 mx-auto"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/150x150/cccccc/666666?text=No+Photo";
                }}
              />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              {profile.name || "No name set"}
            </h2>
            <p className="text-gray-600 mb-4">
              {profile.role === "OWNER" ? "Property Owner" : "Traveler"}
            </p>
            <div className="flex items-center justify-center gap-1 text-sm text-gray-500">
              <Mail className="w-4 h-4" />
              <span>{profile.email}</span>
            </div>
          </div>
        </div>

        {/* Details Card */}
        <div className="lg:col-span-2">
          <div className="card p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Personal Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Contact Information */}
              <div className="space-y-4">
                <h4 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  Contact
                </h4>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone Number</label>
                    <p className="text-gray-900">
                      {profile.phone || "Not provided"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Location Information */}
              <div className="space-y-4">
                <h4 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Location
                </h4>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-500">City</label>
                    <p className="text-gray-900">
                      {profile.city || "Not provided"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">State/Province</label>
                    <p className="text-gray-900">
                      {profile.state || "Not provided"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Country</label>
                    <p className="text-gray-900">
                      {profile.country || "Not provided"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* About Section */}
            <div className="mt-8">
              <h4 className="text-lg font-medium text-gray-900 flex items-center gap-2 mb-3">
                <User className="w-5 h-5" />
                About
              </h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-900">
                  {profile.about || "No description provided"}
                </p>
              </div>
            </div>

            {/* Languages Section */}
            <div className="mt-6">
              <h4 className="text-lg font-medium text-gray-900 flex items-center gap-2 mb-3">
                <Globe className="w-5 h-5" />
                Languages
              </h4>
              <div className="flex flex-wrap gap-2">
                {profile.languages && profile.languages.length > 0 ? (
                  profile.languages.map((language, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800"
                    >
                      {language}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500">No languages specified</span>
                )}
              </div>
            </div>

            {/* Gender Section */}
            <div className="mt-6">
              <h4 className="text-lg font-medium text-gray-900 flex items-center gap-2 mb-3">
                <Users className="w-5 h-5" />
                Gender
              </h4>
              <p className="text-gray-900">
                {profile.gender || "Not specified"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileDashboard;
