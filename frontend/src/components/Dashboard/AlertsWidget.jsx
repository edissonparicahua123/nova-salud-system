import { AlertTriangle, PackageX, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const AlertsWidget = ({ lowStockCount }) => {
    return (
        <div className="glass-card rounded-2xl h-full flex flex-col">
            <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">Alertas del Sistema</h3>
            </div>

            <div className="p-6 flex-1 space-y-4">
                <div className="flex items-start p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-900/30">
                    <div className="p-2 bg-red-100 dark:bg-red-900/40 rounded-lg text-red-600 dark:text-red-400 mr-4">
                        <PackageX className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-sm font-bold text-red-900 dark:text-red-300">Stock Crítico</h4>
                        <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                            Hay <span className="font-bold text-lg">{lowStockCount}</span> productos por agotarse.
                        </p>
                        {lowStockCount > 0 && (
                            <Link
                                to="/alerts"
                                className="text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 mt-3 inline-flex items-center gap-1"
                            >
                                Ver productos <ArrowRight className="w-3 h-3" />
                            </Link>
                        )}
                    </div>
                </div>

                <div className="flex items-start p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-100 dark:border-amber-900/30">
                    <div className="p-2 bg-amber-100 dark:bg-amber-900/40 rounded-lg text-amber-600 dark:text-amber-400 mr-4">
                        <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-sm font-bold text-amber-900 dark:text-amber-300">Vencimientos</h4>
                        <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                            Revisar productos próximos a vencer.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AlertsWidget;
