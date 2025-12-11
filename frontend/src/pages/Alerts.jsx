import { useState, useEffect } from 'react';
import productService from '../services/productService';
import Table from '../components/Common/Table';
import { AlertTriangle, CalendarX } from 'lucide-react';
import { toast } from 'react-toastify';
import { formatDate } from '../utils/formatters';

const Alerts = () => {
    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [expiringProducts, setExpiringProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const [lowStockData, expiringData] = await Promise.all([
                    productService.getLowStockAlerts(),
                    productService.getExpiringProducts()
                ]);
                setLowStockProducts(lowStockData.data);
                setExpiringProducts(expiringData.data);
            } catch (error) {
                toast.error('Error al cargar alertas');
            } finally {
                setLoading(false);
            }
        };

        fetchAlerts();
    }, []);

    const lowStockColumns = [
        { header: 'Producto', accessor: 'name' },
        { header: 'Categoría', render: (row) => row.category?.name },
        { header: 'Stock Actual', render: (row) => <span className="font-bold text-red-600">{row.stock}</span> },
        { header: 'Stock Mínimo', accessor: 'minStock' },
        { header: 'Proveedor', render: (row) => row.supplier?.name || '-' }
    ];

    const expiringColumns = [
        { header: 'Producto', accessor: 'name' },
        { header: 'SKU', accessor: 'sku' },
        { header: 'Vencimiento', render: (row) => <span className="font-bold text-orange-600">{formatDate(row.expiryDate)}</span> },
        { header: 'Stock', accessor: 'stock' },
        { header: 'Proveedor', render: (row) => row.supplier?.name || '-' }
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Alertas de Inventario</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Low Stock Section */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="w-6 h-6" />
                        <h2 className="text-lg font-semibold">Stock Bajo</h2>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center">Cargando...</div>
                        ) : (
                            <Table
                                columns={lowStockColumns}
                                data={lowStockProducts}
                            />
                        )}
                    </div>
                </div>

                {/* Expiring Soon Section */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-orange-600">
                        <CalendarX className="w-6 h-6" />
                        <h2 className="text-lg font-semibold">Próximos a Vencer (30 días)</h2>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        {loading ? (
                            <div className="p-8 text-center">Cargando...</div>
                        ) : (
                            <Table
                                columns={expiringColumns}
                                data={expiringProducts}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Alerts;
