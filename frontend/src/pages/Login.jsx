import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { Lock, User, AlertCircle, Activity, ArrowRight } from 'lucide-react';

const Login = () => {
    const { login } = useAuth();
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const onSubmit = async (data) => {
        setIsLoading(true);
        setError('');

        const result = await login({
            login: data.login,
            password: data.password
        });

        if (!result.success) {
            setError(result.message);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Blobs - Cyan/Teal Theme */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary-300/30 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 animate-pulse" />
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-secondary-300/30 rounded-full blur-[100px] translate-x-1/2 translate-y-1/2 animate-pulse" style={{ animationDelay: '1s' }} />

            <div className="max-w-4xl w-full bg-white/80 backdrop-blur-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative z-10 border border-white/50 animate-fade-in">

                {/* Left Side - Hero */}
                <div className="md:w-1/2 bg-gradient-to-br from-primary-500 to-secondary-600 p-12 text-white flex flex-col justify-between relative overflow-hidden group">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80')] opacity-10 bg-cover bg-center transition-transform duration-1000 group-hover:scale-110" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="p-2.5 bg-white/20 backdrop-blur-md rounded-xl shadow-lg">
                                <Activity className="w-8 h-8" />
                            </div>
                            <span className="text-2xl font-bold tracking-tight">Nova Salud</span>
                        </div>

                        <h2 className="text-4xl font-bold mb-6 leading-tight">
                            Gestión Inteligente para tu Farmacia
                        </h2>
                        <p className="text-primary-50 text-lg leading-relaxed">
                            Controla tu inventario, ventas y clientes en un solo lugar con nuestra plataforma moderna.
                        </p>
                    </div>

                    <div className="relative z-10 mt-12">
                        <div className="flex items-center gap-4 text-sm font-medium text-primary-100">
                            <span>© 2025 Nova Salud</span>
                            <span className="w-1.5 h-1.5 bg-primary-300 rounded-full" />
                            <span>v1.0.0</span>
                        </div>
                    </div>
                </div>

                {/* Right Side - Form */}
                <div className="md:w-1/2 p-12 flex flex-col justify-center bg-white/50">
                    <div className="mb-8">
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">Bienvenido de nuevo</h3>
                        <p className="text-gray-500">Ingresa tus credenciales para acceder al sistema.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3 text-sm border border-red-100 animate-slide-up">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <p>{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Usuario
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    {...register('login', { required: 'Este campo es requerido' })}
                                    className="pl-11 block w-full rounded-xl border-gray-200 bg-white text-gray-900 shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent py-3.5 transition-all hover:bg-gray-50"
                                    placeholder="Ingresa tu usuario"
                                />
                            </div>
                            {errors.login && (
                                <p className="mt-1 text-xs text-red-600 font-medium">{errors.login.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Contraseña
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                                </div>
                                <input
                                    type="password"
                                    {...register('password', { required: 'La contraseña es requerida' })}
                                    className="pl-11 block w-full rounded-xl border-gray-200 bg-white text-gray-900 shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent py-3.5 transition-all hover:bg-gray-50"
                                    placeholder="••••••••"
                                />
                            </div>
                            {errors.password && (
                                <p className="mt-1 text-xs text-red-600 font-medium">{errors.password.message}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex items-center justify-center gap-2 py-4 px-4 border border-transparent rounded-xl shadow-lg shadow-primary-500/20 text-sm font-bold text-white bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            {isLoading ? 'Iniciando sesión...' : 'Ingresar al Sistema'}
                            {!isLoading && <ArrowRight className="w-4 h-4" />}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
