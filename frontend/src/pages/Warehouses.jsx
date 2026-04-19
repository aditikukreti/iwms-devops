import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchWarehouses } from '../api/warehouseApi';
import { DataTable, Button, SearchBar } from '../components/common';
import { Plus } from 'lucide-react';

const Warehouses = () => {
  const [search, setSearch] = useState('');
  const { data: warehouses, isLoading } = useQuery(['warehouses'], fetchWarehouses);

  const filteredWarehouses = warehouses?.filter(w => 
    w.name.toLowerCase().includes(search.toLowerCase()) || 
    w.code.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Warehouse Name' },
    { key: 'city', label: 'Location' },
    { 
      key: 'active', 
      label: 'Status',
      render: (row) => row.active ? <span className="text-green">Active</span> : <span className="text-danger">Inactive</span>
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Warehouses</h1>
        <Button icon={<Plus size={18} />}>Add Warehouse</Button>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search warehouses..." />
      </div>

      <DataTable data={filteredWarehouses} columns={columns} loading={isLoading} />
    </div>
  );
};

export default Warehouses;
