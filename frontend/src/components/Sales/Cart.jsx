import { Trash2, Minus, Plus, ShoppingCart } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const Cart = ({ items, onUpdateQuantity, onRemove, total, subtotal, tax }) => {
    if (items.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8">
                <div className="p-6 bg-gray-50 rounded-full mb-4 shadow-inner">
                    <ShoppingCart className="w-12 h-12 text-gray-300" />
                </div>
                <p className="font-medium text-lg text-gray-500">El carrito está vacío</p>
                <p className="text-sm text-gray-400 mt-1">Agregue productos para comenzar</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-gray-800 truncate text-sm">{item.name}</h4>
                            <p className="text-xs text-primary-600 font-bold mt-0.5">
                                {formatCurrency(item.price)}
                            </p>
                        </div>

                        <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-1 border border-gray-200">
                            <button
                                onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                className="w-6 h-6 flex items-center justify-center hover:bg-white rounded-md text-gray-500 shadow-sm transition-all"
                            >
                                <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-bold w-6 text-center text-gray-800 text-sm">{item.quantity}</span>
                            <button
                                onClick={() => onUpdateQuantity(item.id, Math.min(item.stock, item.quantity + 1))}
                                className="w-6 h-6 flex items-center justify-center hover:bg-white rounded-md text-gray-500 shadow-sm transition-all"
                            >
                                <Plus className="w-3 h-3" />
                            </button>
                        </div>

                        <button
                            onClick={() => onRemove(item.id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>

            <div className="p-6 bg-gray-50/80 border-t border-gray-100 backdrop-blur-sm">
                <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm text-gray-500">
                        <span>Subtotal</span>
                        <span className="font-medium text-gray-700">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-500">
                        <span>IGV (18%)</span>
                        <span className="font-medium text-gray-700">{formatCurrency(tax)}</span>
                    </div>
                </div>
                <div className="flex justify-between items-end pt-4 border-t border-gray-200 border-dashed">
                    <span className="text-lg font-bold text-gray-800">Total a Pagar</span>
                    <span className="text-3xl font-black text-primary-600 tracking-tight">{formatCurrency(total)}</span>
                </div>
            </div>
        </div>
    );
};

export default Cart;
