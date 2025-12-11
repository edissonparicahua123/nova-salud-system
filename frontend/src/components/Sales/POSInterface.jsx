import { useState, useEffect } from 'react';
import productService from '../../services/productService';
import customerService from '../../services/customerService';
import saleService from '../../services/saleService';
import Cart from './Cart';
import CategoryFilter from './CategoryFilter';
import { Search, User, CreditCard, Banknote, Smartphone, ScanBarcode } from 'lucide-react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

const POSInterface = () => {
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [cart, setCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('efectivo');
    const [amountPaid, setAmountPaid] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [catalogProducts, setCatalogProducts] = useState([]);

    // Fetch initial catalog products
    useEffect(() => {
        const fetchCatalog = async () => {
            try {
                const params = { limit: 20 };
                if (selectedCategory) params.category = selectedCategory;

                const data = await productService.getAll(params);
                setCatalogProducts(data.data);
            } catch (error) {
                console.error('Error fetching catalog:', error);
            }
        };
        fetchCatalog();
    }, [selectedCategory]);

    // Fetch products for search
    useEffect(() => {
        const fetchProducts = async () => {
            if (searchTerm.length < 2) return;
            try {
                const data = await productService.getAll({ search: searchTerm, limit: 10 });
                setProducts(data.data);
            } catch (error) {
                console.error(error);
            }
        };

        const delayDebounceFn = setTimeout(() => {
            fetchProducts();
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    // Fetch customers
    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const data = await customerService.getAll();
                setCustomers(data.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchCustomers();
    }, []);

    const addToCart = (product) => {
        if (product.stock <= 0) {
            toast.error('Producto sin stock');
            return;
        }

        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                if (existing.quantity >= product.stock) {
                    toast.warning('Stock máximo alcanzado');
                    return prev;
                }
                return prev.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
        setSearchTerm(''); // Clear search after adding
        setProducts([]);
    };

    const updateQuantity = (id, newQuantity) => {
        setCart(prev => prev.map(item =>
            item.id === id ? { ...item, quantity: newQuantity } : item
        ));
    };

    const removeFromCart = (id) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    // Calculations
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.18; // Assuming price includes tax, logic might vary
    const total = subtotal; // If price includes tax

    const handleCheckout = async () => {
        if (cart.length === 0) {
            toast.error('El carrito está vacío');
            return;
        }

        if (paymentMethod === 'efectivo' && parseFloat(amountPaid) < total) {
            toast.error('El monto pagado es insuficiente');
            return;
        }

        setLoading(true);
        try {
            const saleData = {
                customerId: selectedCustomer?.id || null,
                products: cart.map(item => ({
                    id: item.id,
                    quantity: item.quantity,
                    price: item.price,
                    discount: 0
                })),
                paymentMethod,
                amountPaid: parseFloat(amountPaid) || total,
                totalAmount: total
            };

            const response = await saleService.create(saleData);

            Swal.fire({
                icon: 'success',
                title: 'Venta Exitosa',
                text: `Venta ${response.data.saleNumber} registrada correctamente`,
                timer: 2000,
                showConfirmButton: false,
                showConfirmButton: false,
                background: '#fff',
                color: '#000'
            });

            // Reset POS
            setCart([]);
            setSelectedCustomer(null);
            setAmountPaid('');
            setPaymentMethod('efectivo');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error al procesar venta');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100vh-6rem)] gap-6 animate-fade-in">
            {/* Left Side: Product Search & Grid */}
            <div className="flex-1 flex flex-col gap-6 min-w-0">
                {/* Search Bar */}
                <div className="glass-card p-6 rounded-2xl border border-white/60 shadow-xl relative z-20">
                    <div className="relative group">
                        <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-primary-400 w-6 h-6 transition-colors group-focus-within:text-primary-600" />
                        <input
                            type="text"
                            placeholder="Buscar producto por nombre, código o escáner..."
                            className="pl-14 input-field text-lg py-5 rounded-2xl bg-gray-50/50 border-transparent focus:bg-white shadow-inner transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 bg-white rounded-xl shadow-sm text-primary-500 border border-gray-100">
                            <ScanBarcode className="w-6 h-6" />
                        </div>
                    </div>

                    {/* Search Results Dropdown (Only when searching) */}
                    {searchTerm.length >= 2 && products.length > 0 && (
                        <div className="absolute left-0 right-0 top-full mt-4 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/50 max-h-[500px] overflow-y-auto custom-scrollbar p-2 z-50">
                            {products.map(product => (
                                <div
                                    key={product.id}
                                    onClick={() => addToCart(product)}
                                    className={`p-4 hover:bg-primary-50 cursor-pointer rounded-xl flex justify-between items-center transition-all duration-200 group border border-transparent hover:border-primary-100 mb-2 last:mb-0 ${product.stock <= 0 ? 'opacity-50 pointer-events-none bg-gray-50' : ''}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${product.stock > 0 ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-400'}`}>
                                            <Banknote className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800 text-lg group-hover:text-primary-700 transition-colors">{product.name}</h4>
                                            <div className="flex items-center gap-3 text-sm text-gray-500">
                                                <span className="bg-gray-100 px-2 py-0.5 rounded-md font-mono text-xs">SKU: {product.sku}</span>
                                                <span className={`${product.stock < 10 ? 'text-red-500 font-bold' : 'text-green-600'}`}>
                                                    {product.stock} unid. disponibles
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="block font-bold text-xl text-primary-600">S/ {product.price}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Product Catalog Grid */}
                <div className="flex-1 flex flex-col min-h-0 gap-4">
                    <CategoryFilter
                        selectedCategory={selectedCategory}
                        onSelectCategory={setSelectedCategory}
                    />

                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                            {catalogProducts.map(product => (
                                <div
                                    key={product.id}
                                    onClick={() => addToCart(product)}
                                    className={`glass-card p-4 rounded-2xl cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all group border border-white/60 ${product.stock <= 0 ? 'opacity-60 grayscale' : ''}`}
                                >
                                    <div className="aspect-square rounded-xl bg-gray-50 mb-4 flex items-center justify-center group-hover:bg-primary-50 transition-colors relative overflow-hidden">
                                        {product.image ? (
                                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <Banknote className="w-12 h-12 text-gray-300 group-hover:text-primary-400 transition-colors" />
                                        )}
                                        {product.stock <= 0 && (
                                            <div className="absolute inset-0 bg-gray-900/10 flex items-center justify-center">
                                                <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">AGOTADO</span>
                                            </div>
                                        )}
                                    </div>
                                    <h4 className="font-bold text-gray-800 text-sm mb-1 line-clamp-2 h-10">{product.name}</h4>
                                    <div className="flex justify-between items-end">
                                        <div className="text-xs text-gray-500">
                                            Stock: <span className={product.stock < 5 ? 'text-red-500 font-bold' : ''}>{product.stock}</span>
                                        </div>
                                        <span className="font-bold text-lg text-primary-600">S/ {product.price}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {catalogProducts.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                <ScanBarcode className="w-16 h-16 mb-4 opacity-20" />
                                <p>No hay productos en esta categoría</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Side: Cart & Checkout */}
            <div className="w-full lg:w-[450px] flex flex-col gap-6">
                {/* Customer Selection */}
                <div className="glass-card p-5 rounded-2xl border border-white/60 shadow-lg">
                    <div className="flex items-center justify-between mb-3">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                            <User className="w-3 h-3" /> Cliente
                        </label>
                        {selectedCustomer && (
                            <button
                                onClick={() => setSelectedCustomer(null)}
                                className="text-xs text-red-500 hover:text-red-700 font-medium"
                            >
                                Desvincular
                            </button>
                        )}
                    </div>
                    <div className="relative">
                        <select
                            className="w-full pl-4 pr-10 py-3 bg-gray-50 border-none rounded-xl text-gray-700 font-medium focus:ring-2 focus:ring-primary-500/50 cursor-pointer hover:bg-gray-100 transition-colors appearance-none"
                            value={selectedCustomer?.id || ''}
                            onChange={(e) => {
                                const customer = customers.find(c => c.id === parseInt(e.target.value));
                                setSelectedCustomer(customer || null);
                            }}
                        >
                            <option value="">Cliente General (Público)</option>
                            {customers.map(c => (
                                <option key={c.id} value={c.id}>{c.name} - {c.documentNumber}</option>
                            ))}
                        </select>
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400">
                            <User className="w-5 h-5" />
                        </div>
                    </div>
                </div>

                {/* Cart */}
                <div className="flex-1 min-h-0 glass-card rounded-2xl overflow-hidden flex flex-col border border-white/60 shadow-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-b from-white/50 to-transparent pointer-events-none" />
                    <div className="relative flex-1 flex flex-col min-h-0">
                        <Cart
                            items={cart}
                            onUpdateQuantity={updateQuantity}
                            onRemove={removeFromCart}
                            total={total}
                            subtotal={subtotal}
                            discount={0}
                            tax={tax}
                        />
                    </div>
                </div>

                {/* Payment & Action */}
                <div className="glass-card p-6 rounded-2xl space-y-6 border border-white/60 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] relative z-10">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Método de Pago</label>
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { id: 'efectivo', icon: Banknote, label: 'Efectivo' },
                                { id: 'tarjeta', icon: CreditCard, label: 'Tarjeta' },
                                { id: 'yape', icon: Smartphone, label: 'Yape' }
                            ].map((method) => (
                                <button
                                    key={method.id}
                                    onClick={() => setPaymentMethod(method.id)}
                                    className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200 ${paymentMethod === method.id
                                        ? 'bg-primary-50 border-primary-500 text-primary-700 shadow-md transform scale-105'
                                        : 'border-transparent bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                                        }`}
                                >
                                    <method.icon className={`w-6 h-6 mb-1 ${paymentMethod === method.id ? 'text-primary-600' : 'text-gray-400'}`} />
                                    <span className="text-xs font-bold">{method.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {paymentMethod === 'efectivo' && (
                        <div className="animate-slide-up bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Monto Recibido</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 font-bold text-lg">S/</span>
                                <input
                                    type="number"
                                    className="w-full pl-10 pr-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-xl font-bold text-gray-800 focus:border-primary-500 focus:ring-0 transition-colors placeholder-gray-300"
                                    value={amountPaid}
                                    onChange={(e) => setAmountPaid(e.target.value)}
                                    placeholder="0.00"
                                />
                            </div>
                            {amountPaid && parseFloat(amountPaid) >= total && (
                                <div className="mt-3 flex justify-between items-center px-2">
                                    <span className="text-sm font-bold text-green-600">Vuelto a entregar:</span>
                                    <span className="text-xl font-bold text-green-600">S/ {(parseFloat(amountPaid) - total).toFixed(2)}</span>
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        onClick={handleCheckout}
                        disabled={loading || cart.length === 0}
                        className="w-full btn bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 text-white py-4 text-xl font-bold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 hover:-translate-y-1 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none rounded-xl flex items-center justify-center gap-3"
                    >
                        {loading ? (
                            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <span>COBRAR</span>
                                <span className="bg-white/20 px-2 py-0.5 rounded text-lg">S/ {total.toFixed(2)}</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default POSInterface;
