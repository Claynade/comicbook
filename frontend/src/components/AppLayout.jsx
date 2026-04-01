import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Menu, X, Home, Image, User, LogOut, Sparkles } from "lucide-react";

/**
 * AppLayout component provides navigation and layout structure
 * @param {Object} props
 * @param {React.ReactNode} props.children - Page content
 * @param {string} props.currentView - Current active view
 * @param {Function} props.onNavigate - Navigation callback
 */
export default function AppLayout({ children, currentView, onNavigate }) {
    const { user, isAuthenticated, logout } = useAuth0();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navItems = [
        { id: "feed", label: "Feed", icon: Home },
        { id: "create", label: "Create", icon: Sparkles },
        { id: "profile", label: "Profile", icon: User, authRequired: true },
    ];

    const handleNavigate = (viewId) => {
        setMobileMenuOpen(false);
        if (onNavigate) {
            onNavigate(viewId);
        }
    };

    const handleLogout = () => {
        logout({ logoutParams: { returnTo: window.location.origin } });
    };

    return (
        <div className="min-h-screen bg-black">
            {/* Navigation Bar */}
            <nav className="bg-zinc-900 border-b border-zinc-800 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                                <Image className="w-6 h-6 text-white" />
                            </div>
                            <h1 className="text-xl font-bold text-white hidden sm:block">
                                Comic Creator
                            </h1>
                        </div>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center gap-2">
                            {navItems.map((item) => {
                                if (item.authRequired && !isAuthenticated) return null;
                                const Icon = item.icon;
                                const isActive = currentView === item.id;

                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => handleNavigate(item.id)}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${isActive
                                                ? "bg-zinc-800 text-white"
                                                : "text-gray-400 hover:text-white hover:bg-zinc-800/50"
                                            }`}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span className="font-medium">{item.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* User Menu / Auth Buttons */}
                        <div className="hidden md:flex items-center gap-3">
                            {isAuthenticated ? (
                                <>
                                    {/* User Avatar Dropdown */}
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2">
                                            {user?.picture ? (
                                                <img
                                                    src={user.picture}
                                                    alt={user.name}
                                                    className="w-8 h-8 rounded-full"
                                                />
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center">
                                                    <User className="w-4 h-4 text-white" />
                                                </div>
                                            )}
                                            <span className="text-white text-sm font-medium">
                                                {user?.name || user?.email}
                                            </span>
                                        </div>
                                        <button
                                            onClick={handleLogout}
                                            className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            <span className="text-sm">Logout</span>
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <button
                                    onClick={() => handleNavigate("login")}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
                                >
                                    Sign In
                                </button>
                            )}
                        </div>

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden text-gray-400 hover:text-white"
                        >
                            {mobileMenuOpen ? (
                                <X className="w-6 h-6" />
                            ) : (
                                <Menu className="w-6 h-6" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-zinc-800 bg-zinc-900">
                        <div className="px-4 py-4 space-y-2">
                            {navItems.map((item) => {
                                if (item.authRequired && !isAuthenticated) return null;
                                const Icon = item.icon;
                                const isActive = currentView === item.id;

                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => handleNavigate(item.id)}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                                ? "bg-zinc-800 text-white"
                                                : "text-gray-400 hover:text-white hover:bg-zinc-800/50"
                                            }`}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span className="font-medium">{item.label}</span>
                                    </button>
                                );
                            })}

                            {/* Mobile Auth Section */}
                            <div className="pt-4 border-t border-zinc-800">
                                {isAuthenticated ? (
                                    <>
                                        <div className="flex items-center gap-3 px-4 py-3 mb-2">
                                            {user?.picture ? (
                                                <img
                                                    src={user.picture}
                                                    alt={user.name}
                                                    className="w-10 h-10 rounded-full"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center">
                                                    <User className="w-5 h-5 text-white" />
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-white font-medium text-sm">
                                                    {user?.name || "User"}
                                                </p>
                                                <p className="text-gray-400 text-xs">{user?.email}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                                        >
                                            <LogOut className="w-5 h-5" />
                                            <span className="font-medium">Logout</span>
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => handleNavigate("login")}
                                        className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
                                    >
                                        Sign In
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>

            {/* Footer */}
            <footer className="border-t border-zinc-800 mt-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <p className="text-center text-gray-500 text-sm">
                        © 2024 Comic Creator. Create and share amazing comic strips.
                    </p>
                </div>
            </footer>
        </div>
    );
}
