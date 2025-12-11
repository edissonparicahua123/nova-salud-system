import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import supplierService from '../services/supplierService';
import Table from '../components/Common/Table';
import Modal from '../components/Common/Modal';
import { Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

const Suppliers = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState(null);

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

    const fetchSuppliers = async () => {
        setLoading(true);
        try {
            const data = await supplierService.getAll();
            setSuppliers(data.data);
        } catch (error) {
            toast.error('Error al cargar proveedores');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const handleOpenModal = (supplier = null) => {
        setEditingSupplier(supplier);
        if (supplier) {
            setValue('name', supplier.name);
            setValue('ruc', supplier.ruc);
            setValue('phone', supplier.phone);
            setValue('email', supplier.email);
            setValue('address', supplier.address);
            setValue('contactPerson', supplier.contactPerson);
        } else {
            reset();
        }
        setIsModalOpen(true);
    };

    const onSubmit = async (data) => {
        try {
            if (editingSupplier) {
                await supplierService.update(editingSupplier.id, data);
                toast.success('Proveedor actualizado');
            } else {
                await supplierService.create(data);
                toast.success('Proveedor creado');
            }
            setIsModalOpen(false);
            fetchSuppliers();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error al guardar');
        }
    };

    const handleDelete = async (supplier) => {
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
                await supplierService.delete(supplier.id);
                toast.success('Proveedor eliminado');
                fetchSuppliers();
            } catch (error) {
                toast.error('Error al eliminar');
            }
        }
    };

    const columns = [
        { header: 'Nombre', accessor: 'name' },
        { header: 'RUC', accessor: 'ruc' },
        { header: 'Teléfono', accessor: 'phone' },
        { header: 'Email', accessor: 'email' },
        { header: 'Contacto', accessor: 'contactPerson' }
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Proveedores</h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="btn btn-primary flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Nuevo Proveedor
                </button>
            </div>

            {loading ? (
                <div className="text-center py-10">Cargando...</div>
            ) : (
                <Table
                    columns={columns}
                    data={suppliers}
                    onEdit={handleOpenModal}
                    onDelete={handleDelete}
                />
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingSupplier ? 'Editar Proveedor' : 'Nuevo Proveedor'}
            >
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nombre / Razón Social</label>
                        <input
                            {...register('name', { required: 'Requerido' })}
                            className="mt-1 input-field"
                        />
                        {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">RUC</label>
                            <input
                                {...register('ruc', {
                                    required: 'Requerido',
                                    pattern: { value: /^\d{11}$/, message: 'RUC debe tener 11 dígitos' }
                                })}
                                className="mt-1 input-field"
                                maxLength={11}
                            />
                            {errors.ruc && <span className="text-xs text-red-500">{errors.ruc.message}</span>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                            <input
                                {...register('phone')}
                                className="mt-1 input-field"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email</label>
                            <input
                                type="email"
                                {...register('email')}
                                className="mt-1 input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Persona Contacto</label>
                            <input
                                {...register('contactPerson')}
                                className="mt-1 input-field"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Dirección</label>
                        <textarea
                            {...register('address')}
                            className="mt-1 input-field"
                            rows="2"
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

export default Suppliers;
