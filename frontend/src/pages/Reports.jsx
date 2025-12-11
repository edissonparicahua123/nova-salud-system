import { useState } from 'react';
import { FileText, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import saleService from '../services/saleService';
import productService from '../services/productService';
import { toast } from 'react-toastify';
import { formatCurrency, formatDate } from '../utils/formatters';

const Reports = () => {
    const [loading, setLoading] = useState(false);

    const generateExcel = (data, filename) => {
        if (!data || data.length === 0) {
            toast.info('No hay datos para exportar');
            return;
        }

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);

        // Auto-width columns
        const colWidths = Object.keys(data[0]).map(key => ({
            wch: Math.max(key.length, ...data.map(row => String(row[key]).length)) + 2
        }));
        ws['!cols'] = colWidths;

        XLSX.utils.book_append_sheet(wb, ws, "Reporte");
        XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    const handleGenerateReport = async (type) => {
        setLoading(true);
        try {
            let data = [];
            let filename = '';

            switch (type) {
                case 'sales':
                    const salesRes = await saleService.getAll({ limit: 1000 }); // Fetch all/many
                    data = salesRes.data.map(s => ({
                        ID: s.id,
                        Numero: s.saleNumber,
                        Fecha: formatDate(s.createdAt),
                        Cliente: s.customer?.name || 'General',
                        Total: s.totalAmount,
                        Estado: s.status
                    }));
                    filename = 'reporte_ventas';
                    break;

                case 'inventory':
                    const prodRes = await productService.getAll({ limit: 1000 });
                    data = prodRes.data.map(p => ({
                        ID: p.id,
                        Producto: p.name,
                        SKU: p.sku,
                        Categoria: p.category?.name,
                        Stock: p.stock,
                        Precio: p.price,
                        ValorTotal: (p.stock * p.price).toFixed(2)
                    }));
                    filename = 'reporte_inventario';
                    break;

                default:
                    break;
            }

            generateExcel(data, filename);
            toast.success('Reporte descargado exitosamente');
        } catch (error) {
            console.error(error);
            toast.error('Error al generar reporte');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Reportes</h1>
            <p className="text-gray-500">Descarga reportes en formato Excel con datos reales del sistema.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Sales Report */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                            <FileText className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-gray-800">Reporte de Ventas</h3>
                    <p className="mt-1 text-sm text-gray-500">Listado completo de ventas realizadas.</p>
                    <button
                        onClick={() => handleGenerateReport('sales')}
                        disabled={loading}
                        className="mt-6 w-full btn btn-secondary flex items-center justify-center gap-2"
                    >
                        <Download className="w-4 h-4" /> {loading ? 'Generando...' : 'Descargar Excel'}
                    </button>
                </div>

                {/* Inventory Report */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                        <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                            <FileText className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-gray-800">Inventario Valorizado</h3>
                    <p className="mt-1 text-sm text-gray-500">Stock actual y valoración de productos.</p>
                    <button
                        onClick={() => handleGenerateReport('inventory')}
                        disabled={loading}
                        className="mt-6 w-full btn btn-secondary flex items-center justify-center gap-2"
                    >
                        <Download className="w-4 h-4" /> {loading ? 'Generando...' : 'Descargar Excel'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Reports;
