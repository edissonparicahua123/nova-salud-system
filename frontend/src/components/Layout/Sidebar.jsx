import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard,
    Package,
    Tags,
    Truck,
    Users,
    ShoppingCart,
    History,
    FileBarChart,
    AlertTriangle,
    UserCog,
    X,
    Activity
} from 'lucide-react';
import clsx from 'clsx';

const Sidebar = ({ isOpen, setIsOpen }) => {
    const { isAdmin } = useAuth();

    const menuItems = [
        { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/pos', icon: ShoppingCart, label: 'Punto de Venta' },
        { path: '/products', icon: Package, label: 'Productos' },
        { path: '/categories', icon: Tags, label: 'Categorías' },
        { path: '/suppliers', icon: Truck, label: 'Proveedores' },
        { path: '/customers', icon: Users, label: 'Clientes' },
        { path: '/sales', icon: History, label: 'Historial Ventas' },
        { path: '/reports', icon: FileBarChart, label: 'Reportes' },
        { path: '/alerts', icon: AlertTriangle, label: 'Alertas' },
    ];

    if (isAdmin) {
        menuItems.push({ path: '/users', icon: UserCog, label: 'Usuarios' });
    }

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={clsx(
                    "fixed inset-0 z-30 bg-black/20 backdrop-blur-sm transition-opacity lg:hidden",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={() => setIsOpen(false)}
            />

            {/* Sidebar Container */}
            <aside
                className={clsx(
                    "fixed inset-y-0 left-0 z-40 w-72 bg-white/80 backdrop-blur-xl border-r border-white/40 shadow-2xl transform transition-transform duration-300 ease-out lg:translate-x-0 lg:static lg:inset-0",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                {/* Logo Area */}
                <div className="flex items-center justify-between h-20 px-8 border-b border-gray-100/50">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl shadow-lg shadow-primary-500/30 animate-float">
                            <Activity className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent tracking-tight">Nova Salud</h1>
                            <p className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase">Gestión Farmacéutica</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="px-4 py-6 space-y-2 overflow-y-auto max-h-[calc(100vh-5rem)] custom-scrollbar">
                    <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Menu Principal</p>
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsOpen(false)}
                            className={({ isActive }) => clsx(
                                "flex items-center px-4 py-3.5 text-sm font-medium rounded-xl transition-all duration-300 group relative overflow-hidden",
                                isActive
                                    ? "text-white bg-gradient-to-r from-primary-500 to-secondary-500 shadow-lg shadow-primary-500/25 translate-x-1"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-primary-600 hover:translate-x-1"
                            )}
                        >
                            {({ isActive }) => (
                                <>
                                    <item.icon className={clsx(
                                        "w-5 h-5 mr-3 transition-colors",
                                        isActive ? "text-white" : "text-gray-400 group-hover:text-primary-500"
                                    )} />
                                    {item.label}
                                    {isActive && (
                                        <div className="absolute right-3 w-2 h-2 bg-white rounded-full animate-pulse" />
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* Footer */}
                <div className="absolute bottom-0 w-full p-6 border-t border-gray-100/50 bg-white/30 backdrop-blur-sm">
                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-br from-primary-50 to-secondary-50 border border-primary-100/50">
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                        <p className="text-xs font-semibold text-primary-800">Sistema Operativo</p>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
