import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import '../../LoginView.css';
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend);

const ProductAnalysis = () => {
    let navigate = useNavigate();
    const [productSale, setProductSale] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const setProductSalesData = () => {
        setLoading(true);
        setError(null);
        
        fetch("http://localhost:9898/inventory/analysis")
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json();
            })
            .then((data) => {
                console.log("Raw API Response:", data);
                
                let formatted;
                
                // Handle different possible API response formats
                if (Array.isArray(data)) {
                    // If API returns array of objects
                    formatted = data.map(item => ({
                        productName: item.product_id || item.productName || item.productId,
                        totalSalesValue: parseFloat(item.totalSalesValue || item.transaction_value || 0)
                    }));
                } else if (typeof data === 'object') {
                    // If API returns object with product_id as keys
                    formatted = Object.entries(data).map(([productId, value]) => ({
                        productName: productId,
                        totalSalesValue: parseFloat(value) || 0
                    }));
                } else {
                    throw new Error("Unexpected data format from API");
                }
                
                // Sort by sales value (highest first)
                formatted.sort((a, b) => b.totalSalesValue - a.totalSalesValue);
                
                console.log("Formatted data:", formatted);
                setProductSale(formatted);
                setLoading(false);
            })
            .catch((error) => {
                console.error("Error fetching data:", error);
                setError(error.message);
                setLoading(false);
            });
    }

    useEffect(() => {
        setProductSalesData();
    }, []);

    // Helper function to format currency
    const formatCurrency = (value) => {
        const num = typeof value === 'number' ? value : parseFloat(value);
        return isNaN(num) ? '0.00' : num.toFixed(2);
    };

    // Calculate total sales
    const totalSales = productSale.reduce((sum, p) => sum + (p.totalSalesValue || 0), 0);

    // Prepare chart data
    const chartData = {
        labels: productSale.map((p) => p.productName),
        datasets: [
            {
                label: 'Sales Value',
                data: productSale.map((p) => p.totalSalesValue),
                backgroundColor: [
                    "#FF6384",
                    "#36A2EB",
                    "#FFCE56",
                    "#4BC0C0",
                    "#9966FF",
                    "#FF9F40",
                    "#FF6384",
                    "#C9CBCF",
                    "#4BC0C0",
                    "#FF6384"
                ],
                borderWidth: 2,
                borderColor: '#fff',
                hoverOffset: 4
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    padding: 15,
                    font: {
                        size: 12
                    }
                }
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = formatCurrency(context.parsed);
                        const percentage = ((context.parsed / totalSales) * 100).toFixed(1);
                        return `${label}: ₹${value} (${percentage}%)`;
                    }
                }
            }
        },
        maintainAspectRatio: true,
    };

    const returnBack = () => {
        navigate('/AdminMenu');
    }

    // Loading state
    if (loading) {
        return (
            <div className="p-4 max-w-xl mx-auto">
                <h3 className="text-2xl font-bold mb-4">Product Sale Dashboard</h3>
                <div className="text-center">
                    <div className="spinner-border" role="status">
                        <span className="sr-only">Loading...</span>
                    </div>
                    <p className="mt-2">Loading sales data...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="p-4 max-w-xl mx-auto">
                <h3 className="text-2xl font-bold mb-4">Product Sale Dashboard</h3>
                <div className="alert alert-danger" role="alert">
                    <h4 className="alert-heading">Error!</h4>
                    <p>{error}</p>
                    <hr />
                    <div className="mb-0">
                        <button 
                            onClick={() => setProductSalesData()} 
                            className="btn btn-primary mr-2"
                        >
                            Retry
                        </button>
                        <button 
                            onClick={() => returnBack()} 
                            className="btn btn-secondary"
                        >
                            Return to Menu
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // No data state
    if (productSale.length === 0) {
        return (
            <div className="p-4 max-w-xl mx-auto">
                <h3 className="text-2xl font-bold mb-4">Product Sale Dashboard</h3>
                <div className="alert alert-info" role="alert">
                    <h4 className="alert-heading">No Data</h4>
                    <p>No product sales data available at the moment.</p>
                    <hr />
                    <button 
                        onClick={() => returnBack()} 
                        className="btn btn-success"
                    >
                        Return to Menu
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 max-w-6xl mx-auto">
            <h3 className="text-2xl font-bold mb-4 text-center">Product Sale Dashboard</h3>
            
            {/* Summary Cards */}
            <div className="row mb-4">
                <div className="col-md-4">
                    <div className="card bg-primary text-white">
                        <div className="card-body">
                            <h5 className="card-title">Total Products</h5>
                            <h2>{productSale.length}</h2>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card bg-success text-white">
                        <div className="card-body">
                            <h5 className="card-title">Total Sales Value</h5>
                            <h2>₹{formatCurrency(totalSales)}</h2>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card bg-info text-white">
                        <div className="card-body">
                            <h5 className="card-title">Average Sale Value</h5>
                            <h2>₹{formatCurrency(totalSales / productSale.length)}</h2>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row">
                {/* Table Section */}
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-header bg-dark text-white">
                            <h5 className="mb-0">Sales Details</h5>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table table-striped table-hover mb-0">
                                    <thead className="table-dark">
                                        <tr>
                                            <th>#</th>
                                            <th>Product ID</th>
                                            <th className="text-right">Sales Amount (₹)</th>
                                            <th className="text-right">%</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productSale.map((p, i) => (
                                            <tr key={i}>
                                                <td>{i + 1}</td>
                                                <td>{p.productName}</td>
                                                <td className="text-right">
                                                    {formatCurrency(p.totalSalesValue)}
                                                </td>
                                                <td className="text-right">
                                                    {((p.totalSalesValue / totalSales) * 100).toFixed(1)}%
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="table-dark">
                                        <tr>
                                            <th colSpan="2">Total</th>
                                            <th className="text-right">
                                                {formatCurrency(totalSales)}
                                            </th>
                                            <th className="text-right">100%</th>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Chart Section */}
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-header bg-dark text-white">
                            <h5 className="mb-0">Sales Distribution</h5>
                        </div>
                        <div className="card-body">
                            <div style={{ maxWidth: "400px", margin: "0 auto" }}>
                                <Pie data={chartData} options={chartOptions} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="text-center mt-4">
                <button 
                    onClick={() => setProductSalesData()} 
                    className="btn btn-primary btn-lg mr-2"
                >
                    <i className="fas fa-refresh"></i> Refresh Data
                </button>
                <button 
                    onClick={() => returnBack()} 
                    className="btn btn-success btn-lg"
                >
                    <i className="fas fa-arrow-left"></i> Return to Menu
                </button>
            </div>
        </div>
    );
}

export default ProductAnalysis;