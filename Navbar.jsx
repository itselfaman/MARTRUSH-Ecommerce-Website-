import React, { useEffect, useRef, useState } from 'react';
import { navbarStyles } from '../assets/dummyStyles';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { navItems } from '../assets/Dummy';
import { FiMenu, FiUser, FiShoppingBag, FiX } from 'react-icons/fi';
import { FaOpencart } from 'react-icons/fa';
import { useCart } from '../CartContext';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartCount } = useCart();

  // States
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState(location.pathname);
  const [isopen, setIsopen] = useState(false);
  const [cartBounce, setCartBounce] = useState(false);
  const [isLoggedIn, setIsLoggedIN] = useState(
    Boolean(localStorage.getItem('authToken'))
  );

  // Refs
  const mobileMenuRef = useRef(null);
  const prevCartCountRef = useRef(cartCount);

  // Update active tab on route change
  useEffect(() => {
    setActiveTab(location.pathname);
    setIsopen(false);
  }, [location]);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Bounce cart icon when new item is added
  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setCartBounce(true);
      const timer = setTimeout(() => setCartBounce(false), 1000);
      return () => clearTimeout(timer);
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  // Listen for Auth changes
  useEffect(() => {
    const handler = () => {
      setIsLoggedIN(Boolean(localStorage.getItem('authToken')));
    };
    window.addEventListener('authStateChanged', handler);
    return () => window.removeEventListener('authStateChanged', handler);
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isopen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setIsopen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isopen]);

  // Logout function
  const handleLogout = () => {
    localStorage.clear();
    window.dispatchEvent(new Event('authStateChanged'));
    navigate('/');
  };

  return (
    <nav
      className={`${navbarStyles.nav} ${
        scrolled ? navbarStyles.scrolledNav : navbarStyles.unscrolledNav
      }`}
    >
      <div className={navbarStyles.borderGradient} />
      <div className={navbarStyles.particlesContainer}>
        <div
          className={`${navbarStyles.particle} w-24 h-24 bg-gray-500/5 -top-12 left-1/4 ${navbarStyles.floatAnimation}`}
        />
        <div
          className={`${navbarStyles.particle} w-32 h-32 bg-gray-500/5 -bottom-14 left-2/3 ${navbarStyles.floatSlowAnimation}`}
        />
        <div
          className={`${navbarStyles.particle} w-16 h-16 bg-gray-500/5 -top-8 left-3/4 ${navbarStyles.floatSlowerAnimation}`}
        />
      </div>

      {/* Logo */}
      <div className={navbarStyles.container}>
        <div className={navbarStyles.innerContainer}>
          <Link to="/" className={navbarStyles.logoLink}>
            <img
              src={logo}
              alt="RushMart"
              className={`${navbarStyles.logoImage} ${
                scrolled ? 'h-10 w-10' : 'h-12 w-12'
              }`}
            />
            <span className={navbarStyles.logoText}>RushMart</span>
          </Link>

          {/* Desktop NAVIGATION */}
          <div className={navbarStyles.desktopNav}>
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`${navbarStyles.navItem} ${
                  activeTab === item.path
                    ? navbarStyles.activeNavItem
                    : navbarStyles.inactiveNavItem
                }`}
              >
                <div className="flex items-center gap-x-2">
                  <span
                    className={`${
                      activeTab === item.path
                        ? navbarStyles.activeNavIcon
                        : navbarStyles.inactiveNavIcon
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.name}</span>
                </div>
                <div
                  className={`${navbarStyles.navIndicator} ${
                    activeTab === item.path
                      ? navbarStyles.activeIndicator
                      : navbarStyles.inactiveIndicator
                  }`}
                />
              </Link>
            ))}
          </div>

          {/* Mobile Icons */}
          <div className={navbarStyles.iconsContainer}>
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className={navbarStyles.loginLink}
                aria-label="Logout"
              >
                <FiUser className={navbarStyles.loginIcon} />
                <span className="ml-1 text-white">Logout</span>
              </button>
            ) : (
              <Link to="/login" className={navbarStyles.loginLink}>
                <FiUser className={navbarStyles.loginIcon} />
                <span className="ml-1 text-white">Login</span>
              </Link>
            )}

            <Link to="/cart" className={navbarStyles.cartLink}>
              <FaOpencart
                className={`${navbarStyles.cartIcon} ${
                  cartBounce ? 'animate-bounce' : ''
                }`}
              />
              {cartCount > 0 && (
                <span className={navbarStyles.cartBadge}>{cartCount}</span>
              )}
            </Link>

            <button
              onClick={() => setIsopen(!isopen)}
              className={navbarStyles.hamburgerButton}
              aria-label={isopen ? 'close menu' : 'open menu'}
            >
              {isopen ? (
                <FiX className="h-6 w-6 text-white" />
              ) : (
                <FiMenu className="h-6 w-6 text-white" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className={`${navbarStyles.mobileOverlay} ${
          isopen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        } fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300`}
        onClick={() => setIsopen(false)}
      >
        <div
          className={`${navbarStyles.mobilePanel} ${
            isopen ? 'translate-x-0' : 'translate-x-full'
          } fixed right-0 top-0 bottom-0 z-50 w-4/5 max-w-sm`}
          onClick={(e) => e.stopPropagation()}
          ref={mobileMenuRef}
        >
          <div className={navbarStyles.mobileHeader}>
            <div className={navbarStyles.mobileLogo}>
              <img
                src={logo}
                alt="Logo"
                className={navbarStyles.mobileLogoImage}
              />
              <span className={navbarStyles.mobileLogoText}>RushMart</span>
            </div>
            <button
              onClick={() => setIsopen(false)}
              className={navbarStyles.closeButton}
              aria-label="close menu"
            >
              <FiX className="h-6 w-6 text-white" />
            </button>
          </div>

          <div className={navbarStyles.mobileItemsContainer}>
            {navItems.map((item, idx) => (
              <Link
                key={item.name}
                to={item.path}
                className={navbarStyles.mobileItem}
                style={{
                  transitionDelay: isopen ? `${idx * 100}ms` : `0ms`,
                  opacity: isopen ? 1 : 0,
                  transform: `translateX(${isopen ? 0 : '20px'})`,
                }}
                onClick={() => setIsopen(false)}
              >
                <span className={navbarStyles.mobileItemIcon}>
                  {item.icon}
                </span>
                <span className={navbarStyles.mobileItemText}>
                  {item.name}
                </span>
              </Link>
            ))}
            <div className={navbarStyles.mobileButtons}>
              {isLoggedIn ? (
                <button
                  onClick={() => {
                    handleLogout();
                    setIsopen(false);
                  }}
                  className={navbarStyles.loginButton}
                >
                  <FiUser className={navbarStyles.loginButtonIcon} />
                  Logout
                </button>
              ) : (
                <Link
                  to="/login"
                  className={navbarStyles.loginButton}
                  onClick={() => setIsopen(false)}
                >
                  <FiUser className={navbarStyles.loginButtonIcon} />
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Custom animations */}
      <style>{navbarStyles.customCSS}</style>
    </nav>
  );
};

export default Navbar;
