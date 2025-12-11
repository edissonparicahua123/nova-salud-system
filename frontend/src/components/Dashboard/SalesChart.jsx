import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const SalesChart = ({ data }) => {
    const chartData = {
        labels: data.map(d => new Date(d.date).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })),
        datasets: [
            {
                label: 'Ventas',
                data: data.map(d => d.total),
                borderColor: '#14b8a6', // Teal-500
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                    gradient.addColorStop(0, 'rgba(20, 184, 166, 0.5)');
                    gradient.addColorStop(1, 'rgba(20, 184, 166, 0.0)');
                    return gradient;
                },
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#ffffff',
                pointBorderColor: '#14b8a6',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }
        ]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: '#1e293b',
                padding: 12,
                titleFont: { size: 13, family: 'Inter' },
                bodyFont: { size: 13, family: 'Inter' },
                cornerRadius: 8,
                displayColors: false,
                callbacks: {
                    label: (context) => `S/ ${context.parsed.y.toFixed(2)}`
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: '#f1f5f9',
                    drawBorder: false
                },
                ticks: {
                    font: { size: 11, family: 'Inter' },
                    color: '#64748b',
                    callback: (value) => `S/ ${value}`
                }
            },
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    font: { size: 11, family: 'Inter' },
                    color: '#64748b'
                }
            }
        }
    };

    return (
        <div className="glass-card p-6 rounded-2xl h-[400px]">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">Resumen de Ventas</h3>
                    <p className="text-xs text-gray-500">Rendimiento de los últimos 7 días</p>
                </div>
                <select className="text-sm bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-600 py-2 px-3 cursor-pointer outline-none">
                    <option value="7days">Últimos 7 días</option>
                    <option value="30days">Últimos 30 días</option>
                </select>
            </div>
            <div className="h-[300px] w-full">
                <Line data={chartData} options={options} />
            </div>
        </div>
    );
};

export default SalesChart;
