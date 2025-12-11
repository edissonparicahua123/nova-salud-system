import POSInterface from '../components/Sales/POSInterface';

const PointOfSale = () => {
    return (
        <div className="h-full">
            <h1 className="text-2xl font-bold text-gray-800 mb-4 hidden">Punto de Venta</h1>
            <POSInterface />
        </div>
    );
};

export default PointOfSale;
