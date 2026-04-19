import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { DataTable, SearchBar, Modal, StockBadge, Button } from '../components/common';
import { fetchProducts, deleteProduct } from '../api/productApi';
import { Edit2, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const Products = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [deleteModal, setDeleteModal] = useState(null);

  const { data: pageData, isLoading } = useQuery(['products', search], () => fetchProducts({ search, size: 50 }));

  const deleteMutation = useMutation(deleteProduct, {
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      toast.success('Product deleted successfully');
      setDeleteModal(null);
    },
    onError: () => toast.error('Failed to delete product'),
  });

  const columns = [
    { key: 'sku', label: 'SKU' },
    { key: 'name', label: 'Product Name' },
    { key: 'category', label: 'Category' },
    { key: 'warehouseZone', label: 'Zone' },
    {
      key: 'stockLevel',
      label: 'Stock',
      render: (row) => <StockBadge level={row.stockLevel} reorderPoint={row.reorderPoint} />
    },
    {
      key: 'price',
      label: 'Unit Price',
      render: (row) => `$${row.price.toFixed(2)}`
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="icon-btn text-blue" onClick={(e) => { e.stopPropagation(); navigate(`/products/${row.id}/edit`); }}>
            <Edit2 size={16} />
          </button>
          <button className="icon-btn text-danger" onClick={(e) => { e.stopPropagation(); setDeleteModal(row); }}>
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Products</h1>
        <Button onClick={() => navigate('/products/add')} icon={<Plus size={18} />}>Add Product</Button>
      </div>

      <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name or SKU..." />
      </div>

      <DataTable
        data={pageData?.content}
        columns={columns}
        loading={isLoading}
      />

      <Modal
        open={!!deleteModal}
        title="Delete Product"
        onClose={() => setDeleteModal(null)}
        onConfirm={() => deleteMutation.mutate(deleteModal?.id)}
        confirmText="Delete"
        confirmVariant="danger"
      >
        <p>Are you sure you want to delete <strong>{deleteModal?.name}</strong>?</p>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>This action cannot be undone.</p>
      </Modal>
    </div>
  );
};

export default Products;
