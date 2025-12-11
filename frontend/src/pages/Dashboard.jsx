import { useState, useEffect } from 'react';
import dashboardService from '../services/dashboardService';
import StatCard from '../components/Dashboard/StatCard';
import SalesChart from '../components/Dashboard/SalesChart';
import AlertsWidget from '../components/Dashboard/AlertsWidget';
import { DollarSign, ShoppingBag, Package, AlertTriangle, TrendingUp, BarChart3, PieChart } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsData, chartData] = await Promise.all([
                    dashboardService.getStats(),
                    dashboardService.getSalesChart('7days')
                ]);

                setStats(statsData.data);
                console.log('Dashboard Stats Received:', statsData.data); // Debug log
                setChartData(chartData.data);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Process Real Data for Charts
    const topProductsData = {
        labels: stats?.topProducts?.map(p => p.productName) || [],
        datasets: [
            {
                label: 'Unidades Vendidas',
                data: stats?.topProducts?.map(p => parseInt(p.totalSold)) || [],
                backgroundColor: 'rgba(14, 165, 233, 0.6)', // Primary-500 with opacity
                borderRadius: 8,
            },
        ],
    };

    const categorySalesData = {
        labels: stats?.salesByCategory?.map(c => c.categoryName || 'Sin Categoría') || [],
        datasets: [
            {
                data: stats?.salesByCategory?.map(c => parseFloat(c.totalSales)) || [],
                backgroundColor: [
                    'rgba(14, 165, 233, 0.8)', // Cyan
                    'rgba(168, 85, 247, 0.8)', // Purple
                    'rgba(34, 197, 94, 0.8)',  // Green
                    'rgba(249, 115, 22, 0.8)', // Orange
                    'rgba(100, 116, 139, 0.8)', // Slate
                    'rgba(236, 72, 153, 0.8)', // Pink
                    'rgba(234, 179, 8, 0.8)',  // Yellow
                ],
                borderWidth: 0,
            },
        ],
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-primary-600 to-secondary-600 p-8 rounded-3xl text-white shadow-2xl shadow-primary-500/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-black/10 rounded-full -ml-10 -mb-10 blur-2xl"></div>

                <div className="relative z-10">
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Dashboard General</h1>
                    <p className="text-primary-100 text-lg">Resumen de actividad y métricas clave de hoy.</p>
                </div>
                <div className="relative z-10 flex items-center gap-3 bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/30">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_10px_rgba(74,222,128,0.5)]"></div>
                    <span className="font-semibold tracking-wide">Sistema Operativo</span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Ventas Hoy"
                    value={formatCurrency(stats?.salesToday || 0)}
                    icon={DollarSign}
                    color="green"
                    trend={12}
                />
                <StatCard
                    title="Ventas del Mes"
                    value={formatCurrency(stats?.salesMonth || 0)}
                    icon={ShoppingBag}
                    color="blue"
                    trend={8}
                />
                <StatCard
                    title="Total Productos"
                    value={stats?.totalProducts || 0}
                    icon={Package}
                    color="purple"
                />
                <StatCard
                    title="Stock Bajo"
                    value={stats?.lowStockCount || 0}
                    icon={AlertTriangle}
                    color="red"
                />
            </div>

            {/* Main Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sales Trend Chart (Big) */}
                <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-white/60 shadow-xl">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-primary-50 rounded-xl text-primary-600">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800">Tendencia de Ventas</h3>
                        </div>
                        <select className="bg-gray-50 border-none text-sm font-semibold text-gray-600 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-primary-100 cursor-pointer">
                            <option>Últimos 7 días</option>
                            <option>Último mes</option>
                        </select>
                    </div>
                    <SalesChart data={chartData} />
                </div>

                {/* Alerts Widget */}
                <div className="h-full">
                    <AlertsWidget lowStockCount={stats?.lowStockCount || 0} />
                </div>
            </div>

            {/* Secondary Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Products Bar Chart */}
                <div className="glass-card p-6 rounded-3xl border border-white/60 shadow-xl">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2.5 bg-purple-50 rounded-xl text-purple-600">
                            <BarChart3 className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800">Productos Más Vendidos</h3>
                    </div>
                    <div className="h-64 flex items-center justify-center">
                        <Bar
                            data={topProductsData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: { legend: { display: false } },
                                scales: {
                                    y: { beginAtZero: true, grid: { display: false } },
                                    x: { grid: { display: false } }
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Category Sales Doughnut Chart */}
                <div className="glass-card p-6 rounded-3xl border border-white/60 shadow-xl">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2.5 bg-orange-50 rounded-xl text-orange-600">
                            <PieChart className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800">Ventas por Categoría</h3>
                    </div>
                    <div className="h-64 flex items-center justify-center relative">
                        <Doughnut
                            data={categorySalesData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: { legend: { position: 'right' } },
                                cutout: '70%'
                            }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="text-center">
                                <span className="block text-3xl font-bold text-gray-800">100%</span>
                                <span className="text-xs text-gray-400 font-medium">Distribución</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Sales Table */}
            <div className="glass-card rounded-3xl overflow-hidden border border-white/60 shadow-xl">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white/50 backdrop-blur-sm">
                    <h3 className="text-xl font-bold text-gray-800">Ventas Recientes</h3>
                    <button className="text-sm text-primary-600 font-bold hover:text-primary-700 hover:underline transition-colors">Ver historial completo</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50/80">
                            <tr>
                                <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">N° Venta</th>
                                <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Cliente</th>
                                <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Monto</th>
                                <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Estado</th>
                                <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Fecha</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white/40">
                            {stats?.recentSales?.map((sale) => (
                                <tr key={sale.id} className="hover:bg-white/80 transition-all duration-200 group">
                                    <td className="px-8 py-5 whitespace-nowrap text-sm font-bold text-primary-600 group-hover:text-primary-700">
                                        {sale.saleNumber}
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap text-sm font-medium text-gray-700">
                                        {sale.customer?.name || 'Cliente General'}
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap text-sm font-bold text-gray-900">
                                        {formatCurrency(sale.totalAmount)}
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap">
                                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-green-100 text-green-700 border border-green-200">
                                            {sale.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap text-sm text-gray-500 font-medium">
                                        {new Date(sale.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
