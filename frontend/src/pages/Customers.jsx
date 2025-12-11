import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import customerService from '../services/customerService';
import Table from '../components/Common/Table';
import Modal from '../components/Common/Modal';
import { Plus, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const data = await customerService.getAll({ search: searchTerm });
            setCustomers(data.data);
        } catch (error) {
            toast.error('Error al cargar clientes');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchCustomers();
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleOpenModal = (customer = null) => {
        setEditingCustomer(customer);
        if (customer) {
            setValue('name', customer.name);
            setValue('dni', customer.dni);
            setValue('phone', customer.phone);
            setValue('email', customer.email);
            setValue('address', customer.address);
            setValue('birthDate', customer.birthDate);
        } else {
            reset();
        }
        setIsModalOpen(true);
    };

    const onSubmit = async (data) => {
        try {
            if (editingCustomer) {
                await customerService.update(editingCustomer.id, data);
                toast.success('Cliente actualizado');
            } else {
                await customerService.create(data);
                toast.success('Cliente creado');
            }
            setIsModalOpen(false);
            fetchCustomers();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error al guardar');
        }
    };

    const handleDelete = async (customer) => {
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
                await customerService.delete(customer.id);
                toast.success('Cliente eliminado');
                fetchCustomers();
            } catch (error) {
                toast.error('Error al eliminar');
            }
        }
    };

    const columns = [
        { header: 'Nombre', accessor: 'name' },
        { header: 'DNI', accessor: 'dni' },
        { header: 'Teléfono', accessor: 'phone' },
        { header: 'Email', accessor: 'email' }
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-800">Clientes</h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="btn btn-primary flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Nuevo Cliente
                </button>
            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Buscar por nombre o DNI..."
                        className="pl-10 input-field"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="text-center py-10">Cargando...</div>
            ) : (
                <Table
                    columns={columns}
                    data={customers}
                    onEdit={handleOpenModal}
                    onDelete={handleDelete}
                />
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingCustomer ? 'Editar Cliente' : 'Nuevo Cliente'}
            >
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nombre Completo</label>
                        <input
                            {...register('name', { required: 'Requerido' })}
                            className="mt-1 input-field"
                        />
                        {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">DNI</label>
                            <input
                                {...register('dni', {
                                    pattern: { value: /^\d{8}$/, message: 'DNI debe tener 8 dígitos' }
                                })}
                                className="mt-1 input-field"
                                maxLength={8}
                            />
                            {errors.dni && <span className="text-xs text-red-500">{errors.dni.message}</span>}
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
                            <label className="block text-sm font-medium text-gray-700">Fecha Nacimiento</label>
                            <input
                                type="date"
                                {...register('birthDate')}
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

export default Customers;
