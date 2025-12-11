import { ArrowUp, ArrowDown, TrendingUp } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, trend }) => {
    const colorClasses = {
        blue: 'from-blue-500 to-cyan-500 shadow-blue-500/20',
        green: 'from-emerald-500 to-teal-500 shadow-emerald-500/20',
        yellow: 'from-amber-500 to-orange-500 shadow-amber-500/20',
        red: 'from-rose-500 to-pink-500 shadow-rose-500/20',
        purple: 'from-violet-500 to-purple-500 shadow-violet-500/20'
    };

    return (
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
            {/* Background Decoration */}
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${colorClasses[color]} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110`} />

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]} text-white shadow-lg`}>
                        <Icon className="w-6 h-6" />
                    </div>
                    {trend && (
                        <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-full ${trend > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {trend > 0 ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
                            {Math.abs(trend)}%
                        </div>
                    )}
                </div>

                <h3 className="text-3xl font-bold text-gray-800 tracking-tight">{value}</h3>
                <p className="text-sm font-medium text-gray-500 mt-1">{title}</p>
            </div>
        </div>
    );
};

export default StatCard;
