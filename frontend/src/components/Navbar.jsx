import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Droplets,
  X,
  Menu,
  Sun,
  Moon,
  User,
  LogOut
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { apiUtils } from '../services/api';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Handle scroll event for navbar background change
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Toggle dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Check authentication status
  useEffect(() => {
    const checkAuth = () => {
      const auth = apiUtils.isAuthenticated();
      const user = apiUtils.getCurrentUser();
      setIsAuthenticated(auth);
      setCurrentUser(user);
    };

    checkAuth();
    // Check auth status when storage changes
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    apiUtils.logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    window.location.href = '/';
  };

  const navItems = isAuthenticated ? [
    { name: 'Home', href: '/' },
    { name: 'Contact', href: '/contact' },
    { name: 'About', href: '/about' }
  ] : [
    { name: 'Home', href: '/' },
    { name: 'Contact', href: '/contact' },
    { name: 'About', href: '/about' },
    { name: 'Sign Up', href: '/signup' }
  ];

  return (
    <>
      <nav
        className={`fixed w-full z-50 transition-all duration-300 ${isScrolled
            ? 'bg-white dark:bg-gray-900 shadow-md py-2'
            : 'bg-gradient-to-r from-blue-900 to-emerald-600 py-4'
          }`}
      >
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            {/* Logo and Brand */}
            <motion.div
              className="flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <Droplets className="h-8 w-8 text-emerald-400" />
              <span className={`text-xl font-bold ${isScrolled ? 'text-blue-900 dark:text-white' : 'text-white'}`}>
                Water Complaint System
              </span>
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={`font-medium transition-all duration-300 ${isScrolled
                      ? 'text-gray-700 hover:text-emerald-600 dark:text-gray-300 dark:hover:text-emerald-400'
                      : 'text-white hover:text-emerald-200'
                    }`}
                >
                  <motion.span
                    whileHover={{ scale: 1.05 }}
                    className="relative after:content-[''] after:absolute after:w-0 after:h-0.5 after:bg-emerald-500 after:left-0 after:-bottom-1 after:transition-all after:duration-300 hover:after:w-full"
                  >
                    {item.name}
                  </motion.span>
                </NavLink>
              ))}
              <NavLink
                to="/admin-login"
                className={`font-medium transition-all duration-300 ${isScrolled
                    ? 'text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300'
                    : 'text-red-200 hover:text-red-100'
                  }`}
              >
                <motion.span
                  whileHover={{ scale: 1.05 }}
                  className="relative after:content-[''] after:absolute after:w-0 after:h-0.5 after:bg-red-500 after:left-0 after:-bottom-1 after:transition-all after:duration-300 hover:after:w-full"
                >
                  Admin Login
                </motion.span>
              </NavLink>
            </div>

            {/* Right side buttons */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Dark mode toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 rounded-full ${isScrolled
                    ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    : 'bg-white/20 text-white'
                  }`}
                aria-label="Toggle dark mode"
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  {/* User info */}
                  <div className="flex items-center space-x-2 text-white">
                    <User size={16} />
                    <span className="text-sm font-medium">{currentUser?.name || 'User'}</span>
                  </div>

                  {/* Dashboard link */}
                  <NavLink
                    to="/user"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 px-6 rounded-full transition-colors duration-300 shadow-md"
                  >
                    Dashboard
                  </NavLink>

                  {/* Logout button */}
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 text-white hover:text-emerald-200 transition-colors duration-300"
                  >
                    <LogOut size={16} />
                    <span className="text-sm font-medium">Logout</span>
                  </button>
                </div>
              ) : (
                /* CTA Button for non-authenticated users */
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 px-6 rounded-full transition-colors duration-300 shadow-md"
                >
                  Get Started
                </motion.button>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center space-x-2">
              {/* Dark mode toggle for mobile */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 rounded-full ${isScrolled
                    ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    : 'bg-white/20 text-white'
                  }`}
                aria-label="Toggle dark mode"
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              <button
                onClick={toggleMenu}
                className={`p-2 rounded-md ${isScrolled
                    ? 'text-gray-700 dark:text-gray-300'
                    : 'text-white'
                  }`}
                aria-label="Toggle menu"
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/30 md:hidden"
                onClick={() => setIsOpen(false)}
              />

              {/* Menu */}
              <motion.div
                initial={{ opacity: 0, x: 300 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 300 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="fixed top-0 right-0 h-full w-64 bg-white dark:bg-gray-900 shadow-xl md:hidden z-50"
              >
                <div className="flex flex-col h-full">
                  <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center space-x-2">
                      <Droplets className="h-8 w-8 text-emerald-500" />
                      <span className="text-xl font-bold text-blue-900 dark:text-white">
                        Water Complaint System
                      </span>
                    </div>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="p-2 text-gray-500 dark:text-gray-400"
                      aria-label="Close menu"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto py-4">
                    <div className="flex flex-col space-y-2 px-4">
                      {navItems.map((item) => (
                        <NavLink
                          key={item.name}
                          to={item.href}
                          className="py-3 px-4 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors duration-300 font-medium"
                          onClick={() => setIsOpen(false)}
                        >
                          {item.name}
                        </NavLink>
                      ))}
                      <NavLink
                        to="/admin-login"
                        className="py-3 px-4 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-300 font-medium border-l-4 border-red-500"
                        onClick={() => setIsOpen(false)}
                      >
                        Admin Login
                      </NavLink>
                    </div>
                  </div>

                  <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                    {isAuthenticated ? (
                      <div className="space-y-3">
                        <div className="text-center py-2">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Welcome,</p>
                          <p className="font-medium text-gray-900 dark:text-white">{currentUser?.name || 'User'}</p>
                        </div>
                        <NavLink
                          to="/user"
                          className="block w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-6 rounded-full transition-colors duration-300 shadow-md text-center"
                          onClick={() => setIsOpen(false)}
                        >
                          Dashboard
                        </NavLink>
                        <button
                          onClick={() => {
                            handleLogout();
                            setIsOpen(false);
                          }}
                          className="w-full flex items-center justify-center space-x-2 text-red-600 hover:text-red-700 font-medium py-2 px-4 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-300"
                        >
                          <LogOut size={16} />
                          <span>Logout</span>
                        </button>
                      </div>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-6 rounded-full transition-colors duration-300 shadow-md"
                        onClick={() => setIsOpen(false)}
                      >
                        Get Started
                      </motion.button>
                    )}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </nav>

      {/* Add spacing for fixed navbar */}
      <div className="h-16 md:h-20"></div>
    </>
  );
};

export default Navbar;
