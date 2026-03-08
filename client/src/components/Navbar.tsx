import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, X, User, AlertTriangle, LogOut, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import AuthModal from '@/components/auth/AuthModal';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';


const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const openAuthModal = () => {
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <>
      <nav className="bg-background/80 backdrop-blur-md border-b border-border shadow-sm fixed w-full z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link to="/" className="flex items-center">
                  <Heart className="h-8 w-8 text-crimson-600" />
                  <span className="ml-2 text-xl font-bold text-crimson-700">LifeShare</span>
                </Link>
              </div>
            </div>

            {/* Desktop menu */}
            <div className="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-1 border-emerald-500">
              {[
                { path: '/', label: 'Home' },
                { path: '/donate', label: 'Donate' },
                { path: '/centers', label: 'Find Centers' },
                { path: '/eligibility', label: 'Eligibility' },
                { path: '/about', label: 'About' },
                { path: '/camps', label: 'Camps' },
                { path: '/seekers', label: 'Seekers' },
              ].map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={cn(
                      "px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 relative group",
                      isActive ? "text-crimson-600" : "text-foreground/80 hover:text-crimson-600 hover:bg-muted/50"
                    )}
                  >
                    {link.label}
                    {/* Animated Underline */}
                    <span className={cn(
                      "absolute bottom-0 left-0 w-full h-[2px] bg-crimson-600 transform origin-left transition-transform duration-300",
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    )}></span>
                  </Link>
                );
              })}

              <Link to="/emergency" className="ml-2 text-white bg-crimson-600 hover:bg-crimson-700 active:scale-95 transition-all px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1 shadow-sm hover:shadow-md">
                <AlertTriangle className="h-4 w-4" /> SOS
              </Link>

              {isAuthenticated ? (
                <div className="flex items-center space-x-2">
                  <Link
                    to="/profile"
                    className="flex items-center gap-1.5 text-sm font-medium text-foreground/80 hover:text-crimson-600 px-3 py-1.5 rounded-md hover:bg-muted transition-colors"
                  >
                    <User className="h-4 w-4" />
                    {user?.name?.split(' ')[0] || 'Profile'}
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={logout}
                    className="text-foreground/80 hover:text-crimson-600"
                    title="Log out"
                  >
                    <LogOut className="h-5 w-5" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="default"
                  className="bg-crimson-600 hover:bg-crimson-700 ml-4"
                  onClick={openAuthModal}
                >
                  Login / Register
                </Button>
              )}

              {/* Dark mode toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                className="text-foreground/80 hover:text-crimson-600 ml-1"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center sm:hidden gap-2">
              {/* Dark mode toggle on mobile */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                className="text-foreground/80"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              <button
                type="button"
                className="inline-flex items-center justify-center p-2 rounded-md text-foreground/80 hover:text-crimson-600 hover:bg-muted focus:outline-none"
                onClick={toggleMenu}
              >
                {isOpen ? (
                  <X className="block h-6 w-6" aria-hidden="true" />
                ) : (
                  <Menu className="block h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <div className={cn(
          "sm:hidden bg-background/95 backdrop-blur-md border-b shadow-lg transition-all duration-300 absolute w-full",
          isOpen ? "block opacity-100 translate-y-0" : "hidden opacity-0 -translate-y-2 pointer-events-none"
        )}>
          <div className="px-2 pt-2 pb-3 space-y-1">
            {[
              { path: '/', label: 'Home' },
              { path: '/donate', label: 'Donate' },
              { path: '/centers', label: 'Find Centers' },
              { path: '/eligibility', label: 'Eligibility' },
              { path: '/about', label: 'About' },
              { path: '/camps', label: 'Blood Camps' },
              { path: '/seekers', label: 'Seekers' },
            ].map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={cn(
                    "block px-3 py-2 rounded-md text-base font-medium transition-colors",
                    isActive
                      ? "text-crimson-600 bg-crimson-50 dark:bg-crimson-950/30"
                      : "text-foreground/80 hover:bg-muted hover:text-crimson-600"
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </Link>
              );
            })}

            <Link
              to="/emergency"
              className="text-white bg-crimson-600 hover:bg-crimson-700 block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 mt-2"
              onClick={() => setIsOpen(false)}
            >
              <AlertTriangle className="h-4 w-4" /> Emergency SOS
            </Link>
            <div className="pt-2 border-t mt-2">
              {isAuthenticated ? (
                <div className="space-y-1">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 text-foreground/80 hover:bg-muted hover:text-crimson-600 px-3 py-2 rounded-md text-base font-medium"
                    onClick={() => setIsOpen(false)}
                  >
                    <User className="h-4 w-4" /> My Profile
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { logout(); setIsOpen(false); }}
                    className="w-full justify-start text-foreground/80 hover:text-crimson-600 px-3"
                  >
                    <LogOut className="h-4 w-4 mr-2" /> Log Out
                  </Button>
                </div>
              ) : (
                <Button
                  variant="default"
                  className="w-full bg-crimson-600 hover:bg-crimson-700"
                  onClick={() => {
                    openAuthModal();
                    setIsOpen(false);
                  }}
                >
                  Login / Register
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <AuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} />
    </>
  );
};

export default Navbar;
