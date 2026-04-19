import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchProducts } from '../api/productApi';
import { recordMovement } from '../api/inventoryApi';
import { DataTable, Button, Modal, SearchBar } from '../components/common';
import { Activity } from 'lucide-react';
import toast from 'react-hot-toast';

const Inventory = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [movementModal, setMovementModal] = useState(null); // holds product
  const [movementParams, setMovementParams] = useState({ type: 'IN', quantity: 0, notes: '' });

  const { data: pageData, isLoading } = useQuery(['products', search], () => fetchProducts({ search, size: 50 }));

  const movementMutation = useMutation(recordMovement, {
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      queryClient.invalidateQueries(['recentActivity']);
      toast.success('Stock movement recorded successfully');
      setMovementModal(null);
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to record movement'),
  });

  const columns = [
    { key: 'sku', label: 'SKU' },
    { key: 'name', label: 'Product Name' },
    { 
      key: 'stockLevel', 
      label: 'Current Stock',
      render: (row) => <strong className={row.stockLevel <= row.reorderPoint ? 'text-warning' : ''}>{row.stockLevel} units</strong>
    },
    {
      key: 'actions',
      label: 'Update Stock',
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => setMovementModal(row)}>
          <Activity size={16} /> Record Movement
        </Button>
      )
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Inventory Control</h1>
      </div>
      
      <div style={{ marginBottom: '1.5rem' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search product to update stock..." />
      </div>

      <DataTable data={pageData?.content} columns={columns} loading={isLoading} />

      <Modal
        open={!!movementModal}
        title={`Adjust Stock: ${movementModal?.name}`}
        onClose={() => setMovementModal(null)}
        onConfirm={() => {
          movementMutation.mutate({
            productId: movementModal.id,
            movementType: movementParams.type,
            quantity: Number(movementParams.quantity),
            notes: movementParams.notes
          });
        }}
        confirmText="Save Movement"
      >
        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label>Movement Type</label>
          <select 
            className="form-input" 
            value={movementParams.type} 
            onChange={(e) => setMovementParams({...movementParams, type: e.target.value})}
          >
            <option value="IN">Stock IN (Receive)</option>
            <option value="OUT">Stock OUT (Fulfill)</option>
            <option value="ADJUSTMENT">Adjustment (Audit)</option>
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label>Quantity</label>
          <input 
            type="number" 
            className="form-input" 
            value={movementParams.quantity}
            onChange={(e) => setMovementParams({...movementParams, quantity: e.target.value})}
            min="1"
          />
        </div>
        <div className="form-group">
          <label>Notes</label>
          <input 
            type="text" 
            className="form-input" 
            value={movementParams.notes}
            onChange={(e) => setMovementParams({...movementParams, notes: e.target.value})}
            placeholder="e.g. PO-1234 or Inventory Audit"
          />
        </div>
      </Modal>
    </div>
  );
};

export default Inventory;
