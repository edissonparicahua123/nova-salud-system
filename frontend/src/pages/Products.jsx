import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import productService from '../services/productService';
import categoryService from '../services/categoryService';
import supplierService from '../services/supplierService';
import Table from '../components/Common/Table';
import Modal from '../components/Common/Modal';
import { Plus, Search, Filter } from 'lucide-react';
import { toast } from 'react-toastify';
import { formatCurrency } from '../utils/formatters';
import Swal from 'sweetalert2';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [filters, setFilters] = useState({ search: '', category: '', page: 1 });
    const [pagination, setPagination] = useState({ totalPages: 1, currentPage: 1 });

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await productService.getAll(filters);
            setProducts(data.data);
            setPagination({
                totalPages: data.totalPages,
                currentPage: data.currentPage
            });
        } catch (error) {
            console.error(error);
            toast.error('Error al cargar productos');
        } finally {
            setLoading(false);
        }
    };

    const fetchDependencies = async () => {
        try {
            const [cats, supps] = await Promise.all([
                categoryService.getAll(),
                supplierService.getAll()
            ]);
            setCategories(cats.data);
            setSuppliers(supps.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchDependencies();
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [filters]);

    const handleOpenModal = (product = null) => {
        setEditingProduct(product);
        if (product) {
            setValue('name', product.name);
            setValue('sku', product.sku);
            setValue('price', product.price);
            setValue('stock', product.stock);
            setValue('minStock', product.minStock);
            setValue('categoryId', product.categoryId);
            setValue('supplierId', product.supplierId);
            setValue('expiryDate', product.expiryDate);
        } else {
            reset();
        }
        setIsModalOpen(true);
    };

    const onSubmit = async (data) => {
        try {
            if (editingProduct) {
                await productService.update(editingProduct.id, data);
                toast.success('Producto actualizado');
            } else {
                await productService.create(data);
                toast.success('Producto creado');
            }
            setIsModalOpen(false);
            fetchProducts();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error al guardar');
        }
    };

    const handleDelete = async (product) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "No podrás revertir esto",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await productService.delete(product.id);
                toast.success('Producto eliminado');
                fetchProducts();
            } catch (error) {
                toast.error('Error al eliminar');
            }
        }
    };

    const columns = [
        { header: 'Nombre', accessor: 'name' },
        { header: 'SKU', accessor: 'sku' },
        { header: 'Categoría', render: (row) => row.category?.name || '-' },
        { header: 'Precio', render: (row) => formatCurrency(row.price) },
        {
            header: 'Stock',
            render: (row) => (
                <span className={`font-medium ${row.stock <= row.minStock ? 'text-red-600' : 'text-green-600'}`}>
                    {row.stock}
                </span>
            )
        },
        { header: 'Estado', render: (row) => row.status }
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Productos</h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="btn btn-primary flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Nuevo Producto
                </button>
            </div>

            {/* Filters */}
            <div className="glass-card p-4 rounded-xl flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Buscar por nombre o SKU..."
                        className="pl-10 input-field"
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                    />
                </div>
                <div className="w-full sm:w-48">
                    <select
                        className="input-field"
                        value={filters.category}
                        onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}
                    >
                        <option value="">Todas las categorías</option>
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div className="text-center py-10">Cargando...</div>
            ) : (
                <Table
                    columns={columns}
                    data={products}
                    onEdit={handleOpenModal}
                    onDelete={handleDelete}
                    pagination={{
                        currentPage: pagination.currentPage,
                        totalPages: pagination.totalPages,
                        onPageChange: (page) => setFilters({ ...filters, page })
                    }}
                />
            )}

            {/* Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
            >
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nombre</label>
                        <input
                            {...register('name', { required: 'Requerido' })}
                            className="mt-1 input-field"
                        />
                        {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">SKU</label>
                            <input
                                {...register('sku')}
                                className="mt-1 input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Precio</label>
                            <input
                                type="number"
                                step="0.01"
                                {...register('price', { required: 'Requerido', min: 0 })}
                                className="mt-1 input-field"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Stock</label>
                            <input
                                type="number"
                                {...register('stock', { required: 'Requerido', min: 0 })}
                                className="mt-1 input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Stock Mínimo</label>
                            <input
                                type="number"
                                {...register('minStock', { required: 'Requerido', min: 0 })}
                                className="mt-1 input-field"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Categoría</label>
                            <select
                                {...register('categoryId')}
                                className="mt-1 input-field"
                            >
                                <option value="">Seleccionar</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Proveedor</label>
                            <select
                                {...register('supplierId')}
                                className="mt-1 input-field"
                            >
                                <option value="">Seleccionar</option>
                                {suppliers.map(sup => (
                                    <option key={sup.id} value={sup.id}>{sup.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Fecha Vencimiento</label>
                        <input
                            type="date"
                            {...register('expiryDate')}
                            className="mt-1 input-field"
                        />
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="btn btn-secondary"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                        >
                            Guardar
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Products;
