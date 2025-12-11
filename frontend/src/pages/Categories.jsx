import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import categoryService from '../services/categoryService';
import Table from '../components/Common/Table';
import Modal from '../components/Common/Modal';
import { Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const data = await categoryService.getAll();
            setCategories(data.data);
        } catch (error) {
            toast.error('Error al cargar categorías');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleOpenModal = (category = null) => {
        setEditingCategory(category);
        if (category) {
            setValue('name', category.name);
            setValue('description', category.description);
        } else {
            reset();
        }
        setIsModalOpen(true);
    };

    const onSubmit = async (data) => {
        try {
            if (editingCategory) {
                await categoryService.update(editingCategory.id, data);
                toast.success('Categoría actualizada');
            } else {
                await categoryService.create(data);
                toast.success('Categoría creada');
            }
            setIsModalOpen(false);
            fetchCategories();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error al guardar');
        }
    };

    const handleDelete = async (category) => {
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
                await categoryService.delete(category.id);
                toast.success('Categoría eliminada');
                fetchCategories();
            } catch (error) {
                toast.error('Error al eliminar');
            }
        }
    };

    const columns = [
        { header: 'Nombre', accessor: 'name' },
        { header: 'Descripción', accessor: 'description' },
        { header: 'Estado', render: (row) => row.status }
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Categorías</h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="btn btn-primary flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Nueva Categoría
                </button>
            </div>

            {loading ? (
                <div className="text-center py-10">Cargando...</div>
            ) : (
                <Table
                    columns={columns}
                    data={categories}
                    onEdit={handleOpenModal}
                    onDelete={handleDelete}
                />
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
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

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Descripción</label>
                        <textarea
                            {...register('description')}
                            className="mt-1 input-field"
                            rows="3"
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

export default Categories;
