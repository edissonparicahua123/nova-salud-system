import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import authService from '../services/authService';
import Table from '../components/Common/Table';
import Modal from '../components/Common/Modal';
import { Plus, UserCog } from 'lucide-react';
import { toast } from 'react-toastify';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await authService.getUsers();
            setUsers(data.data);
        } catch (error) {
            toast.error('Error al cargar usuarios');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleOpenModal = () => {
        reset();
        setIsModalOpen(true);
    };

    const onSubmit = async (data) => {
        try {
            await authService.register(data);
            toast.success('Usuario registrado exitosamente');
            setIsModalOpen(false);
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error al registrar usuario');
        }
    };

    const columns = [
        { header: 'Usuario', accessor: 'username' },
        { header: 'Nombre Completo', accessor: 'fullName' },
        { header: 'Email', accessor: 'email' },
        {
            header: 'Rol',
            render: (row) => (
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${row.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                    {row.role}
                </span>
            )
        },
        { header: 'Estado', render: (row) => row.status }
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Gestión de Usuarios</h1>
                <button
                    onClick={handleOpenModal}
                    className="btn btn-primary flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Nuevo Usuario
                </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                {loading ? (
                    <div className="p-8 text-center">Cargando...</div>
                ) : (
                    <Table
                        columns={columns}
                        data={users}
                    />
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Registrar Nuevo Usuario"
            >
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nombre de Usuario</label>
                        <input
                            {...register('username', { required: 'Requerido', minLength: { value: 3, message: 'Mínimo 3 caracteres' } })}
                            className="mt-1 input-field"
                        />
                        {errors.username && <span className="text-xs text-red-500">{errors.username.message}</span>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nombre Completo</label>
                        <input
                            {...register('fullName')}
                            className="mt-1 input-field"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            {...register('email', { required: 'Requerido' })}
                            className="mt-1 input-field"
                        />
                        {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Contraseña</label>
                        <input
                            type="password"
                            {...register('password', { required: 'Requerido', minLength: { value: 6, message: 'Mínimo 6 caracteres' } })}
                            className="mt-1 input-field"
                        />
                        {errors.password && <span className="text-xs text-red-500">{errors.password.message}</span>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Rol</label>
                        <select
                            {...register('role')}
                            className="mt-1 input-field"
                        >
                            <option value="vendedor">Vendedor</option>
                            <option value="admin">Administrador</option>
                        </select>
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
                            Registrar
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Users;
