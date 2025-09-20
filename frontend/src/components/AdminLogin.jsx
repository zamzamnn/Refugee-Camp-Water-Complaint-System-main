import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Shield,
  Check
} from 'lucide-react';
import { authAPI, apiUtils } from '../services/api';

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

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

  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsSubmitting(true);
      
      try {
        const response = await authAPI.login({
          email: formData.email,
          password: formData.password
        });
        
        // Check if user is admin
        if (response.user.role !== 'admin') {
          throw new Error('Access denied. Admin privileges required.');
        }
        
        setIsSubmitting(false);
        setSubmitStatus('success');
        
        // Store auth data
        apiUtils.setAuthData(response.access_token, response.user);
        
        // Redirect to admin dashboard after 1 second
        setTimeout(() => {
          window.location.href = '/admin';
        }, 1000);
        
      } catch (error) {
        setIsSubmitting(false);
        setSubmitStatus('error');
        setFormErrors({ 
          general: error.message || 'Invalid admin credentials. Please try again.' 
        });
        
        // Reset status after 5 seconds
        setTimeout(() => setSubmitStatus(null), 5000);
      }
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-red-50 dark:from-gray-900 dark:to-red-900/20 py-12 px-4">
      <div className="max-w-md w-full">
        {/* Success Message */}
        <AnimatePresence>
          {submitStatus === 'success' && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-emerald-100 dark:bg-emerald-900/30 border border-emerald-400 text-emerald-700 dark:text-emerald-400 px-4 py-3 rounded-lg mb-6 flex items-center"
            >
              <Check className="h-5 w-5 mr-2" />
              <span>Admin login successful! Redirecting to dashboard...</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        <AnimatePresence>
          {submitStatus === 'error' && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg mb-6 flex items-center"
            >
              <AlertCircle className="h-5 w-5 mr-2" />
              <span>{formErrors.general}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-red-900 to-orange-600 p-6 text-center">
            <motion.div variants={itemVariants} className="flex justify-center mb-3">
              <Shield className="h-12 w-12 text-white" />
            </motion.div>
            <motion.h1 
              variants={itemVariants}
              className="text-2xl font-bold text-white"
            >
              Admin Access
            </motion.h1>
            <motion.p 
              variants={itemVariants}
              className="text-red-100 mt-2"
            >
              Sign in to access admin dashboard
            </motion.p>
          </div>

          {/* Admin Credentials Hint */}
          <motion.div 
            variants={itemVariants}
            className="bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 px-4 py-3"
          >
            <p className="text-xs text-red-700 dark:text-red-300 text-center">
              Admin: Use <span className="font-mono">curiosityunlocked0@gmail.com</span> / <span className="font-mono">zamzam123</span>
            </p>
          </motion.div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Email Field */}
            <motion.div variants={itemVariants}>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Admin Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-700 dark:text-white dark:border-gray-600 ${formErrors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                  placeholder="admin@example.com"
                />
              </div>
              {formErrors.email && (
                <p className="mt-1 text-sm text-red-500 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {formErrors.email}
                </p>
              )}
            </motion.div>

            {/* Password Field */}
            <motion.div variants={itemVariants}>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Admin Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-700 dark:text-white dark:border-gray-600 ${formErrors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                  placeholder="Enter admin password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {formErrors.password && (
                <p className="mt-1 text-sm text-red-500 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {formErrors.password}
                </p>
              )}
            </motion.div>

            {/* Submit Button */}
            <motion.button
              variants={itemVariants}
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Signing In...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <span>Access Admin Dashboard</span>
                  <ArrowRight className="ml-2 h-5 w-5" />
                </div>
              )}
            </motion.button>
          </form>

          {/* Footer */}
          <motion.div 
            variants={itemVariants}
            className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 text-center"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Need help? Contact system administrator
            </p>
            <div className="mt-3 space-x-4">
              <a 
                href="/login" 
                className="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400 transition-colors"
              >
                User Login
              </a>
              <span className="text-gray-400">|</span>
              <a 
                href="/signup" 
                className="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400 transition-colors"
              >
                User Registration
              </a>
            </div>
          </motion.div>
        </motion.div>

        {/* Security Note */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800 flex items-start"
        >
          <Shield className="h-5 w-5 text-red-600 dark:text-red-400 mr-3 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-300">
            This is a restricted admin area. Only authorized personnel with valid credentials can access the admin dashboard.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLogin;
