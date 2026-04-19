import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { createProduct } from '../api/productApi';
import { Button } from '../components/common';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import './Form.css';

const ProductSchema = Yup.object({
  name: Yup.string().required('Product name is required').min(2).max(100),
  sku: Yup.string().required('SKU is required'),
  category: Yup.string().required('Category is required'),
  price: Yup.number().required('Price is required').positive(),
  stockLevel: Yup.number().required('Stock level is required').integer().min(0),
  reorderPoint: Yup.number().required('Reorder point is required').integer().min(0),
  warehouseZone: Yup.string(),
  description: Yup.string().max(500),
});

const AddProduct = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation(createProduct, {
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      toast.success('Product added successfully!');
      navigate('/products');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add product');
    }
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft /></button>
          <h1>Add New Product</h1>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px' }}>
        <Formik
          initialValues={{
            name: '', sku: '', category: '', price: '',
            stockLevel: 0, reorderPoint: 10, warehouseZone: '', description: ''
          }}
          validationSchema={ProductSchema}
          onSubmit={(values, { setSubmitting }) => {
            mutation.mutate(values, {
              onSettled: () => setSubmitting(false)
            });
          }}
        >
          {({ isSubmitting }) => (
            <Form className="custom-form">
              <div className="form-grid">
                <div className="form-group">
                  <label>Product Name <span className="text-danger">*</span></label>
                  <Field name="name" type="text" className="form-input" placeholder="e.g. Heavy Duty Pallet" />
                  <ErrorMessage name="name" component="span" className="form-error" />
                </div>

                <div className="form-group">
                  <label>SKU <span className="text-danger">*</span></label>
                  <Field name="sku" type="text" className="form-input" placeholder="e.g. HDW-PLT-001" />
                  <ErrorMessage name="sku" component="span" className="form-error" />
                </div>

                <div className="form-group">
                  <label>Category <span className="text-danger">*</span></label>
                  <Field name="category" as="select" className="form-input">
                    <option value="">Select category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Tools">Tools & Equipment</option>
                    <option value="Consumables">Consumables</option>
                    <option value="Raw Materials">Raw Materials</option>
                    <option value="Finished Goods">Finished Goods</option>
                  </Field>
                  <ErrorMessage name="category" component="span" className="form-error" />
                </div>

                <div className="form-group">
                  <label>Unit Price ($) <span className="text-danger">*</span></label>
                  <Field name="price" type="number" step="0.01" className="form-input" />
                  <ErrorMessage name="price" component="span" className="form-error" />
                </div>

                <div className="form-group">
                  <label>Initial Stock Level <span className="text-danger">*</span></label>
                  <Field name="stockLevel" type="number" className="form-input" />
                  <ErrorMessage name="stockLevel" component="span" className="form-error" />
                </div>

                <div className="form-group">
                  <label>Reorder Point <span className="text-danger">*</span></label>
                  <Field name="reorderPoint" type="number" className="form-input" />
                  <ErrorMessage name="reorderPoint" component="span" className="form-error" />
                </div>

                <div className="form-group">
                  <label>Warehouse Zone</label>
                  <Field name="warehouseZone" as="select" className="form-input">
                    <option value="">Select zone (optional)</option>
                    <option value="A">Zone A — Receiving</option>
                    <option value="B">Zone B — Bulk Storage</option>
                    <option value="C">Zone C — Pick & Pack</option>
                    <option value="R">Zone R — Refrigerated</option>
                  </Field>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '1.5rem' }}>
                <label>Description</label>
                <Field name="description" as="textarea" className="form-input" rows={4} />
                <ErrorMessage name="description" component="span" className="form-error" />
              </div>

              <div className="form-actions" style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <Button type="button" variant="outline" onClick={() => navigate('/products')}>Cancel</Button>
                <Button type="submit" loading={isSubmitting}>Save Product</Button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default AddProduct;
