import { useAuth } from '../../context/AuthContext';
import { LogOut, User, Bell, Menu, Search } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
    const { user, logout } = useAuth();

    return (
        <header className="sticky top-0 z-20 glass border-b border-white/20">
            <div className="flex items-center justify-between px-6 py-3">
                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleSidebar}
                        className="p-2 rounded-xl hover:bg-gray-100 lg:hidden focus:outline-none transition-colors"
                    >
                        <Menu className="w-6 h-6 text-gray-600" />
                    </button>

                    {/* Search Bar in Navbar */}
                    <div className="hidden md:flex items-center relative">
                        <Search className="w-4 h-4 absolute left-3 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar..."
                            className="pl-9 pr-4 py-2 rounded-full bg-gray-100/50 border-none focus:ring-2 focus:ring-primary-500/50 text-sm w-64 transition-all focus:w-80"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Notifications */}
                    <button className="relative p-2.5 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-primary-600">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                    </button>

                    {/* User Profile */}
                    <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-bold text-gray-800">
                                {user?.fullName || user?.username}
                            </p>
                            <p className="text-xs text-primary-600 font-medium capitalize bg-primary-50 px-2 py-0.5 rounded-full inline-block">
                                {user?.role}
                            </p>
                        </div>

                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-500 to-secondary-500 flex items-center justify-center text-white shadow-lg shadow-primary-500/30 ring-2 ring-white">
                            <User className="w-5 h-5" />
                        </div>

                        <button
                            onClick={logout}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
                            title="Cerrar Sesión"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
