import { useState, useEffect } from 'react';
import saleService from '../services/saleService';
import Table from '../components/Common/Table';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Search, Eye } from 'lucide-react';
import Modal from '../components/Common/Modal';

const SalesHistory = () => {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSale, setSelectedSale] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filters, setFilters] = useState({ search: '', page: 1 });
    const [pagination, setPagination] = useState({ totalPages: 1, currentPage: 1 });

    const fetchSales = async () => {
        setLoading(true);
        try {
            const data = await saleService.getAll(filters);
            setSales(data.data);
            setPagination({
                totalPages: data.totalPages,
                currentPage: data.currentPage
            });
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSales();
    }, [filters]);

    const handleViewSale = async (sale) => {
        try {
            const data = await saleService.getById(sale.id);
            setSelectedSale(data.data);
            setIsModalOpen(true);
        } catch (error) {
            console.error(error);
        }
    };

    const columns = [
        { header: 'N° Venta', accessor: 'saleNumber' },
        { header: 'Cliente', render: (row) => row.customer?.name || 'Cliente General' },
        { header: 'Vendedor', render: (row) => row.user?.username },
        { header: 'Fecha', render: (row) => formatDate(row.createdAt) },
        { header: 'Total', render: (row) => formatCurrency(row.totalAmount) },
        {
            header: 'Estado',
            render: (row) => (
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    {row.status}
                </span>
            )
        },
        {
            header: 'Acciones',
            render: (row) => (
                <button
                    onClick={() => handleViewSale(row)}
                    className="text-primary-600 hover:text-primary-900"
                    title="Ver Detalle"
                >
                    <Eye className="w-5 h-5" />
                </button>
            )
        }
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Historial de Ventas</h1>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Buscar por número de venta..."
                        className="pl-10 input-field"
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                    />
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div className="text-center py-10">Cargando...</div>
            ) : (
                <Table
                    columns={columns}
                    data={sales}
                    pagination={{
                        currentPage: pagination.currentPage,
                        totalPages: pagination.totalPages,
                        onPageChange: (page) => setFilters({ ...filters, page })
                    }}
                />
            )}

            {/* Detail Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={`Detalle de Venta: ${selectedSale?.saleNumber || ''}`}
            >
                {selectedSale && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-gray-500">Cliente</p>
                                <p className="font-medium">{selectedSale.customer?.name || 'Cliente General'}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Fecha</p>
                                <p className="font-medium">{formatDate(selectedSale.createdAt)}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Vendedor</p>
                                <p className="font-medium">{selectedSale.user?.fullName || selectedSale.user?.username}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Método de Pago</p>
                                <p className="font-medium capitalize">{selectedSale.paymentMethod}</p>
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                            <h4 className="font-medium mb-2">Productos</h4>
                            <div className="bg-gray-50 rounded-lg p-3 space-y-2 max-h-60 overflow-y-auto">
                                {selectedSale.details?.map((detail, index) => (
                                    <div key={index} className="flex justify-between text-sm">
                                        <div>
                                            <p className="font-medium">{detail.productName}</p>
                                            <p className="text-xs text-gray-500">{detail.quantity} x {formatCurrency(detail.unitPrice)}</p>
                                        </div>
                                        <p className="font-medium">{formatCurrency(detail.subtotal)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4 flex justify-between items-center">
                            <span className="text-lg font-bold">Total</span>
                            <span className="text-xl font-bold text-primary-600">
                                {formatCurrency(selectedSale.totalAmount)}
                            </span>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                onClick={() => window.print()} // Simple print trigger, could be improved with a proper print component
                                className="btn btn-secondary mr-2"
                            >
                                Imprimir Ticket
                            </button>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="btn btn-primary"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default SalesHistory;
