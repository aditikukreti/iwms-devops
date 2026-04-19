import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { InventoryValueChart, StockLevelChart, MovementChart } from '../components/charts';
import { StatCard, AlertBanner, RecentActivity } from '../components/common';
import { fetchRecentActivity } from '../api/inventoryApi';
import { fetchProducts, getLowStockProducts } from '../api/productApi';
import { fetchWarehouses } from '../api/warehouseApi';

const Dashboard = () => {
  // Aggregate stats (normally a backend dedicated endpoint would be better)
  const { data: activity } = useQuery(['recentActivity'], fetchRecentActivity);
  const { data: lowStock } = useQuery(['lowStockProducts'], () => getLowStockProducts({ size: 10 }));
  const { data: warehouses } = useQuery(['warehouses'], fetchWarehouses);
  
  // Note: For a real app with large data, these metrics should be calculated on the backend
  const { data: products } = useQuery(['allProducts'], () => fetchProducts({ size: 100 }));

  const totalValue = products?.content?.reduce((acc, p) => acc + (p.price * p.stockLevel), 0) || 0;
  
  // Dummy data for charts to show the layout since full backend aggregator isn't built
  const dummyValueData = [
    { category: 'Electronics', value: 45000 },
    { category: 'Tools', value: 12000 },
    { category: 'Raw Materials', value: 8500 },
    { category: 'Consumables', value: 3400 }
  ];

  const dummyMovementData = [
    { date: 'Mon', in: 120, out: 80 },
    { date: 'Tue', in: 50, out: 150 },
    { date: 'Wed', in: 200, out: 90 },
    { date: 'Thu', in: 10, out: 40 },
    { date: 'Fri', in: 300, out: 200 },
    { date: 'Sat', in: 0, out: 50 },
    { date: 'Sun', in: 0, out: 10 },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Dashboard Overview</h1>
      </div>

      {lowStock?.content?.length > 0 && (
        <AlertBanner
          type="warning"
          message={`${lowStock.content.length} items are below their reorder point`}
          items={lowStock.content}
        />
      )}

      {/* KPI Cards */}
      <div className="stats-grid">
        <StatCard
          title="Total Products (Unique)"
          value={products?.totalElements || 0}
          icon="📦"
          color="blue"
        />
        <StatCard
          title="Total Est. Value"
          value={`$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
          icon="💰"
          color="green"
        />
        <StatCard
          title="Low Stock Alerts"
          value={lowStock?.totalElements || 0}
          icon="⚠️"
          color="yellow"
        />
        <StatCard
          title="Active Warehouses"
          value={warehouses?.length || 0}
          icon="🏭"
          color="purple"
        />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Inventory Value by Category</h3>
          <InventoryValueChart data={dummyValueData} />
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Stock Levels — Top Products</h3>
          <StockLevelChart data={products?.content?.slice(0, 5) || []} />
        </div>
      </div>
      
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Stock Movement (Last 7 Days)</h3>
        <MovementChart data={dummyMovementData} />
      </div>

      {activity && <RecentActivity activities={activity} />}
    </div>
  );
};

export default Dashboard;
