import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

export default function Navbar({ variant = "light" }) {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    const isDark = variant === "dark";

    const textColor = isDark
        ? "text-white"
        : "text-secondary";

    const linkColor = isDark
        ? "text-gray-300 hover:text-white"
        : "text-muted hover:text-secondary";

    const borderColor = isDark
        ? "border-gray-600"
        : "border-border";

    const hoverBackground = isDark
        ? "hover:bg-gray-800"
        : "hover:bg-background";

    const dashboardPath = () => {
        if (user?.role === "admin") {
            return "/admin";
        }

        if (user?.role === "lender") {
            return "/lender";
        }

        return "/renter";
    };

    const handleLogout = () => {
        logout();
        setMenuOpen(false);
        navigate("/");
    };

    const closeMenu = () => {
        setMenuOpen(false);
    };

    return (
        <nav className={`border-b ${borderColor}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Desktop and mobile header */}
                <div className="flex items-center justify-between py-4">

                    {/* Logo */}
                    <Link
                        to="/"
                        onClick={closeMenu}
                        className={`text-2xl font-bold ${textColor}`}
                    >
                        MMTP
                    </Link>

                    {/* Desktop navigation */}
                    <div className="hidden md:flex items-center gap-6">

                        <Link
                            to="/"
                            className={`transition ${linkColor}`}
                        >
                            Home
                        </Link>

                        <Link
                            to="/products"
                            className={`transition ${linkColor}`}
                        >
                            Marketplace
                        </Link>

                        {isAuthenticated ? (
                            <>
                                <Link
                                    to={dashboardPath()}
                                    className={`px-4 py-2 rounded-xl border ${borderColor} ${hoverBackground} ${textColor} transition`}
                                >
                                    Dashboard
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className={`px-4 py-2 rounded-xl border ${borderColor} ${hoverBackground} ${textColor} transition`}
                                >
                                    Login
                                </Link>

                                <Link
                                    to="/register"
                                    className="px-4 py-2 rounded-xl bg-accent text-white hover:opacity-90 transition"
                                >
                                    Register
                                </Link>
                            </>
                        )}

                    </div>

                    {/* Mobile menu button */}
                    <button
                        type="button"
                        onClick={() => setMenuOpen((previous) => !previous)}
                        className={`md:hidden p-2 rounded-lg ${textColor} ${hoverBackground}`}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                    >
                        {menuOpen ? (
                            <FaTimes size={20} />
                        ) : (
                            <FaBars size={20} />
                        )}
                    </button>

                </div>

                {/* Mobile navigation */}
                {menuOpen && (
                    <div className={`md:hidden pb-4 ${textColor}`}>

                        <div className="flex flex-col gap-2">

                            <Link
                                to="/"
                                onClick={closeMenu}
                                className={`px-4 py-3 rounded-lg ${hoverBackground} transition`}
                            >
                                Home
                            </Link>

                            <Link
                                to="/products"
                                onClick={closeMenu}
                                className={`px-4 py-3 rounded-lg ${hoverBackground} transition`}
                            >
                                Marketplace
                            </Link>

                            {isAuthenticated ? (
                                <>
                                    <Link
                                        to={dashboardPath()}
                                        onClick={closeMenu}
                                        className={`px-4 py-3 rounded-lg border ${borderColor} ${hoverBackground} transition`}
                                    >
                                        Dashboard
                                    </Link>

                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-3 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
                                    >
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        onClick={closeMenu}
                                        className={`px-4 py-3 rounded-lg border ${borderColor} ${hoverBackground} transition`}
                                    >
                                        Login
                                    </Link>

                                    <Link
                                        to="/register"
                                        onClick={closeMenu}
                                        className="px-4 py-3 rounded-lg bg-accent text-white hover:opacity-90 transition"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}

                        </div>

                    </div>
                )}

            </div>
        </nav>
    );
}