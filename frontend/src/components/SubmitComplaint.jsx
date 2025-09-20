import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Upload, 
  X, 
  AlertCircle,
  Check,
  Camera
} from 'lucide-react';
import { complaintAPI } from '../services/api';

const SubmitComplaint = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    water_issue_type: '',
    camp_block: ''
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const waterIssueTypes = [
    'No Water Supply',
    'Low Water Pressure',
    'Contaminated Water',
    'Water Leakage',
    'Broken Pipes',
    'Dirty Water',
    'No Hot Water',
    'Other'
  ];

  const campBlocks = [
    'Block A',
    'Block B', 
    'Block C',
    'Block D',
    'Block E',
    'Block F'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        setFormErrors(prev => ({
          ...prev,
          photo: 'Please select a valid image file (JPEG, PNG, GIF)'
        }));
        return;
      }

      // Validate file size (16MB max)
      if (file.size > 16 * 1024 * 1024) {
        setFormErrors(prev => ({
          ...prev,
          photo: 'File size must be less than 16MB'
        }));
        return;
      }

      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
      setFormErrors(prev => ({
        ...prev,
        photo: ''
      }));
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
    setFormErrors(prev => ({
      ...prev,
      photo: ''
    }));
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }
    
    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters';
    }
    
    if (!formData.water_issue_type) {
      errors.water_issue_type = 'Please select a water issue type';
    }
    
    if (!formData.camp_block) {
      errors.camp_block = 'Please select your camp block';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsSubmitting(true);
      
      try {
        const complaintData = {
          ...formData,
          photo: photo
        };
        
        const response = await complaintAPI.submitComplaint(complaintData);
        
        setIsSubmitting(false);
        setSubmitStatus('success');
        
        // Reset form
        setFormData({
          title: '',
          description: '',
          water_issue_type: '',
          camp_block: ''
        });
        setPhoto(null);
        setPhotoPreview(null);
        
        // Reset status after 5 seconds
        setTimeout(() => setSubmitStatus(null), 5000);
        
      } catch (error) {
        setIsSubmitting(false);
        setSubmitStatus('error');
        setFormErrors({ 
          general: error.message || 'Failed to submit complaint. Please try again.' 
        });
        
        // Reset status after 5 seconds
        setTimeout(() => setSubmitStatus(null), 5000);
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-emerald-600 p-6 rounded-t-2xl">
          <h1 className="text-2xl font-bold text-white flex items-center">
            <FileText className="mr-3 h-6 w-6" />
            Submit Water Complaint
          </h1>
          <p className="text-blue-100 mt-2">
            Help us improve water services in your camp
          </p>
        </div>

        {/* Success/Error Messages */}
        {submitStatus === 'success' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-emerald-100 dark:bg-emerald-900/30 border border-emerald-400 text-emerald-700 dark:text-emerald-400 px-4 py-3 m-6 rounded-lg flex items-center"
          >
            <Check className="h-5 w-5 mr-2" />
            <span>Complaint submitted successfully! We'll review it shortly.</span>
          </motion.div>
        )}

        {submitStatus === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-400 px-4 py-3 m-6 rounded-lg flex items-center"
          >
            <AlertCircle className="h-5 w-5 mr-2" />
            <span>{formErrors.general}</span>
          </motion.div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title Field */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Complaint Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                formErrors.title ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Brief description of the issue"
            />
            {formErrors.title && (
              <p className="text-red-500 text-sm mt-1">{formErrors.title}</p>
            )}
          </div>

          {/* Water Issue Type */}
          <div>
            <label htmlFor="water_issue_type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Water Issue Type *
            </label>
            <select
              id="water_issue_type"
              name="water_issue_type"
              value={formData.water_issue_type}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                formErrors.water_issue_type ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Select issue type</option>
              {waterIssueTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            {formErrors.water_issue_type && (
              <p className="text-red-500 text-sm mt-1">{formErrors.water_issue_type}</p>
            )}
          </div>

          {/* Camp Block */}
          <div>
            <label htmlFor="camp_block" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Camp Block *
            </label>
            <select
              id="camp_block"
              name="camp_block"
              value={formData.camp_block}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                formErrors.camp_block ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Select your camp block</option>
              {campBlocks.map(block => (
                <option key={block} value={block}>{block}</option>
              ))}
            </select>
            {formErrors.camp_block && (
              <p className="text-red-500 text-sm mt-1">{formErrors.camp_block}</p>
            )}
          </div>

          {/* Description Field */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Detailed Description *
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                formErrors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Please provide detailed information about the water issue..."
            />
            {formErrors.description && (
              <p className="text-red-500 text-sm mt-1">{formErrors.description}</p>
            )}
          </div>

          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Photo Evidence (Optional)
            </label>
            
            {!photoPreview ? (
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                  id="photo-upload"
                />
                <label htmlFor="photo-upload" className="cursor-pointer">
                  <Camera className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    Click to upload a photo or drag and drop
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-500">
                    PNG, JPG, GIF up to 16MB
                  </p>
                </label>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            
            {formErrors.photo && (
              <p className="text-red-500 text-sm mt-1">{formErrors.photo}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-blue-900 to-emerald-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-blue-800 hover:to-emerald-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Submitting...
              </>
            ) : (
              <>
                <FileText className="mr-2 h-5 w-5" />
                Submit Complaint
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default SubmitComplaint;
