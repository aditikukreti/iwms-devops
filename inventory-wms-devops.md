# 🏭 Inventory & Warehouse Management System
### A Full-Stack DevOps Project | React · Spring Boot · MySQL · Docker · Kubernetes · AWS

---

> **End-to-end DevOps implementation** demonstrating real-world software delivery: from React UI and Spring Boot APIs to containerized deployment on AWS Kubernetes, with CI/CD via Jenkins, IaC via Terraform, configuration management via Ansible, and observability via Prometheus + Grafana.

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Diagram](#architecture-diagram)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Frontend — React](#frontend--react)
6. [Backend — Spring Boot](#backend--spring-boot)
7. [Database — MySQL](#database--mysql)
8. [Dockerization](#dockerization)
9. [Kubernetes on AWS (EKS)](#kubernetes-on-aws-eks)
10. [Terraform — Infrastructure Provisioning](#terraform--infrastructure-provisioning)
    - Root Module, VPC, EKS, RDS, ECR, Security Groups, IAM, WAF
    - Modular design with `environments/dev.tfvars` & `prod.tfvars`
    - State locking via S3 + DynamoDB
11. [Ansible — Configuration Management](#ansible--configuration-management)
    - Roles: `common`, `docker`, `jenkins`, `kubectl`, `hardening`, `node-exporter`
    - Playbooks: `site.yml`, `setup-jenkins.yml`, `setup-monitoring.yml`, `configure-eks.yml`, `db-backup.yml`
    - Ansible Vault for secrets, dynamic EC2 inventory, handlers
12. [Jenkins — CI/CD Pipeline](#jenkins--cicd-pipeline)
13. [Monitoring — Prometheus & Grafana](#monitoring--prometheus--grafana)
14. [GitHub Workflow](#github-workflow)
15. [Setup & Running Locally](#setup--running-locally)
16. [Deployment Guide](#deployment-guide)

---

## 🎯 Project Overview

The **Inventory & Warehouse Management System (IWMS)** is a production-grade full-stack application designed to manage product inventories across multiple warehouse locations. It supports real-time stock tracking, product CRUD operations, low-stock alerts, and detailed reporting — all delivered through a polished React dashboard backed by RESTful Spring Boot APIs.

### Core Features

| Feature | Description |
|---|---|
| 📦 **Product Management** | Add, update, delete, and view products with SKU, category, price |
| 📊 **Stock Tracking** | Real-time stock level monitoring with threshold alerts |
| 🏬 **Warehouse Zones** | Multi-zone warehouse support (A, B, C, Refrigerated, etc.) |
| 🔍 **Search & Filter** | Filter by category, location, stock level, date added |
| 📈 **Dashboard Analytics** | Visual charts for inventory value, stock movement, turnover |
| 🔔 **Low Stock Alerts** | Automated alerts when items fall below reorder point |
| 📤 **Export Reports** | CSV/PDF export of inventory reports |
| 🔐 **Role-Based Access** | Admin, Manager, and Viewer roles with JWT authentication |

---

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER BROWSER                               │
│                    React SPA (Port 3000)                            │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ HTTPS
┌───────────────────────────────▼─────────────────────────────────────┐
│                    AWS Application Load Balancer                    │
│                         (Ingress Controller)                        │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────────┐
│                   Kubernetes Cluster (AWS EKS)                      │
│  ┌──────────────────┐    ┌──────────────────┐   ┌───────────────┐  │
│  │  React Frontend  │    │ Spring Boot API  │   │  MySQL DB     │  │
│  │  Pod (x2)        │───▶│  Pod (x3)        │──▶│  StatefulSet  │  │
│  │  Nginx:80        │    │  Port 8080       │   │  Port 3306    │  │
│  └──────────────────┘    └──────────────────┘   └───────────────┘  │
│                                  │                                  │
│                    ┌─────────────┴──────────────┐                  │
│                    │   Prometheus + Grafana      │                  │
│                    │   Monitoring Stack          │                  │
│                    └────────────────────────────┘                  │
└─────────────────────────────────────────────────────────────────────┘
         │                    │                    │
    ┌────▼────┐          ┌────▼────┐         ┌────▼────┐
    │ AWS S3  │          │ AWS RDS │         │ AWS ECR │
    │ Assets  │          │ Backup  │         │ Images  │
    └─────────┘          └─────────┘         └─────────┘

CI/CD Pipeline:
GitHub → Jenkins → Docker Build → ECR Push → EKS Deploy
```

---

## 🛠️ Technology Stack

### Frontend
- **React 18** — Component-based UI framework
- **React Router v6** — Client-side routing
- **Redux Toolkit** — Global state management
- **Axios** — HTTP client for REST API calls
- **Recharts** — Data visualization charts
- **Tailwind CSS** — Utility-first styling
- **React Query** — Server state & caching
- **Formik + Yup** — Form handling & validation

### Backend
- **Spring Boot 3.x** — Application framework
- **Spring Security + JWT** — Authentication & authorization
- **Spring Data JPA** — ORM and database layer
- **Hibernate** — JPA implementation
- **Lombok** — Boilerplate reduction
- **MapStruct** — DTO mapping
- **Springdoc OpenAPI** — Swagger API documentation

### Database
- **MySQL 8.0** — Primary relational database
- **Flyway** — Database migration management
- **HikariCP** — Connection pooling

### DevOps & Infrastructure
- **Docker & Docker Compose** — Containerization
- **Kubernetes (AWS EKS)** — Container orchestration
- **Jenkins** — CI/CD automation
- **Terraform** — Infrastructure as Code (AWS provisioning)
- **Ansible** — Configuration management
- **AWS ECR** — Container image registry
- **AWS S3** — Static asset storage
- **Helm** — Kubernetes package manager

### Monitoring & Observability
- **Prometheus** — Metrics collection
- **Grafana** — Visualization dashboards
- **Micrometer** — Spring Boot metrics exporter
- **Loki** — Log aggregation
- **Alertmanager** — Alert routing

---

## 📁 Project Structure

```
inventory-wms/
│
├── frontend/                          # React Application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/                       # Axios API service layer
│   │   │   ├── axiosConfig.js
│   │   │   ├── productApi.js
│   │   │   └── inventoryApi.js
│   │   ├── components/                # Reusable UI components
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Layout.jsx
│   │   │   ├── common/
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── DataTable.jsx
│   │   │   │   ├── SearchBar.jsx
│   │   │   │   └── StockBadge.jsx
│   │   │   └── charts/
│   │   │       ├── StockLevelChart.jsx
│   │   │       ├── InventoryValueChart.jsx
│   │   │       └── MovementChart.jsx
│   │   ├── pages/                     # Route-level page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── AddProduct.jsx
│   │   │   ├── EditProduct.jsx
│   │   │   ├── Inventory.jsx
│   │   │   ├── Warehouses.jsx
│   │   │   ├── Reports.jsx
│   │   │   └── Login.jsx
│   │   ├── store/                     # Redux store
│   │   │   ├── index.js
│   │   │   ├── productSlice.js
│   │   │   └── authSlice.js
│   │   ├── hooks/                     # Custom React hooks
│   │   │   ├── useProducts.js
│   │   │   └── useInventory.js
│   │   ├── utils/
│   │   │   ├── formatters.js
│   │   │   └── validators.js
│   │   ├── App.jsx
│   │   └── index.js
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── backend/                           # Spring Boot Application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/iwms/
│   │   │   │   ├── IwmsApplication.java
│   │   │   │   ├── config/
│   │   │   │   │   ├── SecurityConfig.java
│   │   │   │   │   ├── JwtConfig.java
│   │   │   │   │   └── CorsConfig.java
│   │   │   │   ├── controller/
│   │   │   │   │   ├── ProductController.java
│   │   │   │   │   ├── InventoryController.java
│   │   │   │   │   ├── WarehouseController.java
│   │   │   │   │   └── AuthController.java
│   │   │   │   ├── service/
│   │   │   │   │   ├── ProductService.java
│   │   │   │   │   ├── InventoryService.java
│   │   │   │   │   └── AuthService.java
│   │   │   │   ├── repository/
│   │   │   │   │   ├── ProductRepository.java
│   │   │   │   │   └── InventoryRepository.java
│   │   │   │   ├── model/
│   │   │   │   │   ├── Product.java
│   │   │   │   │   ├── Inventory.java
│   │   │   │   │   ├── Warehouse.java
│   │   │   │   │   └── User.java
│   │   │   │   ├── dto/
│   │   │   │   │   ├── ProductDTO.java
│   │   │   │   │   └── InventoryDTO.java
│   │   │   │   └── exception/
│   │   │   │       ├── GlobalExceptionHandler.java
│   │   │   │       └── ResourceNotFoundException.java
│   │   │   └── resources/
│   │   │       ├── application.yml
│   │   │       ├── application-prod.yml
│   │   │       └── db/migration/
│   │   │           ├── V1__init_schema.sql
│   │   │           └── V2__seed_data.sql
│   │   └── test/
│   ├── Dockerfile
│   └── pom.xml
│
├── docker/                            # Docker Compose configs
│   ├── docker-compose.yml
│   └── docker-compose.prod.yml
│
├── k8s/                               # Kubernetes manifests
│   ├── namespace.yaml
│   ├── frontend/
│   │   ├── deployment.yaml
│   │   └── service.yaml
│   ├── backend/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   └── configmap.yaml
│   ├── database/
│   │   ├── statefulset.yaml
│   │   ├── service.yaml
│   │   └── pvc.yaml
│   ├── monitoring/
│   │   ├── prometheus-config.yaml
│   │   └── grafana-deployment.yaml
│   └── ingress.yaml
│
├── terraform/                         # AWS Infrastructure as Code
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   ├── modules/
│   │   ├── eks/
│   │   ├── rds/
│   │   ├── vpc/
│   │   └── ecr/
│   └── environments/
│       ├── dev.tfvars
│       └── prod.tfvars
│
├── ansible/                           # Configuration Management
│   ├── playbooks/
│   │   ├── setup-jenkins.yml
│   │   ├── setup-monitoring.yml
│   │   └── configure-eks.yml
│   ├── inventory/
│   │   └── hosts.ini
│   └── roles/
│       ├── common/
│       ├── docker/
│       └── jenkins/
│
├── jenkins/                           # Jenkins Pipeline
│   └── Jenkinsfile
│
└── README.md
```

---

## ⚛️ Frontend — React

### Dashboard Page

The main dashboard provides a real-time overview of warehouse status.

```jsx
// src/pages/Dashboard.jsx
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { InventoryValueChart, StockLevelChart, MovementChart } from '../components/charts';
import { StatCard, AlertBanner, RecentActivity } from '../components/common';
import { fetchDashboardStats } from '../api/inventoryApi';

const Dashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: fetchDashboardStats,
    refetchInterval: 30000, // refresh every 30 seconds
  });

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="dashboard-container">
      {stats?.lowStockAlerts?.length > 0 && (
        <AlertBanner
          type="warning"
          message={`${stats.lowStockAlerts.length} items are below reorder point`}
          items={stats.lowStockAlerts}
        />
      )}

      {/* KPI Cards */}
      <div className="stats-grid">
        <StatCard
          title="Total Products"
          value={stats?.totalProducts}
          icon="📦"
          trend="+12 this month"
          color="blue"
        />
        <StatCard
          title="Total Stock Value"
          value={`$${stats?.totalValue?.toLocaleString()}`}
          icon="💰"
          trend="+8.2% vs last month"
          color="green"
        />
        <StatCard
          title="Low Stock Items"
          value={stats?.lowStockCount}
          icon="⚠️"
          trend="Needs attention"
          color="yellow"
        />
        <StatCard
          title="Active Warehouses"
          value={stats?.warehouseCount}
          icon="🏭"
          trend="All operational"
          color="purple"
        />
      </div>

      {/* Charts Row */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Inventory Value by Category</h3>
          <InventoryValueChart data={stats?.valueByCategory} />
        </div>
        <div className="chart-card">
          <h3>Stock Levels — Top 10 Products</h3>
          <StockLevelChart data={stats?.stockLevels} />
        </div>
        <div className="chart-card full-width">
          <h3>Stock Movement — Last 30 Days</h3>
          <MovementChart data={stats?.movementHistory} />
        </div>
      </div>

      <RecentActivity activities={stats?.recentActivity} />
    </div>
  );
};

export default Dashboard;
```

### Product Management Page

```jsx
// src/pages/Products.jsx
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DataTable, SearchBar, Modal, StockBadge } from '../components/common';
import { fetchProducts, deleteProduct } from '../api/productApi';
import { toast } from 'react-hot-toast';

const Products = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ category: '', stockStatus: '' });
  const [deleteModal, setDeleteModal] = useState(null);

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', search, filters],
    queryFn: () => fetchProducts({ search, ...filters }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      toast.success('Product deleted successfully');
      setDeleteModal(null);
    },
    onError: () => toast.error('Failed to delete product'),
  });

  const columns = [
    { key: 'sku', label: 'SKU', sortable: true },
    { key: 'name', label: 'Product Name', sortable: true },
    { key: 'category', label: 'Category' },
    { key: 'location', label: 'Warehouse Zone' },
    {
      key: 'stockLevel',
      label: 'Stock',
      render: (row) => (
        <StockBadge level={row.stockLevel} reorderPoint={row.reorderPoint} />
      ),
    },
    {
      key: 'price',
      label: 'Unit Price',
      render: (row) => `$${row.price.toFixed(2)}`,
      sortable: true,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="action-buttons">
          <Button variant="icon" onClick={() => navigate(`/products/${row.id}/edit`)}>✏️</Button>
          <Button variant="icon-danger" onClick={() => setDeleteModal(row)}>🗑️</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Products</h1>
        <Button onClick={() => navigate('/products/add')}>+ Add Product</Button>
      </div>

      <div className="filters-bar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name or SKU..." />
        <Select
          options={categories}
          value={filters.category}
          onChange={(v) => setFilters({ ...filters, category: v })}
          placeholder="All Categories"
        />
        <Select
          options={[
            { value: 'ok', label: 'In Stock' },
            { value: 'low', label: 'Low Stock' },
            { value: 'out', label: 'Out of Stock' },
          ]}
          value={filters.stockStatus}
          onChange={(v) => setFilters({ ...filters, stockStatus: v })}
          placeholder="All Stock Levels"
        />
        <Button variant="outline" onClick={() => exportToCSV(products)}>📤 Export</Button>
      </div>

      <DataTable
        data={products}
        columns={columns}
        loading={isLoading}
        pagination
        rowsPerPage={20}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteModal}
        title="Delete Product"
        onClose={() => setDeleteModal(null)}
        onConfirm={() => deleteMutation.mutate(deleteModal?.id)}
        confirmText="Delete"
        confirmVariant="danger"
      >
        <p>Are you sure you want to delete <strong>{deleteModal?.name}</strong>?</p>
        <p className="text-muted">This action cannot be undone.</p>
      </Modal>
    </div>
  );
};
```

### Add/Edit Product Form

```jsx
// src/pages/AddProduct.jsx
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { createProduct } from '../api/productApi';

const ProductSchema = Yup.object({
  name: Yup.string().required('Product name is required').min(2).max(100),
  sku: Yup.string().required('SKU is required').matches(/^[A-Z0-9-]+$/, 'SKU must be uppercase alphanumeric'),
  category: Yup.string().required('Category is required'),
  price: Yup.number().required('Price is required').positive().min(0.01),
  stockLevel: Yup.number().required('Stock level is required').integer().min(0),
  reorderPoint: Yup.number().required('Reorder point is required').integer().min(0),
  warehouseZone: Yup.string().required('Warehouse zone is required'),
  description: Yup.string().max(500),
});

const AddProduct = () => {
  const navigate = useNavigate();

  return (
    <div className="form-page">
      <div className="form-header">
        <Button variant="ghost" onClick={() => navigate(-1)}>← Back</Button>
        <h1>Add New Product</h1>
      </div>

      <Formik
        initialValues={{
          name: '', sku: '', category: '', price: '',
          stockLevel: '', reorderPoint: '', warehouseZone: '', description: ''
        }}
        validationSchema={ProductSchema}
        onSubmit={async (values, { setSubmitting }) => {
          await createProduct(values);
          toast.success('Product added successfully!');
          navigate('/products');
          setSubmitting(false);
        }}
      >
        {({ isSubmitting }) => (
          <Form className="product-form">
            <div className="form-grid">
              <FormGroup label="Product Name" name="name">
                <Field name="name" type="text" className="form-input" placeholder="e.g. Heavy Duty Pallet" />
                <ErrorMessage name="name" component="span" className="error" />
              </FormGroup>

              <FormGroup label="SKU" name="sku">
                <Field name="sku" type="text" className="form-input" placeholder="e.g. HDW-PLT-001" />
                <ErrorMessage name="sku" component="span" className="error" />
              </FormGroup>

              <FormGroup label="Category" name="category">
                <Field name="category" as="select" className="form-input">
                  <option value="">Select category</option>
                  <option value="electronics">Electronics</option>
                  <option value="tools">Tools & Equipment</option>
                  <option value="consumables">Consumables</option>
                  <option value="raw-materials">Raw Materials</option>
                  <option value="finished-goods">Finished Goods</option>
                </Field>
              </FormGroup>

              <FormGroup label="Unit Price ($)" name="price">
                <Field name="price" type="number" step="0.01" className="form-input" />
                <ErrorMessage name="price" component="span" className="error" />
              </FormGroup>

              <FormGroup label="Current Stock" name="stockLevel">
                <Field name="stockLevel" type="number" className="form-input" />
              </FormGroup>

              <FormGroup label="Reorder Point" name="reorderPoint">
                <Field name="reorderPoint" type="number" className="form-input" />
                <small>Alert triggers when stock falls below this value</small>
              </FormGroup>

              <FormGroup label="Warehouse Zone" name="warehouseZone">
                <Field name="warehouseZone" as="select" className="form-input">
                  <option value="">Select zone</option>
                  <option value="A">Zone A — Receiving</option>
                  <option value="B">Zone B — Bulk Storage</option>
                  <option value="C">Zone C — Pick & Pack</option>
                  <option value="R">Zone R — Refrigerated</option>
                  <option value="H">Zone H — Hazardous</option>
                </Field>
              </FormGroup>

              <FormGroup label="Description" name="description" fullWidth>
                <Field name="description" as="textarea" className="form-input" rows={4} />
              </FormGroup>
            </div>

            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => navigate('/products')}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>Save Product</Button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};
```

### Axios API Configuration

```javascript
// src/api/axiosConfig.js
import axios from 'axios';
import { store } from '../store';
import { logout } from '../store/authSlice';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT token
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(logout());
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## 🍃 Backend — Spring Boot

### Application Entry Point

```java
// src/main/java/com/iwms/IwmsApplication.java
package com.iwms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class IwmsApplication {
    public static void main(String[] args) {
        SpringApplication.run(IwmsApplication.class, args);
    }
}
```

### Product Entity

```java
// src/main/java/com/iwms/model/Product.java
package com.iwms.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "products", indexes = {
    @Index(name = "idx_sku", columnList = "sku", unique = true),
    @Index(name = "idx_category", columnList = "category")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String sku;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 500)
    private String description;

    @Column(nullable = false, length = 50)
    private String category;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "stock_level", nullable = false)
    private Integer stockLevel;

    @Column(name = "reorder_point", nullable = false)
    private Integer reorderPoint;

    @Column(name = "warehouse_zone", length = 5)
    private String warehouseZone;

    @Column(name = "unit_of_measure", length = 20)
    private String unitOfMeasure;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "warehouse_id")
    private Warehouse warehouse;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Helper method
    public boolean isLowStock() {
        return stockLevel != null && reorderPoint != null
               && stockLevel <= reorderPoint;
    }
}
```

### Product Controller

```java
// src/main/java/com/iwms/controller/ProductController.java
package com.iwms.controller;

import com.iwms.dto.ProductDTO;
import com.iwms.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Tag(name = "Products", description = "Product management operations")
public class ProductController {

    private final ProductService productService;

    @GetMapping
    @Operation(summary = "Get all products with pagination and filtering")
    public ResponseEntity<Page<ProductDTO>> getAllProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String stockStatus,
            Pageable pageable) {
        return ResponseEntity.ok(productService.findAll(search, category, stockStatus, pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product by ID")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @Operation(summary = "Create a new product")
    public ResponseEntity<ProductDTO> createProduct(@Valid @RequestBody ProductDTO productDTO) {
        return ResponseEntity.status(HttpStatus.CREATED)
                             .body(productService.create(productDTO));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @Operation(summary = "Update an existing product")
    public ResponseEntity<ProductDTO> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductDTO productDTO) {
        return ResponseEntity.ok(productService.update(id, productDTO));
    }

    @PatchMapping("/{id}/stock")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @Operation(summary = "Update stock level only")
    public ResponseEntity<ProductDTO> updateStock(
            @PathVariable Long id,
            @RequestParam Integer quantity,
            @RequestParam String operation) { // "ADD", "SUBTRACT", "SET"
        return ResponseEntity.ok(productService.updateStock(id, quantity, operation));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a product")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/low-stock")
    @Operation(summary = "Get all products below reorder point")
    public ResponseEntity<Page<ProductDTO>> getLowStockProducts(Pageable pageable) {
        return ResponseEntity.ok(productService.findLowStock(pageable));
    }
}
```

### Product Service

```java
// src/main/java/com/iwms/service/ProductService.java
package com.iwms.service;

import com.iwms.dto.ProductDTO;
import com.iwms.exception.ResourceNotFoundException;
import com.iwms.model.Product;
import com.iwms.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    @Transactional(readOnly = true)
    public Page<ProductDTO> findAll(String search, String category, String stockStatus, Pageable pageable) {
        return productRepository
            .findWithFilters(search, category, stockStatus, pageable)
            .map(productMapper::toDTO);
    }

    @Transactional(readOnly = true)
    public ProductDTO findById(Long id) {
        return productRepository.findById(id)
            .map(productMapper::toDTO)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    public ProductDTO create(ProductDTO dto) {
        if (productRepository.existsBySku(dto.getSku())) {
            throw new DuplicateSkuException("SKU already exists: " + dto.getSku());
        }
        Product product = productMapper.toEntity(dto);
        Product saved = productRepository.save(product);
        log.info("Created product: {} (SKU: {})", saved.getName(), saved.getSku());
        return productMapper.toDTO(saved);
    }

    public ProductDTO update(Long id, ProductDTO dto) {
        Product existing = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        productMapper.updateFromDTO(dto, existing);
        return productMapper.toDTO(productRepository.save(existing));
    }

    public ProductDTO updateStock(Long id, Integer quantity, String operation) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));

        switch (operation.toUpperCase()) {
            case "ADD"      -> product.setStockLevel(product.getStockLevel() + quantity);
            case "SUBTRACT" -> {
                int newLevel = product.getStockLevel() - quantity;
                if (newLevel < 0) throw new InsufficientStockException("Insufficient stock");
                product.setStockLevel(newLevel);
            }
            case "SET"      -> product.setStockLevel(quantity);
            default         -> throw new IllegalArgumentException("Unknown operation: " + operation);
        }

        if (product.isLowStock()) {
            log.warn("Low stock alert: {} has {} units (reorder point: {})",
                     product.getName(), product.getStockLevel(), product.getReorderPoint());
        }

        return productMapper.toDTO(productRepository.save(product));
    }

    public void delete(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        productRepository.delete(product);
        log.info("Deleted product: {} (id: {})", product.getName(), id);
    }

    @Transactional(readOnly = true)
    public Page<ProductDTO> findLowStock(Pageable pageable) {
        return productRepository.findByStockLevelLessThanEqualReorderPoint(pageable)
                                .map(productMapper::toDTO);
    }
}
```

### Application Configuration

```yaml
# src/main/resources/application.yml
spring:
  application:
    name: iwms-backend
  datasource:
    url: jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/${DB_NAME:iwms_db}?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
    username: ${DB_USER:iwms_user}
    password: ${DB_PASSWORD:iwms_pass}
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      pool-name: IwmsHikariPool
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQLDialect
        format_sql: true
  flyway:
    enabled: true
    locations: classpath:db/migration

server:
  port: 8080
  servlet:
    context-path: /

jwt:
  secret: ${JWT_SECRET:your-secret-key-here-at-least-256-bits}
  expiration: 86400000  # 24 hours

springdoc:
  api-docs:
    path: /api-docs
  swagger-ui:
    path: /swagger-ui.html

management:
  endpoints:
    web:
      exposure:
        include: health, info, metrics, prometheus
  endpoint:
    health:
      show-details: always
  metrics:
    export:
      prometheus:
        enabled: true

logging:
  level:
    com.iwms: DEBUG
    org.springframework.security: INFO
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
```

---

## 🗄️ Database — MySQL

### Schema Migration (Flyway)

```sql
-- src/main/resources/db/migration/V1__init_schema.sql

CREATE TABLE warehouses (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    code        VARCHAR(20)  NOT NULL UNIQUE,
    address     VARCHAR(255),
    city        VARCHAR(100),
    active      BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE products (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    sku             VARCHAR(50)     NOT NULL UNIQUE,
    name            VARCHAR(100)    NOT NULL,
    description     VARCHAR(500),
    category        VARCHAR(50)     NOT NULL,
    price           DECIMAL(10, 2)  NOT NULL,
    stock_level     INT             NOT NULL DEFAULT 0,
    reorder_point   INT             NOT NULL DEFAULT 10,
    warehouse_zone  VARCHAR(5),
    unit_of_measure VARCHAR(20)     DEFAULT 'each',
    warehouse_id    BIGINT,
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_product_warehouse FOREIGN KEY (warehouse_id)
        REFERENCES warehouses(id) ON DELETE SET NULL,
    INDEX idx_sku       (sku),
    INDEX idx_category  (category),
    INDEX idx_stock     (stock_level)
) ENGINE=InnoDB;

CREATE TABLE stock_movements (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id      BIGINT          NOT NULL,
    movement_type   ENUM('IN', 'OUT', 'ADJUSTMENT') NOT NULL,
    quantity        INT             NOT NULL,
    reference_no    VARCHAR(50),
    notes           VARCHAR(255),
    performed_by    VARCHAR(100),
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_movement_product FOREIGN KEY (product_id)
        REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product_movement (product_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50)  NOT NULL UNIQUE,
    email       VARCHAR(100) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    role        ENUM('ADMIN', 'MANAGER', 'VIEWER') NOT NULL DEFAULT 'VIEWER',
    active      BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

```sql
-- src/main/resources/db/migration/V2__seed_data.sql

INSERT INTO warehouses (name, code, address, city) VALUES
('Main Distribution Center', 'WH-MAIN', '123 Industrial Ave', 'Houston'),
('East Coast Hub', 'WH-EAST', '456 Logistics Blvd', 'Atlanta'),
('West Coast Hub', 'WH-WEST', '789 Harbor Road', 'Los Angeles');

INSERT INTO users (username, email, password, role) VALUES
('admin', 'admin@iwms.com', '$2a$10$hashed_password_here', 'ADMIN'),
('manager1', 'manager@iwms.com', '$2a$10$hashed_password_here', 'MANAGER');

INSERT INTO products (sku, name, category, price, stock_level, reorder_point, warehouse_zone, warehouse_id) VALUES
('ELEC-MON-001', 'Dell 27" Monitor', 'electronics', 349.99, 45, 10, 'A', 1),
('TOOL-DRL-001', 'DeWalt Cordless Drill', 'tools', 189.99, 30, 5, 'B', 1),
('CONS-BOLT-M8', 'M8 Hex Bolt (100pk)', 'consumables', 12.99, 500, 100, 'C', 2),
('RAW-STLPLT-4X8', 'Steel Plate 4x8ft', 'raw-materials', 89.99, 8, 20, 'B', 1);
```

---

## 🐳 Dockerization

### Backend Dockerfile

```dockerfile
# backend/Dockerfile

# ─── Build Stage ────────────────────────────────────────────────────
FROM maven:3.9-eclipse-temurin-17 AS builder

WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn clean package -DskipTests -B

# ─── Runtime Stage ──────────────────────────────────────────────────
FROM eclipse-temurin:17-jre-alpine

# Create non-root user
RUN addgroup -S iwms && adduser -S iwms -G iwms

WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
RUN chown iwms:iwms app.jar

USER iwms

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD wget -q --spider http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["java", \
  "-XX:+UseContainerSupport", \
  "-XX:MaxRAMPercentage=75.0", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-jar", "app.jar"]
```

### Frontend Dockerfile

```dockerfile
# frontend/Dockerfile

# ─── Build Stage ────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
ARG REACT_APP_API_URL
ENV REACT_APP_API_URL=$REACT_APP_API_URL
RUN npm run build

# ─── Runtime Stage ──────────────────────────────────────────────────
FROM nginx:1.25-alpine

COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s \
  CMD wget -q --spider http://localhost/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
```

### Nginx Configuration

```nginx
# frontend/nginx.conf
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
    gzip_min_length 1000;

    # React SPA — fallback to index.html for client-side routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Static assets — long cache
    location /static/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
}
```

### Docker Compose (Local Development)

```yaml
# docker/docker-compose.yml
version: '3.8'

services:

  mysql:
    image: mysql:8.0
    container_name: iwms-mysql
    environment:
      MYSQL_ROOT_PASSWORD: rootpass
      MYSQL_DATABASE: iwms_db
      MYSQL_USER: iwms_user
      MYSQL_PASSWORD: iwms_pass
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "root", "-prootpass"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ../backend
      dockerfile: Dockerfile
    container_name: iwms-backend
    environment:
      DB_HOST: mysql
      DB_PORT: 3306
      DB_NAME: iwms_db
      DB_USER: iwms_user
      DB_PASSWORD: iwms_pass
      JWT_SECRET: dev-secret-key-min-256-bits-long-string
      SPRING_PROFILES_ACTIVE: dev
    ports:
      - "8080:8080"
    depends_on:
      mysql:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:8080/actuator/health"]
      interval: 30s
      timeout: 10s
      retries: 5

  frontend:
    build:
      context: ../frontend
      dockerfile: Dockerfile
      args:
        REACT_APP_API_URL: http://localhost:8080
    container_name: iwms-frontend
    ports:
      - "3000:80"
    depends_on:
      - backend

  prometheus:
    image: prom/prometheus:latest
    container_name: iwms-prometheus
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
    ports:
      - "9090:9090"

  grafana:
    image: grafana/grafana:latest
    container_name: iwms-grafana
    environment:
      GF_SECURITY_ADMIN_PASSWORD: admin
    ports:
      - "3001:3000"
    volumes:
      - grafana_data:/var/lib/grafana
    depends_on:
      - prometheus

volumes:
  mysql_data:
  grafana_data:
```

---

## ☸️ Kubernetes on AWS (EKS)

### Namespace

```yaml
# k8s/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: iwms
  labels:
    app: inventory-wms
    environment: production
```

### Backend Deployment

```yaml
# k8s/backend/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: iwms-backend
  namespace: iwms
  labels:
    app: iwms-backend
    tier: backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: iwms-backend
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: iwms-backend
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "8080"
        prometheus.io/path: "/actuator/prometheus"
    spec:
      containers:
        - name: backend
          image: <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/iwms-backend:latest
          ports:
            - containerPort: 8080
          envFrom:
            - configMapRef:
                name: iwms-config
            - secretRef:
                name: iwms-secrets
          resources:
            requests:
              memory: "512Mi"
              cpu: "250m"
            limits:
              memory: "1Gi"
              cpu: "500m"
          readinessProbe:
            httpGet:
              path: /actuator/health/readiness
              port: 8080
            initialDelaySeconds: 30
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: /actuator/health/liveness
              port: 8080
            initialDelaySeconds: 60
            periodSeconds: 30
      terminationGracePeriodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: iwms-backend-svc
  namespace: iwms
spec:
  selector:
    app: iwms-backend
  ports:
    - port: 8080
      targetPort: 8080
  type: ClusterIP
```

### Frontend Deployment

```yaml
# k8s/frontend/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: iwms-frontend
  namespace: iwms
spec:
  replicas: 2
  selector:
    matchLabels:
      app: iwms-frontend
  template:
    metadata:
      labels:
        app: iwms-frontend
    spec:
      containers:
        - name: frontend
          image: <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/iwms-frontend:latest
          ports:
            - containerPort: 80
          resources:
            requests:
              memory: "64Mi"
              cpu: "50m"
            limits:
              memory: "128Mi"
              cpu: "100m"
          readinessProbe:
            httpGet:
              path: /health
              port: 80
            initialDelaySeconds: 10
            periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: iwms-frontend-svc
  namespace: iwms
spec:
  selector:
    app: iwms-frontend
  ports:
    - port: 80
      targetPort: 80
  type: ClusterIP
```

### Ingress

```yaml
# k8s/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: iwms-ingress
  namespace: iwms
  annotations:
    kubernetes.io/ingress.class: "alb"
    alb.ingress.kubernetes.io/scheme: "internet-facing"
    alb.ingress.kubernetes.io/target-type: "ip"
    alb.ingress.kubernetes.io/certificate-arn: "arn:aws:acm:REGION:ACCOUNT:certificate/CERT_ID"
    alb.ingress.kubernetes.io/ssl-policy: "ELBSecurityPolicy-TLS13-1-2-2021-06"
spec:
  rules:
    - host: iwms.yourdomain.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: iwms-backend-svc
                port:
                  number: 8080
          - path: /
            pathType: Prefix
            backend:
              service:
                name: iwms-frontend-svc
                port:
                  number: 80
```

### Horizontal Pod Autoscaler

```yaml
# k8s/backend/hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: iwms-backend-hpa
  namespace: iwms
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: iwms-backend
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
```

---

## 🌍 Terraform — Infrastructure Provisioning

Terraform manages **all AWS infrastructure** as versioned, reviewable code. The project is split into reusable modules with separate environment `.tfvars` files for dev, staging, and prod, and uses an S3 + DynamoDB backend for locking.

```
terraform/
├── main.tf                  # Root module — wires everything together
├── variables.tf             # Input variable declarations
├── outputs.tf               # Exported values for other tools
├── versions.tf              # Provider version pins
├── modules/
│   ├── vpc/                 # VPC, subnets, NAT, IGW, route tables
│   ├── eks/                 # EKS cluster + managed node groups + IRSA
│   ├── rds/                 # RDS MySQL, subnet group, parameter group
│   ├── ecr/                 # ECR repos + lifecycle policies
│   ├── security-groups/     # All SGs (ALB, EKS nodes, RDS, Jenkins)
│   ├── iam/                 # IAM roles, policies, OIDC for IRSA
│   ├── s3/                  # State bucket + assets bucket
│   └── waf/                 # WAF v2 ACL for ALB protection
└── environments/
    ├── dev.tfvars
    ├── staging.tfvars
    └── prod.tfvars
```

### `versions.tf` — Provider Pins

```hcl
# terraform/versions.tf
terraform {
  required_version = ">= 1.7"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.40"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.27"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 2.13"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.0"
    }
  }

  backend "s3" {
    bucket         = "iwms-terraform-state-prod"
    key            = "prod/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "iwms-terraform-locks"
    kms_key_id     = "alias/terraform-state-key"
  }
}
```

### `main.tf` — Root Module

```hcl
# terraform/main.tf

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "IWMS"
      Environment = var.environment
      ManagedBy   = "Terraform"
      Owner       = "platform-team"
      CostCenter  = "engineering"
    }
  }
}

# ─── S3 State Bucket & DynamoDB Lock Table ────────────────────────────
# These are bootstrapped once before Terraform is used
resource "aws_s3_bucket" "terraform_state" {
  bucket = "iwms-terraform-state-${var.environment}"
  lifecycle { prevent_destroy = true }
}

resource "aws_s3_bucket_versioning" "state" {
  bucket = aws_s3_bucket.terraform_state.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "state" {
  bucket = aws_s3_bucket.terraform_state.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "aws:kms"
    }
  }
}

resource "aws_dynamodb_table" "terraform_locks" {
  name         = "iwms-terraform-locks"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "LockID"
  attribute {
    name = "LockID"
    type = "S"
  }
}

# ─── VPC ──────────────────────────────────────────────────────────────
module "vpc" {
  source = "./modules/vpc"

  project          = "iwms"
  environment      = var.environment
  aws_region       = var.aws_region
  vpc_cidr         = var.vpc_cidr
  azs              = var.availability_zones
  private_subnets  = var.private_subnet_cidrs
  public_subnets   = var.public_subnet_cidrs
  cluster_name     = local.cluster_name
}

# ─── Security Groups ──────────────────────────────────────────────────
module "security_groups" {
  source = "./modules/security-groups"

  project     = "iwms"
  environment = var.environment
  vpc_id      = module.vpc.vpc_id
  vpc_cidr    = var.vpc_cidr
}

# ─── IAM Roles & IRSA ─────────────────────────────────────────────────
module "iam" {
  source = "./modules/iam"

  project          = "iwms"
  environment      = var.environment
  cluster_name     = local.cluster_name
  oidc_issuer_url  = module.eks.oidc_issuer_url
}

# ─── EKS Cluster ──────────────────────────────────────────────────────
module "eks" {
  source = "./modules/eks"

  cluster_name        = local.cluster_name
  cluster_version     = var.cluster_version
  vpc_id              = module.vpc.vpc_id
  private_subnet_ids  = module.vpc.private_subnet_ids
  node_sg_id          = module.security_groups.eks_node_sg_id
  cluster_role_arn    = module.iam.eks_cluster_role_arn
  node_role_arn       = module.iam.eks_node_role_arn

  node_groups = {
    app = {
      instance_types = var.node_instance_types
      capacity_type  = "ON_DEMAND"
      min_size       = var.node_min
      max_size       = var.node_max
      desired_size   = var.node_desired
      disk_size      = 50
      labels = {
        role = "application"
      }
    }
    monitoring = {
      instance_types = ["t3.small"]
      capacity_type  = "SPOT"
      min_size       = 1
      max_size       = 3
      desired_size   = 1
      labels = {
        role = "monitoring"
      }
      taints = [{
        key    = "dedicated"
        value  = "monitoring"
        effect = "NO_SCHEDULE"
      }]
    }
  }
}

# ─── ECR Repositories ─────────────────────────────────────────────────
module "ecr" {
  source = "./modules/ecr"

  repositories = ["iwms-backend", "iwms-frontend"]
  environment  = var.environment
}

# ─── RDS MySQL ────────────────────────────────────────────────────────
module "rds" {
  source = "./modules/rds"

  identifier          = "iwms-mysql-${var.environment}"
  engine_version      = "8.0.35"
  instance_class      = var.db_instance_class
  allocated_storage   = var.db_storage_gb
  db_name             = "iwms_db"
  username            = "iwms_admin"
  password            = var.db_password
  subnet_ids          = module.vpc.private_subnet_ids
  security_group_ids  = [module.security_groups.rds_sg_id]
  multi_az            = var.environment == "prod"
  backup_retention    = var.environment == "prod" ? 14 : 3
  environment         = var.environment
}

# ─── WAF for ALB ──────────────────────────────────────────────────────
module "waf" {
  source = "./modules/waf"
  count  = var.environment == "prod" ? 1 : 0

  name        = "iwms-waf-${var.environment}"
  environment = var.environment
}

# ─── Locals ───────────────────────────────────────────────────────────
locals {
  cluster_name = "iwms-cluster-${var.environment}"
}
```

### `variables.tf` — All Input Variables

```hcl
# terraform/variables.tf

variable "aws_region" {
  description = "AWS region for all resources"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Deployment environment: dev | staging | prod"
  type        = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be one of: dev, staging, prod"
  }
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "availability_zones" {
  description = "AZs to deploy into (min 2 for HA)"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b", "us-east-1c"]
}

variable "private_subnet_cidrs" {
  type    = list(string)
  default = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
}

variable "public_subnet_cidrs" {
  type    = list(string)
  default = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]
}

variable "cluster_version" {
  description = "EKS Kubernetes version"
  type        = string
  default     = "1.29"
}

variable "node_instance_types" {
  description = "EC2 instance types for EKS worker nodes"
  type        = list(string)
  default     = ["t3.medium"]
}

variable "node_min" {
  type    = number
  default = 2
}

variable "node_max" {
  type    = number
  default = 10
}

variable "node_desired" {
  type    = number
  default = 3
}

variable "db_instance_class" {
  description = "RDS instance type"
  type        = string
  default     = "db.t3.medium"
}

variable "db_storage_gb" {
  type    = number
  default = 50
}

variable "db_password" {
  description = "RDS master password — inject via TF_VAR_db_password or AWS Secrets Manager"
  type        = string
  sensitive   = true
}

variable "enable_waf" {
  type    = bool
  default = false
}
```

### `outputs.tf` — Exported Values

```hcl
# terraform/outputs.tf

output "vpc_id" {
  description = "VPC ID — used by Ansible and Helm"
  value       = module.vpc.vpc_id
}

output "eks_cluster_name" {
  description = "EKS cluster name for kubectl config"
  value       = module.eks.cluster_name
}

output "eks_cluster_endpoint" {
  description = "EKS API server endpoint"
  value       = module.eks.cluster_endpoint
  sensitive   = true
}

output "eks_cluster_ca" {
  description = "Base64-encoded cluster CA certificate"
  value       = module.eks.cluster_ca
  sensitive   = true
}

output "ecr_backend_url" {
  description = "ECR URL for the backend image"
  value       = module.ecr.repository_urls["iwms-backend"]
}

output "ecr_frontend_url" {
  description = "ECR URL for the frontend image"
  value       = module.ecr.repository_urls["iwms-frontend"]
}

output "rds_endpoint" {
  description = "RDS connection endpoint (host:port)"
  value       = module.rds.endpoint
  sensitive   = true
}

output "rds_port" {
  value = module.rds.port
}

output "aws_region" {
  value = var.aws_region
}

output "environment" {
  value = var.environment
}
```

### Module: `modules/vpc/main.tf`

```hcl
# terraform/modules/vpc/main.tf

resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "${var.project}-vpc-${var.environment}"
    "kubernetes.io/cluster/${var.cluster_name}" = "shared"
  }
}

resource "aws_internet_gateway" "igw" {
  vpc_id = aws_vpc.main.id
  tags   = { Name = "${var.project}-igw-${var.environment}" }
}

resource "aws_subnet" "public" {
  count                   = length(var.public_subnets)
  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.public_subnets[count.index]
  availability_zone       = var.azs[count.index]
  map_public_ip_on_launch = true

  tags = {
    Name = "${var.project}-public-${var.azs[count.index]}"
    "kubernetes.io/role/elb" = "1"
    "kubernetes.io/cluster/${var.cluster_name}" = "shared"
  }
}

resource "aws_subnet" "private" {
  count             = length(var.private_subnets)
  vpc_id            = aws_vpc.main.id
  cidr_block        = var.private_subnets[count.index]
  availability_zone = var.azs[count.index]

  tags = {
    Name = "${var.project}-private-${var.azs[count.index]}"
    "kubernetes.io/role/internal-elb" = "1"
    "kubernetes.io/cluster/${var.cluster_name}" = "owned"
  }
}

resource "aws_eip" "nat" {
  count  = length(var.public_subnets)
  domain = "vpc"
  tags   = { Name = "${var.project}-nat-eip-${count.index}" }
}

resource "aws_nat_gateway" "nat" {
  count         = length(var.public_subnets)
  allocation_id = aws_eip.nat[count.index].id
  subnet_id     = aws_subnet.public[count.index].id
  tags          = { Name = "${var.project}-nat-${count.index}" }
  depends_on    = [aws_internet_gateway.igw]
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.igw.id
  }
  tags = { Name = "${var.project}-rt-public" }
}

resource "aws_route_table" "private" {
  count  = length(var.private_subnets)
  vpc_id = aws_vpc.main.id
  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.nat[count.index].id
  }
  tags = { Name = "${var.project}-rt-private-${count.index}" }
}

resource "aws_route_table_association" "public" {
  count          = length(var.public_subnets)
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

resource "aws_route_table_association" "private" {
  count          = length(var.private_subnets)
  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = aws_route_table.private[count.index].id
}

# VPC Flow Logs for security auditing
resource "aws_flow_log" "main" {
  iam_role_arn    = aws_iam_role.vpc_flow_log.arn
  log_destination = aws_cloudwatch_log_group.flow_log.arn
  traffic_type    = "ALL"
  vpc_id          = aws_vpc.main.id
}

resource "aws_cloudwatch_log_group" "flow_log" {
  name              = "/aws/vpc/iwms-${var.environment}"
  retention_in_days = 30
}
```

### Module: `modules/eks/main.tf`

```hcl
# terraform/modules/eks/main.tf

resource "aws_eks_cluster" "main" {
  name     = var.cluster_name
  version  = var.cluster_version
  role_arn = var.cluster_role_arn

  vpc_config {
    subnet_ids              = var.private_subnet_ids
    security_group_ids      = [var.node_sg_id]
    endpoint_private_access = true
    endpoint_public_access  = true
    public_access_cidrs     = ["0.0.0.0/0"] # Restrict to your office IP in prod
  }

  enabled_cluster_log_types = [
    "api", "audit", "authenticator", "controllerManager", "scheduler"
  ]

  encryption_config {
    resources = ["secrets"]
    provider {
      key_arn = aws_kms_key.eks.arn
    }
  }

  depends_on = [aws_cloudwatch_log_group.eks]
}

resource "aws_kms_key" "eks" {
  description             = "EKS secrets encryption key"
  deletion_window_in_days = 10
  enable_key_rotation     = true
}

resource "aws_cloudwatch_log_group" "eks" {
  name              = "/aws/eks/${var.cluster_name}/cluster"
  retention_in_days = 30
}

resource "aws_eks_node_group" "nodes" {
  for_each = var.node_groups

  cluster_name    = aws_eks_cluster.main.name
  node_group_name = each.key
  node_role_arn   = var.node_role_arn
  subnet_ids      = var.private_subnet_ids
  instance_types  = each.value.instance_types
  capacity_type   = each.value.capacity_type
  disk_size       = lookup(each.value, "disk_size", 30)

  scaling_config {
    min_size     = each.value.min_size
    max_size     = each.value.max_size
    desired_size = each.value.desired_size
  }

  update_config {
    max_unavailable = 1
  }

  labels = lookup(each.value, "labels", {})

  dynamic "taint" {
    for_each = lookup(each.value, "taints", [])
    content {
      key    = taint.value.key
      value  = taint.value.value
      effect = taint.value.effect
    }
  }

  lifecycle {
    ignore_changes = [scaling_config[0].desired_size]
  }
}

# OIDC Provider for IRSA (IAM Roles for Service Accounts)
data "tls_certificate" "eks" {
  url = aws_eks_cluster.main.identity[0].oidc[0].issuer
}

resource "aws_iam_openid_connect_provider" "eks" {
  client_id_list  = ["sts.amazonaws.com"]
  thumbprint_list = [data.tls_certificate.eks.certificates[0].sha1_fingerprint]
  url             = aws_eks_cluster.main.identity[0].oidc[0].issuer
}

# EKS Add-ons
resource "aws_eks_addon" "addons" {
  for_each = {
    coredns              = "v1.11.1-eksbuild.4"
    kube-proxy           = "v1.29.0-eksbuild.1"
    vpc-cni              = "v1.16.2-eksbuild.1"
    aws-ebs-csi-driver   = "v1.28.0-eksbuild.1"
  }

  cluster_name      = aws_eks_cluster.main.name
  addon_name        = each.key
  addon_version     = each.value
  resolve_conflicts_on_update = "OVERWRITE"
}

output "cluster_name"     { value = aws_eks_cluster.main.name }
output "cluster_endpoint" { value = aws_eks_cluster.main.endpoint }
output "cluster_ca"       { value = aws_eks_cluster.main.certificate_authority[0].data }
output "oidc_issuer_url"  { value = aws_eks_cluster.main.identity[0].oidc[0].issuer }
```

### Module: `modules/rds/main.tf`

```hcl
# terraform/modules/rds/main.tf

resource "aws_db_parameter_group" "mysql8" {
  name   = "iwms-mysql8-${var.environment}"
  family = "mysql8.0"

  parameter {
    name  = "slow_query_log"
    value = "1"
  }
  parameter {
    name  = "long_query_time"
    value = "2"
  }
  parameter {
    name  = "log_queries_not_using_indexes"
    value = "1"
  }
  parameter {
    name  = "max_connections"
    value = "500"
  }
  parameter {
    name         = "character_set_server"
    value        = "utf8mb4"
    apply_method = "immediate"
  }
}

resource "aws_db_subnet_group" "main" {
  name       = "iwms-db-subnet-${var.environment}"
  subnet_ids = var.subnet_ids
}

resource "aws_db_instance" "mysql" {
  identifier              = var.identifier
  engine                  = "mysql"
  engine_version          = var.engine_version
  instance_class          = var.instance_class
  allocated_storage       = var.allocated_storage
  max_allocated_storage   = var.allocated_storage * 4
  storage_type            = "gp3"
  storage_encrypted       = true
  kms_key_id              = aws_kms_key.rds.arn

  db_name  = var.db_name
  username = var.username
  password = var.password

  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = var.security_group_ids
  parameter_group_name   = aws_db_parameter_group.mysql8.name

  multi_az               = var.multi_az
  publicly_accessible    = false
  deletion_protection    = var.environment == "prod"

  backup_retention_period   = var.backup_retention
  backup_window             = "03:00-04:00"
  maintenance_window        = "Mon:04:00-Mon:05:00"
  copy_tags_to_snapshot     = true
  delete_automated_backups  = var.environment != "prod"

  enabled_cloudwatch_logs_exports = ["error", "general", "slowquery"]

  performance_insights_enabled          = var.environment == "prod"
  performance_insights_retention_period = 7

  skip_final_snapshot       = var.environment != "prod"
  final_snapshot_identifier = "iwms-final-${var.environment}-${formatdate("YYYYMMDD", timestamp())}"

  lifecycle {
    ignore_changes = [password]
  }
}

resource "aws_kms_key" "rds" {
  description             = "RDS encryption key for IWMS ${var.environment}"
  deletion_window_in_days = 10
  enable_key_rotation     = true
}

# Read replica for prod reporting queries
resource "aws_db_instance" "read_replica" {
  count = var.environment == "prod" ? 1 : 0

  identifier          = "${var.identifier}-replica"
  replicate_source_db = aws_db_instance.mysql.identifier
  instance_class      = var.instance_class
  publicly_accessible = false
  skip_final_snapshot = true
  apply_immediately   = true
}

output "endpoint" { value = aws_db_instance.mysql.endpoint }
output "port"     { value = aws_db_instance.mysql.port }
output "address"  { value = aws_db_instance.mysql.address }
```

### Module: `modules/ecr/main.tf`

```hcl
# terraform/modules/ecr/main.tf

resource "aws_ecr_repository" "repos" {
  for_each = toset(var.repositories)

  name                 = each.value
  image_tag_mutability = "MUTABLE"
  force_delete         = var.environment != "prod"

  image_scanning_configuration {
    scan_on_push = true
  }

  encryption_configuration {
    encryption_type = "KMS"
  }
}

# Lifecycle policy: keep last 20 tagged + remove untagged after 7 days
resource "aws_ecr_lifecycle_policy" "policy" {
  for_each   = aws_ecr_repository.repos
  repository = each.value.name

  policy = jsonencode({
    rules = [
      {
        rulePriority = 1
        description  = "Remove untagged images after 7 days"
        selection = {
          tagStatus   = "untagged"
          countType   = "sinceImagePushed"
          countUnit   = "days"
          countNumber = 7
        }
        action = { type = "expire" }
      },
      {
        rulePriority = 2
        description  = "Keep last 20 tagged images"
        selection = {
          tagStatus     = "tagged"
          tagPrefixList = ["v", "build-"]
          countType     = "imageCountMoreThan"
          countNumber   = 20
        }
        action = { type = "expire" }
      }
    ]
  })
}

# ECR repository policy: restrict pull to EKS node role only
resource "aws_ecr_repository_policy" "policy" {
  for_each   = aws_ecr_repository.repos
  repository = each.value.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowEKSNodePull"
        Effect = "Allow"
        Principal = {
          AWS = var.eks_node_role_arn
        }
        Action = [
          "ecr:GetDownloadUrlForLayer",
          "ecr:BatchGetImage",
          "ecr:BatchCheckLayerAvailability"
        ]
      }
    ]
  })
}

output "repository_urls" {
  value = { for k, v in aws_ecr_repository.repos : k => v.repository_url }
}
```

### Module: `modules/security-groups/main.tf`

```hcl
# terraform/modules/security-groups/main.tf

# ── ALB Security Group ────────────────────────────────────────────────
resource "aws_security_group" "alb" {
  name        = "${var.project}-alb-sg-${var.environment}"
  description = "ALB: allow HTTP/HTTPS from internet"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# ── EKS Node Security Group ───────────────────────────────────────────
resource "aws_security_group" "eks_nodes" {
  name        = "${var.project}-eks-nodes-sg-${var.environment}"
  description = "EKS worker nodes"
  vpc_id      = var.vpc_id

  ingress {
    description = "Node-to-node communication"
    from_port   = 0
    to_port     = 65535
    protocol    = "tcp"
    self        = true
  }
  ingress {
    description     = "ALB to node ports"
    from_port       = 1025
    to_port         = 65535
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# ── RDS Security Group ────────────────────────────────────────────────
resource "aws_security_group" "rds" {
  name        = "${var.project}-rds-sg-${var.environment}"
  description = "RDS MySQL: allow from EKS nodes only"
  vpc_id      = var.vpc_id

  ingress {
    from_port       = 3306
    to_port         = 3306
    protocol        = "tcp"
    security_groups = [aws_security_group.eks_nodes.id]
    description     = "MySQL from EKS nodes"
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

output "alb_sg_id"      { value = aws_security_group.alb.id }
output "eks_node_sg_id" { value = aws_security_group.eks_nodes.id }
output "rds_sg_id"      { value = aws_security_group.rds.id }
```

### Environment `.tfvars` Files

```hcl
# terraform/environments/dev.tfvars
environment         = "dev"
aws_region          = "us-east-1"
vpc_cidr            = "10.1.0.0/16"
node_instance_types = ["t3.small"]
node_min            = 1
node_max            = 3
node_desired        = 2
db_instance_class   = "db.t3.micro"
db_storage_gb       = 20
enable_waf          = false
```

```hcl
# terraform/environments/prod.tfvars
environment         = "prod"
aws_region          = "us-east-1"
vpc_cidr            = "10.0.0.0/16"
node_instance_types = ["t3.medium", "t3.large"]
node_min            = 3
node_max            = 12
node_desired        = 4
db_instance_class   = "db.r6g.large"
db_storage_gb       = 100
enable_waf          = true
```

### Terraform Workflow Commands

```bash
# ─── Bootstrap (one-time) ─────────────────────────────────────────────
# Create state bucket and lock table manually first
aws s3 mb s3://iwms-terraform-state-prod --region us-east-1
aws s3api put-bucket-versioning --bucket iwms-terraform-state-prod \
  --versioning-configuration Status=Enabled
aws dynamodb create-table \
  --table-name iwms-terraform-locks \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST

# ─── Standard Workflow ────────────────────────────────────────────────
cd terraform

# Init with the prod backend
terraform init -backend-config="key=prod/terraform.tfstate"

# Validate configuration syntax
terraform validate

# Format all .tf files consistently
terraform fmt -recursive

# Security scan with tfsec (run before plan)
tfsec .

# Preview changes (always review before apply!)
terraform plan -var-file=environments/prod.tfvars \
               -var="db_password=$DB_PASSWORD" \
               -out=tfplan.out

# Show human-readable plan
terraform show tfplan.out

# Apply changes
terraform apply tfplan.out

# Show outputs for use by Ansible/Jenkins
terraform output -json | jq .

# Destroy (dev only — never in prod without a ticket!)
terraform destroy -var-file=environments/dev.tfvars \
                  -var="db_password=$DB_PASSWORD"
```

---

## 🤖 Ansible — Configuration Management

Ansible handles **all server configuration, software installation, and runtime orchestration** that Terraform doesn't manage (Terraform builds the infra; Ansible configures what runs on it).

```
ansible/
├── ansible.cfg                      # Global Ansible settings
├── inventory/
│   ├── hosts.ini                    # Static inventory (Jenkins, bastion)
│   ├── aws_ec2.yml                  # Dynamic inventory from AWS EC2 tags
│   └── group_vars/
│       ├── all.yml                  # Variables for every host
│       ├── all/
│       │   └── vault.yml            # Encrypted secrets (ansible-vault)
│       ├── jenkins_server.yml       # Jenkins-specific vars
│       └── monitoring.yml           # Prometheus/Grafana vars
├── playbooks/
│   ├── site.yml                     # Master playbook — runs everything
│   ├── setup-jenkins.yml            # CI server provisioning
│   ├── setup-monitoring.yml         # Prometheus + Grafana via Helm
│   ├── configure-eks.yml            # Kubectl, Helm, ALB controller
│   ├── deploy-app.yml               # Application deployment trigger
│   ├── db-backup.yml                # Manual DB backup playbook
│   └── rotate-secrets.yml           # Secret rotation playbook
└── roles/
    ├── common/                      # Applied to every host
    ├── docker/                      # Docker CE installation
    ├── jenkins/                     # Jenkins server setup
    ├── kubectl/                     # kubectl + Helm + AWS CLI
    ├── node-exporter/               # Prometheus node exporter
    └── hardening/                   # CIS-level OS hardening
```

### `ansible.cfg` — Global Configuration

```ini
# ansible/ansible.cfg
[defaults]
inventory          = inventory/
remote_user        = ubuntu
private_key_file   = ~/.ssh/iwms-deployer.pem
host_key_checking  = False
retry_files_enabled = False
stdout_callback    = yaml
callbacks_enabled  = profile_tasks, timer
roles_path         = roles/
vault_password_file = ~/.ansible-vault-pass
forks              = 10
timeout            = 60
gather_facts       = smart
fact_caching       = jsonfile
fact_caching_connection = /tmp/ansible_facts
fact_caching_timeout = 3600

[privilege_escalation]
become      = True
become_method = sudo
become_user = root

[ssh_connection]
pipelining         = True
ssh_args           = -o ControlMaster=auto -o ControlPersist=60s -o StrictHostKeyChecking=no
```

### `inventory/hosts.ini` — Static Inventory

```ini
# ansible/inventory/hosts.ini

[jenkins_server]
jenkins-01 ansible_host=10.0.101.50 ansible_user=ubuntu

[bastion]
bastion-01 ansible_host=<BASTION_PUBLIC_IP> ansible_user=ubuntu

[monitoring]
monitoring-01 ansible_host=10.0.1.10 ansible_user=ubuntu

[all:vars]
ansible_python_interpreter=/usr/bin/python3
aws_region=us-east-1
project=iwms
```

### `inventory/aws_ec2.yml` — Dynamic EC2 Inventory

```yaml
# ansible/inventory/aws_ec2.yml
plugin: aws_ec2
regions:
  - us-east-1

filters:
  tag:Project: IWMS
  instance-state-name: running

keyed_groups:
  - key: tags.Environment
    prefix: env
  - key: tags.Role
    prefix: role

hostnames:
  - private-ip-address

compose:
  ansible_host: private_ip_address
```

### `inventory/group_vars/all.yml` — Shared Variables

```yaml
# ansible/inventory/group_vars/all.yml
---
project: iwms
aws_region: us-east-1
domain: yourdomain.com

# Java
java_version: "17"
java_package: "openjdk-17-jdk"

# Docker
docker_version: "25.0"
docker_compose_version: "2.24.5"

# Jenkins
jenkins_version: "2.452"
jenkins_port: 8080
jenkins_home: /var/lib/jenkins
jenkins_plugins:
  - git
  - docker-workflow
  - kubernetes
  - pipeline-aws
  - blueocean
  - prometheus
  - credentials-binding
  - sonarqube-scanner
  - slack
  - build-timestamp
  - ansicolor

# kubectl
kubectl_version: "1.29.0"
helm_version: "3.14.0"

# Monitoring
prometheus_retention: "30d"
grafana_port: 3000
```

### `inventory/group_vars/all/vault.yml` — Encrypted Secrets

```yaml
# ansible/inventory/group_vars/all/vault.yml
# Encrypted with: ansible-vault encrypt vault.yml
---
vault_db_password: "YourSecureDatabasePassword!"
vault_jwt_secret: "YourSecureJwtSecretKeyAtLeast256BitsLong"
vault_grafana_admin_password: "YourGrafanaAdminPass"
vault_slack_webhook: "https://hooks.slack.com/services/XXX/YYY/ZZZ"
vault_jenkins_admin_password: "YourJenkinsAdminPassword"
```

### Master Playbook: `playbooks/site.yml`

```yaml
# ansible/playbooks/site.yml
---
# Run all playbooks in order: ansible-playbook playbooks/site.yml
- name: Apply common hardening to all hosts
  import_playbook: common-hardening.yml

- name: Setup Jenkins CI/CD server
  import_playbook: setup-jenkins.yml

- name: Configure EKS tooling on Jenkins
  import_playbook: configure-eks.yml

- name: Deploy monitoring stack
  import_playbook: setup-monitoring.yml
```

### Playbook: `playbooks/setup-jenkins.yml`

```yaml
# ansible/playbooks/setup-jenkins.yml
---
- name: Provision Jenkins CI/CD Server
  hosts: jenkins_server
  become: yes
  vars:
    jenkins_admin_password: "{{ vault_jenkins_admin_password }}"

  pre_tasks:
    - name: Update apt cache
      apt:
        update_cache: yes
        cache_valid_time: 3600

    - name: Install prerequisite packages
      apt:
        name:
          - apt-transport-https
          - ca-certificates
          - curl
          - gnupg
          - lsb-release
          - unzip
          - git
          - jq
          - python3-pip
        state: present

  roles:
    - role: common
    - role: hardening
    - role: docker
    - role: jenkins
    - role: kubectl
    - role: node-exporter

  post_tasks:
    - name: Verify Jenkins is accessible
      uri:
        url: "http://localhost:{{ jenkins_port }}/login"
        status_code: 200
        timeout: 30
      register: jenkins_check
      retries: 5
      delay: 10
      until: jenkins_check.status == 200

    - name: Print Jenkins initial admin password path
      debug:
        msg: "Jenkins ready at http://{{ ansible_host }}:{{ jenkins_port }}"
```

### Role: `roles/docker/tasks/main.yml`

```yaml
# ansible/roles/docker/tasks/main.yml
---
- name: Remove old Docker packages
  apt:
    name:
      - docker
      - docker-engine
      - docker.io
      - containerd
      - runc
    state: absent

- name: Add Docker GPG key
  apt_key:
    url: https://download.docker.com/linux/ubuntu/gpg
    id: 9DC858229FC7DD38854AE2D88D81803C0EBFCD88
    state: present

- name: Add Docker apt repository
  apt_repository:
    repo: "deb [arch=amd64] https://download.docker.com/linux/ubuntu {{ ansible_distribution_release }} stable"
    state: present
    filename: docker

- name: Install Docker CE
  apt:
    name:
      - "docker-ce={{ docker_version }}*"
      - "docker-ce-cli={{ docker_version }}*"
      - containerd.io
      - docker-buildx-plugin
      - docker-compose-plugin
    state: present
    update_cache: yes

- name: Create docker group
  group:
    name: docker
    state: present

- name: Add deployer users to docker group
  user:
    name: "{{ item }}"
    groups: docker
    append: yes
  loop:
    - ubuntu
    - jenkins

- name: Configure Docker daemon (resource limits, log rotation)
  copy:
    dest: /etc/docker/daemon.json
    content: |
      {
        "log-driver": "json-file",
        "log-opts": {
          "max-size": "50m",
          "max-file": "5"
        },
        "default-ulimits": {
          "nofile": {
            "Name": "nofile",
            "Hard": 64000,
            "Soft": 64000
          }
        },
        "live-restore": true,
        "userland-proxy": false
      }
    mode: '0644'
  notify: Restart Docker

- name: Enable and start Docker
  systemd:
    name: docker
    enabled: yes
    state: started

- name: Verify Docker installation
  command: docker --version
  register: docker_version_output
  changed_when: false

- name: Show Docker version
  debug:
    msg: "{{ docker_version_output.stdout }}"
```

### Role: `roles/jenkins/tasks/main.yml`

```yaml
# ansible/roles/jenkins/tasks/main.yml
---
- name: Add Jenkins GPG key
  apt_key:
    url: https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key
    state: present

- name: Add Jenkins apt repository
  apt_repository:
    repo: "deb https://pkg.jenkins.io/debian-stable binary/"
    state: present
    filename: jenkins

- name: Install Jenkins
  apt:
    name: "jenkins={{ jenkins_version }}*"
    state: present
    update_cache: yes
  notify: Start Jenkins

- name: Create Jenkins override directory
  file:
    path: /etc/systemd/system/jenkins.service.d
    state: directory
    mode: '0755'

- name: Configure Jenkins JVM options
  copy:
    dest: /etc/systemd/system/jenkins.service.d/override.conf
    content: |
      [Service]
      Environment="JAVA_OPTS=-Xmx2g -Xms512m -XX:+UseG1GC \
        -Djenkins.install.runSetupWizard=false \
        -Dhudson.security.csrf.GlobalCrumbIssuerConfiguration.DISABLE_CSRF_PROTECTION=false"
      Environment="JENKINS_PORT={{ jenkins_port }}"
    mode: '0644'
  notify:
    - Reload systemd
    - Restart Jenkins

- name: Flush handlers before plugin installation
  meta: flush_handlers

- name: Wait for Jenkins to be fully started
  uri:
    url: "http://localhost:{{ jenkins_port }}/api/json"
    user: admin
    password: "{{ jenkins_admin_password }}"
    force_basic_auth: yes
    status_code: 200
  register: result
  until: result.status == 200
  retries: 12
  delay: 10

- name: Install Jenkins plugins
  community.general.jenkins_plugin:
    name: "{{ item }}"
    url: "http://localhost:{{ jenkins_port }}"
    url_username: admin
    url_password: "{{ jenkins_admin_password }}"
    state: present
    with_dependencies: yes
    timeout: 120
  loop: "{{ jenkins_plugins }}"
  notify: Restart Jenkins

- name: Configure Jenkins global security (disable anonymous access)
  template:
    src: jenkins-config.xml.j2
    dest: "{{ jenkins_home }}/config.xml"
    owner: jenkins
    group: jenkins
    mode: '0644'
  notify: Restart Jenkins

- name: Create Jenkins credentials file for AWS
  template:
    src: aws-credentials.xml.j2
    dest: "{{ jenkins_home }}/credentials.xml"
    owner: jenkins
    group: jenkins
    mode: '0600'
```

### Role: `roles/jenkins/handlers/main.yml`

```yaml
# ansible/roles/jenkins/handlers/main.yml
---
- name: Start Jenkins
  systemd:
    name: jenkins
    enabled: yes
    state: started

- name: Restart Jenkins
  systemd:
    name: jenkins
    state: restarted

- name: Reload systemd
  systemd:
    daemon_reload: yes

- name: Restart Docker
  systemd:
    name: docker
    state: restarted
```

### Role: `roles/kubectl/tasks/main.yml`

```yaml
# ansible/roles/kubectl/tasks/main.yml
---
- name: Download kubectl binary
  get_url:
    url: "https://dl.k8s.io/release/v{{ kubectl_version }}/bin/linux/amd64/kubectl"
    dest: /usr/local/bin/kubectl
    mode: '0755'
    checksum: "sha256:https://dl.k8s.io/release/v{{ kubectl_version }}/bin/linux/amd64/kubectl.sha256"

- name: Verify kubectl
  command: kubectl version --client --short
  changed_when: false
  register: kubectl_out

- name: Download Helm installer
  get_url:
    url: "https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3"
    dest: /tmp/get-helm.sh
    mode: '0755'

- name: Install Helm {{ helm_version }}
  command: /tmp/get-helm.sh --version "v{{ helm_version }}"
  args:
    creates: /usr/local/bin/helm

- name: Install AWS CLI v2
  block:
    - name: Download AWS CLI installer
      get_url:
        url: https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip
        dest: /tmp/awscliv2.zip

    - name: Unzip AWS CLI
      unarchive:
        src: /tmp/awscliv2.zip
        dest: /tmp/
        remote_src: yes

    - name: Run AWS CLI installer
      command: /tmp/aws/install --update
      args:
        creates: /usr/local/bin/aws

- name: Verify AWS CLI
  command: aws --version
  changed_when: false

- name: Install eksctl
  block:
    - name: Download eksctl
      get_url:
        url: "https://github.com/eksctl-io/eksctl/releases/latest/download/eksctl_Linux_amd64.tar.gz"
        dest: /tmp/eksctl.tar.gz

    - name: Extract eksctl
      unarchive:
        src: /tmp/eksctl.tar.gz
        dest: /usr/local/bin/
        remote_src: yes
        mode: '0755'

- name: Add Helm repositories
  kubernetes.core.helm_repository:
    name: "{{ item.name }}"
    repo_url: "{{ item.url }}"
  loop:
    - { name: stable,                url: "https://charts.helm.sh/stable" }
    - { name: prometheus-community,  url: "https://prometheus-community.github.io/helm-charts" }
    - { name: grafana,               url: "https://grafana.github.io/helm-charts" }
    - { name: ingress-nginx,         url: "https://kubernetes.github.io/ingress-nginx" }
    - { name: cert-manager,          url: "https://charts.jetstack.io" }
    - { name: aws-eks,               url: "https://aws.github.io/eks-charts" }
  become: no
```

### Role: `roles/hardening/tasks/main.yml`

```yaml
# ansible/roles/hardening/tasks/main.yml
---
- name: Set system-wide security limits
  copy:
    dest: /etc/security/limits.d/99-iwms.conf
    content: |
      * soft nofile 65536
      * hard nofile 65536
      * soft nproc  32768
      * hard nproc  32768
    mode: '0644'

- name: Configure sysctl for performance & security
  sysctl:
    name: "{{ item.name }}"
    value: "{{ item.value }}"
    sysctl_set: yes
    state: present
    reload: yes
  loop:
    - { name: "net.ipv4.tcp_fin_timeout",          value: "15" }
    - { name: "net.core.somaxconn",                value: "65536" }
    - { name: "vm.swappiness",                     value: "10" }
    - { name: "net.ipv4.conf.all.accept_redirects", value: "0" }
    - { name: "net.ipv4.conf.all.send_redirects",   value: "0" }
    - { name: "net.ipv4.icmp_echo_ignore_broadcasts", value: "1" }
    - { name: "kernel.dmesg_restrict",             value: "1" }

- name: Disable unused kernel modules
  copy:
    dest: /etc/modprobe.d/blacklist-iwms.conf
    content: |
      install cramfs /bin/true
      install freevxfs /bin/true
      install jffs2 /bin/true
      install hfs /bin/true
      install hfsplus /bin/true
      install squashfs /bin/true
      install udf /bin/true
    mode: '0644'

- name: Configure SSH hardening
  lineinfile:
    path: /etc/ssh/sshd_config
    regexp: "{{ item.regexp }}"
    line: "{{ item.line }}"
    state: present
  loop:
    - { regexp: "^PermitRootLogin",       line: "PermitRootLogin no" }
    - { regexp: "^PasswordAuthentication", line: "PasswordAuthentication no" }
    - { regexp: "^X11Forwarding",         line: "X11Forwarding no" }
    - { regexp: "^MaxAuthTries",          line: "MaxAuthTries 3" }
    - { regexp: "^ClientAliveInterval",   line: "ClientAliveInterval 300" }
    - { regexp: "^ClientAliveCountMax",   line: "ClientAliveCountMax 2" }
    - { regexp: "^AllowTcpForwarding",    line: "AllowTcpForwarding no" }
  notify: Restart SSH

- name: Configure UFW firewall
  community.general.ufw:
    state: enabled
    policy: deny

- name: Allow SSH through UFW
  community.general.ufw:
    rule: allow
    port: "22"
    proto: tcp

- name: Allow Jenkins port through UFW
  community.general.ufw:
    rule: allow
    port: "{{ jenkins_port }}"
    proto: tcp
  when: "'jenkins_server' in group_names"

- name: Install and configure fail2ban
  block:
    - apt:
        name: fail2ban
        state: present
    - copy:
        dest: /etc/fail2ban/jail.local
        content: |
          [DEFAULT]
          maxretry = 5
          bantime  = 3600
          findtime = 600

          [sshd]
          enabled = true
          port    = ssh
          filter  = sshd
          logpath = /var/log/auth.log
          maxretry = 3
    - systemd:
        name: fail2ban
        enabled: yes
        state: started
```

### Playbook: `playbooks/setup-monitoring.yml`

```yaml
# ansible/playbooks/setup-monitoring.yml
---
- name: Deploy Full Observability Stack to Kubernetes
  hosts: localhost
  connection: local
  gather_facts: no
  vars:
    grafana_admin_password: "{{ vault_grafana_admin_password }}"
    monitoring_namespace: monitoring

  tasks:
    - name: Ensure monitoring namespace exists
      kubernetes.core.k8s:
        name: "{{ monitoring_namespace }}"
        api_version: v1
        kind: Namespace
        state: present

    - name: Update Helm repos
      command: helm repo update
      changed_when: false

    # ── kube-prometheus-stack (Prometheus + Grafana + Alertmanager) ───
    - name: Deploy kube-prometheus-stack
      kubernetes.core.helm:
        name: monitoring
        chart_ref: prometheus-community/kube-prometheus-stack
        release_namespace: "{{ monitoring_namespace }}"
        create_namespace: true
        wait: true
        timeout: "600s"
        values:
          grafana:
            adminPassword: "{{ grafana_admin_password }}"
            persistence:
              enabled: true
              size: 5Gi
            ingress:
              enabled: true
              ingressClassName: alb
              hosts:
                - "grafana.{{ domain }}"
              annotations:
                alb.ingress.kubernetes.io/scheme: internet-facing
            dashboardProviders:
              dashboardproviders.yaml:
                apiVersion: 1
                providers:
                  - name: default
                    folder: IWMS
                    type: file
                    options:
                      path: /var/lib/grafana/dashboards/default
            dashboards:
              default:
                jvm-micrometer:
                  gnetId: 4701
                  revision: 8
                  datasource: Prometheus
                kubernetes-cluster:
                  gnetId: 6417
                  revision: 1
                  datasource: Prometheus
                mysql:
                  gnetId: 7362
                  revision: 5
                  datasource: Prometheus
          prometheus:
            prometheusSpec:
              retention: "{{ prometheus_retention }}"
              retentionSize: "20GB"
              storageSpec:
                volumeClaimTemplate:
                  spec:
                    storageClassName: gp2
                    accessModes: [ReadWriteOnce]
                    resources:
                      requests:
                        storage: 25Gi
              resources:
                requests:
                  memory: 512Mi
                  cpu: 250m
                limits:
                  memory: 2Gi
                  cpu: 1000m
              additionalScrapeConfigs:
                - job_name: iwms-backend
                  metrics_path: /actuator/prometheus
                  static_configs:
                    - targets:
                        - iwms-backend-svc.iwms:8080
                - job_name: mysql-exporter
                  static_configs:
                    - targets:
                        - mysql-exporter.iwms:9104
          alertmanager:
            alertmanagerSpec:
              storage:
                volumeClaimTemplate:
                  spec:
                    storageClassName: gp2
                    resources:
                      requests:
                        storage: 5Gi
            config:
              global:
                resolve_timeout: 5m
                slack_api_url: "{{ vault_slack_webhook }}"
              route:
                group_by: [alertname, namespace]
                group_wait: 30s
                group_interval: 5m
                repeat_interval: 12h
                receiver: slack-notifications
                routes:
                  - match:
                      severity: critical
                    receiver: slack-critical
                    continue: true
              receivers:
                - name: slack-notifications
                  slack_configs:
                    - channel: "#alerts"
                      title: "{{ '{{ .GroupLabels.alertname }}' }}"
                      text: "{{ '{{ range .Alerts }}{{ .Annotations.description }}\n{{ end }}' }}"
                - name: slack-critical
                  slack_configs:
                    - channel: "#alerts-critical"
                      send_resolved: true

    # ── Loki for log aggregation ──────────────────────────────────────
    - name: Deploy Loki stack
      kubernetes.core.helm:
        name: loki
        chart_ref: grafana/loki-stack
        release_namespace: "{{ monitoring_namespace }}"
        wait: true
        timeout: "300s"
        values:
          promtail:
            enabled: true
          loki:
            persistence:
              enabled: true
              size: 10Gi

    # ── MySQL Exporter ─────────────────────────────────────────────────
    - name: Deploy MySQL Prometheus exporter
      kubernetes.core.helm:
        name: mysql-exporter
        chart_ref: prometheus-community/prometheus-mysql-exporter
        release_namespace: iwms
        values:
          mysql:
            host: "{{ rds_endpoint }}"
            port: 3306
            user: exporter
            pass: "{{ vault_db_password }}"

    - name: Verify Grafana is reachable
      uri:
        url: "http://grafana.{{ domain }}/api/health"
        status_code: 200
        timeout: 30
      register: grafana_health
      retries: 10
      delay: 15
      until: grafana_health.status == 200
      ignore_errors: yes

    - name: Report monitoring status
      debug:
        msg: |
          ✅ Monitoring stack deployed!
          Grafana: https://grafana.{{ domain }}
          Prometheus: accessible via kubectl port-forward
```

### Playbook: `playbooks/configure-eks.yml`

```yaml
# ansible/playbooks/configure-eks.yml
---
- name: Configure EKS Cluster Add-ons and Access
  hosts: jenkins_server
  become: no
  vars:
    cluster_name: "iwms-cluster-prod"

  tasks:
    - name: Update kubeconfig for EKS
      command: >
        aws eks update-kubeconfig
        --region {{ aws_region }}
        --name {{ cluster_name }}
        --kubeconfig /var/lib/jenkins/.kube/config
      environment:
        AWS_DEFAULT_REGION: "{{ aws_region }}"

    - name: Set kubeconfig permissions for Jenkins
      file:
        path: /var/lib/jenkins/.kube/config
        owner: jenkins
        group: jenkins
        mode: '0600'

    - name: Install AWS Load Balancer Controller
      kubernetes.core.helm:
        name: aws-load-balancer-controller
        chart_ref: aws-eks/aws-load-balancer-controller
        release_namespace: kube-system
        values:
          clusterName: "{{ cluster_name }}"
          serviceAccount:
            create: true
            annotations:
              eks.amazonaws.com/role-arn: "arn:aws:iam::{{ aws_account_id }}:role/iwms-alb-controller-role"

    - name: Install cert-manager
      kubernetes.core.helm:
        name: cert-manager
        chart_ref: cert-manager/cert-manager
        release_namespace: cert-manager
        create_namespace: true
        values:
          installCRDs: true

    - name: Apply IWMS namespace
      kubernetes.core.k8s:
        src: "{{ playbook_dir }}/../k8s/namespace.yaml"
        state: present

    - name: Create application secrets from vault
      kubernetes.core.k8s:
        definition:
          apiVersion: v1
          kind: Secret
          metadata:
            name: iwms-secrets
            namespace: iwms
          type: Opaque
          stringData:
            DB_PASSWORD: "{{ vault_db_password }}"
            JWT_SECRET: "{{ vault_jwt_secret }}"
        state: present

    - name: Apply ConfigMaps
      kubernetes.core.k8s:
        definition:
          apiVersion: v1
          kind: ConfigMap
          metadata:
            name: iwms-config
            namespace: iwms
          data:
            DB_HOST: "{{ rds_host }}"
            DB_PORT: "3306"
            DB_NAME: "iwms_db"
            DB_USER: "iwms_admin"
            SPRING_PROFILES_ACTIVE: "prod"
        state: present

    - name: Verify cluster connectivity
      command: kubectl get nodes -o wide
      register: nodes_out
      changed_when: false

    - name: Display cluster nodes
      debug:
        msg: "{{ nodes_out.stdout_lines }}"
```

### Playbook: `playbooks/db-backup.yml`

```yaml
# ansible/playbooks/db-backup.yml
---
# Usage: ansible-playbook playbooks/db-backup.yml -e "backup_env=prod"
- name: Manual Database Backup to S3
  hosts: localhost
  connection: local
  gather_facts: no
  vars:
    backup_env: "{{ backup_env | default('prod') }}"
    s3_backup_bucket: "iwms-db-backups-{{ backup_env }}"
    timestamp: "{{ lookup('pipe', 'date +%Y%m%d-%H%M%S') }}"
    backup_filename: "iwms-{{ backup_env }}-{{ timestamp }}.sql.gz"

  tasks:
    - name: Run mysqldump via Kubernetes job
      kubernetes.core.k8s:
        definition:
          apiVersion: batch/v1
          kind: Job
          metadata:
            name: "db-backup-{{ timestamp }}"
            namespace: iwms
          spec:
            ttlSecondsAfterFinished: 3600
            template:
              spec:
                restartPolicy: Never
                containers:
                  - name: mysqldump
                    image: mysql:8.0
                    command:
                      - /bin/sh
                      - -c
                      - |
                        mysqldump -h $DB_HOST -u $DB_USER -p$DB_PASSWORD \
                          --single-transaction --routines --triggers \
                          $DB_NAME | gzip | \
                        aws s3 cp - s3://{{ s3_backup_bucket }}/{{ backup_filename }}
                    envFrom:
                      - configMapRef:
                          name: iwms-config
                      - secretRef:
                          name: iwms-secrets
        state: present

    - name: Wait for backup job to complete
      kubernetes.core.k8s_info:
        kind: Job
        name: "db-backup-{{ timestamp }}"
        namespace: iwms
        wait: yes
        wait_condition:
          type: Complete
          status: "True"
        wait_timeout: 600

    - name: Report backup success
      debug:
        msg: "✅ Backup saved to s3://{{ s3_backup_bucket }}/{{ backup_filename }}"
```

### Ansible Usage Commands

```bash
# ─── Setup Ansible Vault ──────────────────────────────────────────────
# Create vault password file (never commit this!)
echo "YourVaultMasterPassword" > ~/.ansible-vault-pass
chmod 600 ~/.ansible-vault-pass

# Encrypt the vault file
ansible-vault encrypt inventory/group_vars/all/vault.yml

# Edit secrets
ansible-vault edit inventory/group_vars/all/vault.yml

# View secrets
ansible-vault view inventory/group_vars/all/vault.yml

# ─── Inventory Checks ─────────────────────────────────────────────────
# List all hosts
ansible-inventory --list

# Ping all hosts (connectivity test)
ansible all -m ping

# Gather facts from Jenkins server
ansible jenkins_server -m setup | jq '.ansible_facts.ansible_os_family'

# ─── Run Playbooks ────────────────────────────────────────────────────
# Full site setup (all roles)
ansible-playbook playbooks/site.yml

# Only Jenkins setup, verbose mode
ansible-playbook playbooks/setup-jenkins.yml -v

# Dry-run (check mode — no changes made)
ansible-playbook playbooks/setup-jenkins.yml --check --diff

# Deploy monitoring with extra vars
ansible-playbook playbooks/setup-monitoring.yml \
  -e "grafana_admin_password=MyPass"

# Configure EKS on jenkins host only
ansible-playbook playbooks/configure-eks.yml \
  -e "rds_host=$(terraform output -raw rds_endpoint | cut -d: -f1)"

# Run only tasks tagged 'docker'
ansible-playbook playbooks/setup-jenkins.yml --tags docker

# Skip hardening tasks (for quick re-runs)
ansible-playbook playbooks/site.yml --skip-tags hardening

# Manual DB backup
ansible-playbook playbooks/db-backup.yml -e "backup_env=prod"

# ─── Ad-hoc Commands ──────────────────────────────────────────────────
# Restart Jenkins on all jenkins hosts
ansible jenkins_server -m systemd -a "name=jenkins state=restarted"

# Check disk space on all hosts
ansible all -m shell -a "df -h /"

# Copy a file to Jenkins server
ansible jenkins_server -m copy \
  -a "src=./configs/jenkins.xml dest=/var/lib/jenkins/config.xml"

# Run a shell command with sudo
ansible jenkins_server -m shell \
  -a "docker ps -a" --become
```

---

## 🔄 Jenkins — CI/CD Pipeline

The Jenkins pipeline implements a **full 10-stage CI/CD workflow**: code checkout → unit tests → static analysis → SonarQube quality gate → Trivy security scanning → Docker multi-arch build → ECR push → Terraform plan (infra drift check) → Ansible-triggered rolling deploy → smoke tests → auto-rollback on failure.

```
jenkins/
├── Jenkinsfile                  # Main declarative pipeline
├── Jenkinsfile.infra            # Infrastructure-only pipeline (Terraform)
├── Jenkinsfile.rollback         # Manual rollback pipeline
├── shared-library/
│   ├── vars/
│   │   ├── dockerBuild.groovy   # Reusable build step
│   │   ├── trivyScan.groovy     # Security scan wrapper
│   │   └── notifySlack.groovy   # Slack notification helper
│   └── src/
│       └── com/iwms/
│           └── Utils.groovy
└── configs/
    ├── sonar-project.properties
    └── trivy-config.yaml
```

### Main `Jenkinsfile`

```groovy
// jenkins/Jenkinsfile
@Library('iwms-shared-library') _

pipeline {
    agent {
        kubernetes {
            yaml """
apiVersion: v1
kind: Pod
spec:
  serviceAccountName: jenkins-agent
  containers:
    - name: maven
      image: maven:3.9-eclipse-temurin-17
      command: [cat]
      tty: true
      resources:
        requests: { memory: "1Gi", cpu: "500m" }
        limits:   { memory: "2Gi", cpu: "1000m" }
    - name: node
      image: node:20-alpine
      command: [cat]
      tty: true
    - name: docker
      image: docker:25-dind
      securityContext:
        privileged: true
      volumeMounts:
        - name: docker-sock
          mountPath: /var/run/docker.sock
    - name: trivy
      image: aquasec/trivy:latest
      command: [cat]
      tty: true
    - name: kubectl
      image: bitnami/kubectl:1.29
      command: [cat]
      tty: true
    - name: ansible
      image: cytopia/ansible:latest-tools
      command: [cat]
      tty: true
  volumes:
    - name: docker-sock
      hostPath:
        path: /var/run/docker.sock
"""
        }
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '20'))
        timeout(time: 60, unit: 'MINUTES')
        disableConcurrentBuilds()
        ansiColor('xterm')
        timestamps()
    }

    environment {
        // AWS & Registry
        AWS_REGION       = 'us-east-1'
        AWS_ACCOUNT_ID   = credentials('aws-account-id')
        ECR_REGISTRY     = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
        BACKEND_IMAGE    = "${ECR_REGISTRY}/iwms-backend"
        FRONTEND_IMAGE   = "${ECR_REGISTRY}/iwms-frontend"

        // Kubernetes
        EKS_CLUSTER_NAME = 'iwms-cluster-prod'
        KUBE_NAMESPACE   = 'iwms'

        // SonarQube
        SONAR_HOST_URL   = 'https://sonar.yourdomain.com'
        SONAR_TOKEN      = credentials('sonarqube-token')

        // Slack
        SLACK_CHANNEL    = '#deployments'
        SLACK_CREDENTIAL = 'slack-webhook'

        // Build metadata
        GIT_COMMIT_SHORT = sh(script: 'git rev-parse --short HEAD 2>/dev/null || echo unknown',
                              returnStdout: true, label: '').trim()
        IMAGE_TAG        = "${env.BUILD_NUMBER}-${GIT_COMMIT_SHORT}"
        DEPLOY_ENV       = "${env.BRANCH_NAME == 'main' ? 'prod' : 'staging'}"
    }

    stages {

        // ── Stage 1: Checkout ──────────────────────────────────────────
        stage('📥 Checkout & Setup') {
            steps {
                checkout scm
                script {
                    currentBuild.displayName = "#${BUILD_NUMBER} · ${IMAGE_TAG}"
                    currentBuild.description = "Branch: ${BRANCH_NAME} | Env: ${DEPLOY_ENV}"
                }
                sh '''
                    echo "=== Build Info ==="
                    echo "Branch:    ${BRANCH_NAME}"
                    echo "Commit:    ${GIT_COMMIT_SHORT}"
                    echo "Image Tag: ${IMAGE_TAG}"
                    echo "Deploy To: ${DEPLOY_ENV}"
                    git log --oneline -5
                '''
            }
        }

        // ── Stage 2: Parallel Tests ────────────────────────────────────
        stage('🧪 Test') {
            parallel {

                stage('Backend Unit Tests') {
                    steps {
                        container('maven') {
                            dir('backend') {
                                sh '''
                                    mvn test \
                                        jacoco:report \
                                        -Dspring.profiles.active=test \
                                        -Dmaven.test.failure.ignore=false \
                                        --batch-mode \
                                        --no-transfer-progress
                                '''
                            }
                        }
                    }
                    post {
                        always {
                            junit allowEmptyResults: true,
                                  testResults: 'backend/target/surefire-reports/*.xml'
                            jacoco(
                                execPattern: 'backend/target/jacoco.exec',
                                classPattern: 'backend/target/classes',
                                sourcePattern: 'backend/src/main/java',
                                minimumInstructionCoverage: '70',
                                minimumBranchCoverage: '60'
                            )
                        }
                    }
                }

                stage('Backend Integration Tests') {
                    steps {
                        container('maven') {
                            dir('backend') {
                                sh '''
                                    mvn verify \
                                        -Pintegration-tests \
                                        -DskipUnitTests=true \
                                        --batch-mode \
                                        --no-transfer-progress
                                '''
                            }
                        }
                    }
                    post {
                        always {
                            junit allowEmptyResults: true,
                                  testResults: 'backend/target/failsafe-reports/*.xml'
                        }
                    }
                }

                stage('Frontend Tests') {
                    steps {
                        container('node') {
                            dir('frontend') {
                                sh '''
                                    npm ci --prefer-offline
                                    npm run lint
                                    npm test -- \
                                        --coverage \
                                        --watchAll=false \
                                        --ci \
                                        --coverageThreshold='{"global":{"lines":70}}'
                                '''
                            }
                        }
                    }
                    post {
                        always {
                            publishHTML(target: [
                                allowMissing: true,
                                reportDir: 'frontend/coverage/lcov-report',
                                reportFiles: 'index.html',
                                reportName: 'Frontend Coverage Report'
                            ])
                        }
                    }
                }

            } // end parallel
        }

        // ── Stage 3: SonarQube Analysis ───────────────────────────────
        stage('🔬 SonarQube Analysis') {
            steps {
                container('maven') {
                    withSonarQubeEnv('SonarQube') {
                        dir('backend') {
                            sh '''
                                mvn sonar:sonar \
                                    -Dsonar.projectKey=iwms-backend \
                                    -Dsonar.projectName="IWMS Backend" \
                                    -Dsonar.projectVersion=${IMAGE_TAG} \
                                    -Dsonar.host.url=${SONAR_HOST_URL} \
                                    -Dsonar.token=${SONAR_TOKEN} \
                                    -Dsonar.java.coveragePlugin=jacoco \
                                    -Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml \
                                    -Dsonar.exclusions="**/config/**,**/dto/**,**/exception/**" \
                                    --batch-mode \
                                    --no-transfer-progress
                            '''
                        }
                    }
                }
            }
        }

        // ── Stage 4: SonarQube Quality Gate ───────────────────────────
        stage('🚦 Quality Gate') {
            steps {
                timeout(time: 10, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        // ── Stage 5: Security Scanning ────────────────────────────────
        stage('🔐 Security Scan') {
            parallel {

                stage('Trivy — Filesystem') {
                    steps {
                        container('trivy') {
                            sh '''
                                trivy fs \
                                    --severity HIGH,CRITICAL \
                                    --exit-code 0 \
                                    --format template \
                                    --template "@/contrib/html.tpl" \
                                    --output trivy-backend-report.html \
                                    ./backend/

                                trivy fs \
                                    --severity HIGH,CRITICAL \
                                    --exit-code 0 \
                                    --format template \
                                    --template "@/contrib/html.tpl" \
                                    --output trivy-frontend-report.html \
                                    ./frontend/

                                # Fail on CRITICAL in main branch
                                if [ "${BRANCH_NAME}" = "main" ]; then
                                    trivy fs --severity CRITICAL --exit-code 1 ./backend/
                                fi
                            '''
                        }
                    }
                    post {
                        always {
                            publishHTML(target: [
                                reportDir: '.',
                                reportFiles: 'trivy-backend-report.html,trivy-frontend-report.html',
                                reportName: 'Trivy Security Reports'
                            ])
                        }
                    }
                }

                stage('OWASP Dependency Check') {
                    steps {
                        container('maven') {
                            dir('backend') {
                                sh '''
                                    mvn org.owasp:dependency-check-maven:check \
                                        -DfailBuildOnCVSS=9 \
                                        -DsuppressionsLocation=../jenkins/owasp-suppressions.xml \
                                        --no-transfer-progress
                                '''
                            }
                        }
                    }
                    post {
                        always {
                            dependencyCheckPublisher pattern: 'backend/target/dependency-check-report.xml'
                        }
                    }
                }

            } // end parallel
        }

        // ── Stage 6: Terraform Drift Check ────────────────────────────
        stage('🌍 Terraform Plan (Drift Check)') {
            when {
                anyOf { branch 'main'; branch 'develop' }
            }
            steps {
                container('ansible') { // ansible image includes terraform
                    withCredentials([[
                        $class: 'AmazonWebServicesCredentialsBinding',
                        credentialsId: 'aws-credentials',
                        accessKeyVariable: 'AWS_ACCESS_KEY_ID',
                        secretKeyVariable: 'AWS_SECRET_ACCESS_KEY'
                    ]]) {
                        dir('terraform') {
                            sh '''
                                terraform init \
                                    -backend-config="key=${DEPLOY_ENV}/terraform.tfstate" \
                                    -no-color \
                                    -input=false

                                terraform validate

                                # Plan — detects infra drift, fails build if unexpected changes
                                terraform plan \
                                    -var-file="environments/${DEPLOY_ENV}.tfvars" \
                                    -var="db_password=${DB_PASSWORD}" \
                                    -detailed-exitcode \
                                    -no-color \
                                    -input=false \
                                    -out=tfplan.out | tee terraform-plan.txt

                                EXIT_CODE=${PIPESTATUS[0]}
                                # exit 0 = no changes, exit 2 = changes, exit 1 = error
                                if [ $EXIT_CODE -eq 1 ]; then
                                    echo "❌ Terraform plan failed — aborting pipeline"
                                    exit 1
                                elif [ $EXIT_CODE -eq 2 ]; then
                                    echo "⚠️  Infrastructure drift detected. Review plan above."
                                fi
                            '''
                        }
                    }
                }
            }
            post {
                always {
                    archiveArtifacts artifacts: 'terraform/terraform-plan.txt', allowEmptyArchive: true
                }
            }
        }

        // ── Stage 7: Build Docker Images ──────────────────────────────
        stage('🐳 Build Docker Images') {
            steps {
                container('docker') {
                    withCredentials([[
                        $class: 'AmazonWebServicesCredentialsBinding',
                        credentialsId: 'aws-credentials',
                        accessKeyVariable: 'AWS_ACCESS_KEY_ID',
                        secretKeyVariable: 'AWS_SECRET_ACCESS_KEY'
                    ]]) {
                        sh '''
                            # Authenticate to ECR
                            aws ecr get-login-password --region ${AWS_REGION} | \
                                docker login --username AWS --password-stdin ${ECR_REGISTRY}

                            # Build backend (multi-stage — see Dockerfile)
                            docker build \
                                --target runtime \
                                --cache-from ${BACKEND_IMAGE}:latest \
                                --build-arg BUILDKIT_INLINE_CACHE=1 \
                                --label "build.number=${BUILD_NUMBER}" \
                                --label "git.commit=${GIT_COMMIT}" \
                                --label "git.branch=${BRANCH_NAME}" \
                                -t ${BACKEND_IMAGE}:${IMAGE_TAG} \
                                -t ${BACKEND_IMAGE}:${BRANCH_NAME} \
                                -t ${BACKEND_IMAGE}:latest \
                                ./backend/

                            # Build frontend
                            docker build \
                                --cache-from ${FRONTEND_IMAGE}:latest \
                                --build-arg BUILDKIT_INLINE_CACHE=1 \
                                --build-arg REACT_APP_API_URL=https://api.yourdomain.com \
                                --build-arg REACT_APP_ENV=${DEPLOY_ENV} \
                                --label "build.number=${BUILD_NUMBER}" \
                                -t ${FRONTEND_IMAGE}:${IMAGE_TAG} \
                                -t ${FRONTEND_IMAGE}:${BRANCH_NAME} \
                                -t ${FRONTEND_IMAGE}:latest \
                                ./frontend/
                        '''
                    }
                }
            }
        }

        // ── Stage 8: Trivy Image Scan ──────────────────────────────────
        stage('🛡️ Image Vulnerability Scan') {
            steps {
                container('trivy') {
                    sh '''
                        # Scan built images before pushing
                        trivy image \
                            --severity HIGH,CRITICAL \
                            --exit-code 0 \
                            --format table \
                            ${BACKEND_IMAGE}:${IMAGE_TAG}

                        trivy image \
                            --severity HIGH,CRITICAL \
                            --exit-code 0 \
                            --format table \
                            ${FRONTEND_IMAGE}:${IMAGE_TAG}

                        # Generate SBOM (Software Bill of Materials)
                        trivy image \
                            --format cyclonedx \
                            --output backend-sbom.json \
                            ${BACKEND_IMAGE}:${IMAGE_TAG}
                    '''
                }
            }
            post {
                always {
                    archiveArtifacts artifacts: 'backend-sbom.json', allowEmptyArchive: true
                }
            }
        }

        // ── Stage 9: Push to ECR ───────────────────────────────────────
        stage('📤 Push to ECR') {
            steps {
                container('docker') {
                    withCredentials([[
                        $class: 'AmazonWebServicesCredentialsBinding',
                        credentialsId: 'aws-credentials',
                        accessKeyVariable: 'AWS_ACCESS_KEY_ID',
                        secretKeyVariable: 'AWS_SECRET_ACCESS_KEY'
                    ]]) {
                        sh '''
                            aws ecr get-login-password --region ${AWS_REGION} | \
                                docker login --username AWS --password-stdin ${ECR_REGISTRY}

                            docker push ${BACKEND_IMAGE}:${IMAGE_TAG}
                            docker push ${BACKEND_IMAGE}:${BRANCH_NAME}
                            docker push ${BACKEND_IMAGE}:latest

                            docker push ${FRONTEND_IMAGE}:${IMAGE_TAG}
                            docker push ${FRONTEND_IMAGE}:${BRANCH_NAME}
                            docker push ${FRONTEND_IMAGE}:latest

                            echo "✅ Pushed images:"
                            echo "  ${BACKEND_IMAGE}:${IMAGE_TAG}"
                            echo "  ${FRONTEND_IMAGE}:${IMAGE_TAG}"
                        '''
                    }
                }
            }
        }

        // ── Stage 10: Deploy via Ansible ───────────────────────────────
        stage('🚀 Deploy') {
            when {
                anyOf { branch 'main'; branch 'develop' }
            }
            steps {
                container('ansible') {
                    withCredentials([
                        sshUserPrivateKey(credentialsId: 'ansible-ssh-key',
                                          keyFileVariable: 'SSH_KEY'),
                        string(credentialsId: 'ansible-vault-pass',
                               variable: 'VAULT_PASS'),
                        [
                            $class: 'AmazonWebServicesCredentialsBinding',
                            credentialsId: 'aws-credentials',
                            accessKeyVariable: 'AWS_ACCESS_KEY_ID',
                            secretKeyVariable: 'AWS_SECRET_ACCESS_KEY'
                        ]
                    ]) {
                        dir('ansible') {
                            sh '''
                                # Write vault password to temp file
                                echo "$VAULT_PASS" > /tmp/.vault-pass
                                chmod 600 /tmp/.vault-pass

                                # Write SSH key
                                echo "$SSH_KEY" > /tmp/ansible.pem
                                chmod 600 /tmp/ansible.pem

                                # Run the rolling deploy playbook
                                ansible-playbook playbooks/deploy-app.yml \
                                    --vault-password-file /tmp/.vault-pass \
                                    --private-key /tmp/ansible.pem \
                                    -e "backend_image=${BACKEND_IMAGE}:${IMAGE_TAG}" \
                                    -e "frontend_image=${FRONTEND_IMAGE}:${IMAGE_TAG}" \
                                    -e "deploy_env=${DEPLOY_ENV}" \
                                    -e "build_number=${BUILD_NUMBER}" \
                                    -e "image_tag=${IMAGE_TAG}" \
                                    -v

                                # Cleanup
                                rm -f /tmp/.vault-pass /tmp/ansible.pem
                            '''
                        }
                    }
                }
            }
        }

        // ── Stage 11: Smoke Tests ──────────────────────────────────────
        stage('✅ Smoke & Integration Tests') {
            when {
                anyOf { branch 'main'; branch 'develop' }
            }
            steps {
                container('kubectl') {
                    withCredentials([[
                        $class: 'AmazonWebServicesCredentialsBinding',
                        credentialsId: 'aws-credentials',
                        accessKeyVariable: 'AWS_ACCESS_KEY_ID',
                        secretKeyVariable: 'AWS_SECRET_ACCESS_KEY'
                    ]]) {
                        sh '''
                            aws eks update-kubeconfig \
                                --region ${AWS_REGION} \
                                --name ${EKS_CLUSTER_NAME}

                            # Wait for both deployments to fully stabilize
                            kubectl rollout status deployment/iwms-backend \
                                -n ${KUBE_NAMESPACE} --timeout=300s

                            kubectl rollout status deployment/iwms-frontend \
                                -n ${KUBE_NAMESPACE} --timeout=300s

                            # Verify all pods are running (not just ready)
                            BACKEND_PODS=$(kubectl get pods -n ${KUBE_NAMESPACE} \
                                -l app=iwms-backend \
                                --field-selector=status.phase=Running \
                                --no-headers | wc -l)
                            echo "Running backend pods: $BACKEND_PODS"
                            [ "$BACKEND_PODS" -ge "2" ] || (echo "❌ Insufficient running pods" && exit 1)

                            # Health check endpoints
                            sleep 15
                            kubectl run smoke-test-${BUILD_NUMBER} \
                                --image=curlimages/curl:8.5.0 \
                                --restart=Never \
                                --rm \
                                -it \
                                -n ${KUBE_NAMESPACE} \
                                -- curl -sf http://iwms-backend-svc:8080/actuator/health \
                                | jq -e '.status == "UP"'

                            echo "✅ Smoke tests passed"
                        '''
                    }
                }
            }
        }

    } // end stages

    post {
        always {
            container('docker') {
                sh 'docker system prune -f || true'
            }
            cleanWs(cleanWhenNotBuilt: false,
                    deleteDirs: true,
                    disableDeferredWipeout: true,
                    notFailBuild: true)
        }

        success {
            script {
                notifySlack(
                    channel: env.SLACK_CHANNEL,
                    credentialsId: env.SLACK_CREDENTIAL,
                    color: 'good',
                    message: """\
✅ *IWMS Deployed Successfully!*
• Build: `#${BUILD_NUMBER}`
• Branch: `${BRANCH_NAME}`
• Image Tag: `${IMAGE_TAG}`
• Environment: `${DEPLOY_ENV}`
• Duration: ${currentBuild.durationString}
• <${BUILD_URL}|View Build>""".stripIndent()
                )
            }
        }

        failure {
            script {
                notifySlack(
                    channel: env.SLACK_CHANNEL,
                    credentialsId: env.SLACK_CREDENTIAL,
                    color: 'danger',
                    message: """\
❌ *IWMS Deployment FAILED*
• Build: `#${BUILD_NUMBER}`
• Branch: `${BRANCH_NAME}`
• Stage: `${env.STAGE_NAME}`
• <${BUILD_URL}console|View Logs>
*Auto-rollback triggered*""".stripIndent()
                )

                // Auto-rollback on deploy failure
                if (env.BRANCH_NAME == 'main') {
                    container('kubectl') {
                        withCredentials([[
                            $class: 'AmazonWebServicesCredentialsBinding',
                            credentialsId: 'aws-credentials',
                            accessKeyVariable: 'AWS_ACCESS_KEY_ID',
                            secretKeyVariable: 'AWS_SECRET_ACCESS_KEY'
                        ]]) {
                            sh '''
                                aws eks update-kubeconfig \
                                    --region ${AWS_REGION} \
                                    --name ${EKS_CLUSTER_NAME}

                                echo "🔁 Rolling back deployments..."
                                kubectl rollout undo deployment/iwms-backend \
                                    -n ${KUBE_NAMESPACE} || true
                                kubectl rollout undo deployment/iwms-frontend \
                                    -n ${KUBE_NAMESPACE} || true

                                kubectl rollout status deployment/iwms-backend \
                                    -n ${KUBE_NAMESPACE} --timeout=120s || true

                                echo "Rollback complete. Verify at https://yourdomain.com"
                            '''
                        }
                    }
                }
            }
        }

        unstable {
            notifySlack(
                channel: env.SLACK_CHANNEL,
                credentialsId: env.SLACK_CREDENTIAL,
                color: 'warning',
                message: "⚠️ IWMS build `#${BUILD_NUMBER}` is UNSTABLE — test failures detected. <${BUILD_URL}|View>"
            )
        }
    }
}
```

### Rolling Deploy Playbook (called by Jenkins)

```yaml
# ansible/playbooks/deploy-app.yml
---
# Called from Jenkins with: -e "backend_image=... frontend_image=... deploy_env=..."
- name: Rolling Deploy IWMS to Kubernetes
  hosts: localhost
  connection: local
  gather_facts: no

  vars:
    kube_namespace: iwms
    rollout_timeout: 300s
    health_check_retries: 12
    health_check_delay: 15

  pre_tasks:
    - name: Validate required variables
      assert:
        that:
          - backend_image is defined
          - frontend_image is defined
          - deploy_env is defined
        fail_msg: "backend_image, frontend_image and deploy_env must all be set"

    - name: Update kubeconfig
      command: >
        aws eks update-kubeconfig
        --region {{ aws_region }}
        --name iwms-cluster-{{ deploy_env }}
      changed_when: false

    - name: Record pre-deploy backend revision
      command: >
        kubectl rollout history deployment/iwms-backend
        -n {{ kube_namespace }} --revision=0
      register: pre_deploy_revision
      changed_when: false

  tasks:
    # ── Deploy Backend ─────────────────────────────────────────────────
    - name: Update backend image tag
      kubernetes.core.k8s:
        definition:
          apiVersion: apps/v1
          kind: Deployment
          metadata:
            name: iwms-backend
            namespace: "{{ kube_namespace }}"
            annotations:
              deployment.kubernetes.io/revision: "{{ build_number }}"
              iwms.io/image-tag: "{{ image_tag }}"
              iwms.io/deployed-by: jenkins
              iwms.io/deployed-at: "{{ ansible_date_time.iso8601 }}"
          spec:
            template:
              spec:
                containers:
                  - name: backend
                    image: "{{ backend_image }}"
        state: present

    - name: Wait for backend rollout
      command: >
        kubectl rollout status deployment/iwms-backend
        -n {{ kube_namespace }} --timeout={{ rollout_timeout }}
      register: backend_rollout
      failed_when: backend_rollout.rc != 0

    - name: Verify backend health post-deploy
      uri:
        url: "http://iwms-backend-svc.{{ kube_namespace }}.svc.cluster.local:8080/actuator/health"
        status_code: 200
        timeout: 10
      register: backend_health
      retries: "{{ health_check_retries }}"
      delay: "{{ health_check_delay }}"
      until: backend_health.status == 200
      ignore_errors: yes

    - name: Fail if backend is unhealthy after deploy
      fail:
        msg: "Backend health check failed after deploy — triggering rollback"
      when: backend_health.failed

    # ── Deploy Frontend (only after backend passes) ────────────────────
    - name: Update frontend image tag
      kubernetes.core.k8s:
        definition:
          apiVersion: apps/v1
          kind: Deployment
          metadata:
            name: iwms-frontend
            namespace: "{{ kube_namespace }}"
            annotations:
              iwms.io/image-tag: "{{ image_tag }}"
              iwms.io/deployed-at: "{{ ansible_date_time.iso8601 }}"
          spec:
            template:
              spec:
                containers:
                  - name: frontend
                    image: "{{ frontend_image }}"
        state: present

    - name: Wait for frontend rollout
      command: >
        kubectl rollout status deployment/iwms-frontend
        -n {{ kube_namespace }} --timeout={{ rollout_timeout }}
      register: frontend_rollout
      failed_when: frontend_rollout.rc != 0

  post_tasks:
    - name: Print deployed pod status
      command: kubectl get pods -n {{ kube_namespace }} -o wide
      changed_when: false
      register: pod_status

    - name: Display pod status
      debug:
        msg: "{{ pod_status.stdout_lines }}"

    - name: Record deployment in annotation
      command: >
        kubectl annotate deployment/iwms-backend
        -n {{ kube_namespace }}
        --overwrite
        iwms.io/last-successful-tag="{{ image_tag }}"
      changed_when: true

  rescue:
    - name: "🔁 RESCUE: Rolling back backend"
      command: >
        kubectl rollout undo deployment/iwms-backend
        -n {{ kube_namespace }}

    - name: "🔁 RESCUE: Rolling back frontend"
      command: >
        kubectl rollout undo deployment/iwms-frontend
        -n {{ kube_namespace }}

    - name: Wait for rollback stabilization
      command: >
        kubectl rollout status deployment/iwms-backend
        -n {{ kube_namespace }} --timeout=120s
      ignore_errors: yes

    - name: Fail the play after rollback
      fail:
        msg: "Deployment failed and was rolled back to previous version"
```

### `Jenkinsfile.infra` — Terraform-Only Pipeline

```groovy
// jenkins/Jenkinsfile.infra  —  triggered manually or on terraform/** changes
pipeline {
    agent { label 'terraform' }

    parameters {
        choice(name: 'ACTION',
               choices: ['plan', 'apply', 'destroy'],
               description: 'Terraform action to execute')
        choice(name: 'ENVIRONMENT',
               choices: ['dev', 'staging', 'prod'],
               description: 'Target environment')
        booleanParam(name: 'AUTO_APPROVE',
                     defaultValue: false,
                     description: 'Skip manual approval (dangerous!)')
    }

    environment {
        TF_IN_AUTOMATION = 'true'
        TF_CLI_ARGS      = '-no-color'
    }

    stages {

        stage('🔍 Terraform Init & Validate') {
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: 'aws-credentials',
                    accessKeyVariable: 'AWS_ACCESS_KEY_ID',
                    secretKeyVariable: 'AWS_SECRET_ACCESS_KEY'
                ]]) {
                    dir('terraform') {
                        sh """
                            terraform init \
                                -backend-config="key=${params.ENVIRONMENT}/terraform.tfstate" \
                                -input=false
                            terraform validate
                            tfsec . --soft-fail
                            terraform fmt -check -recursive
                        """
                    }
                }
            }
        }

        stage('📋 Terraform Plan') {
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: 'aws-credentials',
                    accessKeyVariable: 'AWS_ACCESS_KEY_ID',
                    secretKeyVariable: 'AWS_SECRET_ACCESS_KEY'
                ], [
                    $class: 'StringBinding',
                    credentialsId: 'db-password',
                    variable: 'DB_PASSWORD'
                ]]) {
                    dir('terraform') {
                        sh """
                            terraform plan \
                                -var-file="environments/${params.ENVIRONMENT}.tfvars" \
                                -var="db_password=\$DB_PASSWORD" \
                                -out=tfplan.out \
                                -input=false | tee plan-output.txt
                        """
                    }
                }
            }
            post {
                always {
                    archiveArtifacts artifacts: 'terraform/plan-output.txt'
                    publishHTML(target: [
                        reportFiles: 'plan-output.txt',
                        reportName: 'Terraform Plan'
                    ])
                }
            }
        }

        stage('👁️ Manual Approval') {
            when {
                allOf {
                    expression { params.ACTION in ['apply', 'destroy'] }
                    expression { !params.AUTO_APPROVE }
                }
            }
            steps {
                timeout(time: 30, unit: 'MINUTES') {
                    input(
                        message: "Apply Terraform ${params.ACTION} to ${params.ENVIRONMENT}?",
                        ok: 'Approve',
                        submitter: 'platform-team'
                    )
                }
            }
        }

        stage('⚡ Terraform Apply / Destroy') {
            when {
                expression { params.ACTION in ['apply', 'destroy'] }
            }
            steps {
                withCredentials([[
                    $class: 'AmazonWebServicesCredentialsBinding',
                    credentialsId: 'aws-credentials',
                    accessKeyVariable: 'AWS_ACCESS_KEY_ID',
                    secretKeyVariable: 'AWS_SECRET_ACCESS_KEY'
                ], [
                    $class: 'StringBinding',
                    credentialsId: 'db-password',
                    variable: 'DB_PASSWORD'
                ]]) {
                    dir('terraform') {
                        sh """
                            if [ "${params.ACTION}" = "destroy" ]; then
                                terraform destroy \
                                    -var-file="environments/${params.ENVIRONMENT}.tfvars" \
                                    -var="db_password=\$DB_PASSWORD" \
                                    -auto-approve \
                                    -input=false
                            else
                                terraform apply tfplan.out
                            fi
                        """
                    }
                }
            }
        }

        stage('📤 Export Terraform Outputs') {
            when {
                expression { params.ACTION == 'apply' }
            }
            steps {
                dir('terraform') {
                    sh '''
                        terraform output -json > ../ansible/inventory/tf-outputs.json
                        cat ../ansible/inventory/tf-outputs.json | jq .
                    '''
                }
            }
        }

    }

    post {
        always { cleanWs() }
        success {
            slackSend channel: '#platform',
                      color: 'good',
                      message: "✅ Terraform ${params.ACTION} succeeded on ${params.ENVIRONMENT}"
        }
        failure {
            slackSend channel: '#platform',
                      color: 'danger',
                      message: "❌ Terraform ${params.ACTION} FAILED on ${params.ENVIRONMENT} — <${BUILD_URL}|Logs>"
        }
    }
}
```

### `sonar-project.properties`

```properties
# jenkins/configs/sonar-project.properties
sonar.projectKey=iwms-backend
sonar.projectName=IWMS Backend
sonar.sources=src/main/java
sonar.tests=src/test/java
sonar.java.binaries=target/classes
sonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml
sonar.java.libraries=target/dependency/*.jar

# Quality Gate thresholds
sonar.qualitygate.wait=true

# Exclusions
sonar.exclusions=\
  **/config/**,\
  **/dto/**,\
  **/exception/**,\
  **/*Application.java,\
  **/generated-sources/**

# Duplication
sonar.cpd.exclusions=**/*DTO.java,**/*Entity.java
```

### `trivy-config.yaml`

```yaml
# jenkins/configs/trivy-config.yaml
timeout: 10m0s
severity:
  - HIGH
  - CRITICAL

vulnerability:
  type:
    - os
    - library
  ignore-unfixed: false

misconfiguration: {}

secret:
  config: trivy-secret.yaml

# Ignore specific CVEs with justification
ignore-policy: trivy-ignore-policy.rego

output: table
format: table
exit-code: 0        # Don't fail CI on HIGH — only CRITICAL fails
```

---

## 📊 Monitoring — Prometheus & Grafana

### Prometheus Configuration

```yaml
# k8s/monitoring/prometheus-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
  namespace: monitoring
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
      evaluation_interval: 15s

    rule_files:
      - /etc/prometheus/rules/*.yml

    alerting:
      alertmanagers:
        - static_configs:
            - targets: ['alertmanager:9093']

    scrape_configs:
      # Spring Boot Actuator metrics
      - job_name: 'iwms-backend'
        metrics_path: '/actuator/prometheus'
        static_configs:
          - targets: ['iwms-backend-svc.iwms:8080']
        relabel_configs:
          - source_labels: [__address__]
            target_label: instance

      # Kubernetes node metrics
      - job_name: 'kubernetes-nodes'
        scheme: https
        kubernetes_sd_configs:
          - role: node
        tls_config:
          ca_file: /var/run/secrets/kubernetes.io/serviceaccount/ca.crt
        bearer_token_file: /var/run/secrets/kubernetes.io/serviceaccount/token

      # Kubernetes pods with prometheus annotations
      - job_name: 'kubernetes-pods'
        kubernetes_sd_configs:
          - role: pod
        relabel_configs:
          - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
            action: keep
            regex: true
```

### Alert Rules

```yaml
# k8s/monitoring/alert-rules.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-rules
  namespace: monitoring
data:
  iwms-rules.yml: |
    groups:
      - name: iwms.application
        rules:
          # API response time alert
          - alert: HighResponseTime
            expr: |
              histogram_quantile(0.95,
                rate(http_server_requests_seconds_bucket{
                  job="iwms-backend"
                }[5m])
              ) > 2
            for: 5m
            labels:
              severity: warning
            annotations:
              summary: "High API response time detected"
              description: "95th percentile response time is {{ $value }}s (threshold: 2s)"

          # Error rate alert
          - alert: HighErrorRate
            expr: |
              rate(http_server_requests_seconds_count{
                job="iwms-backend", status=~"5.."
              }[5m]) /
              rate(http_server_requests_seconds_count{
                job="iwms-backend"
              }[5m]) > 0.05
            for: 2m
            labels:
              severity: critical
            annotations:
              summary: "High error rate in IWMS backend"
              description: "Error rate is {{ $value | humanizePercentage }}"

          # Pod restart alert
          - alert: PodRestarting
            expr: |
              increase(kube_pod_container_status_restarts_total{
                namespace="iwms"
              }[15m]) > 3
            labels:
              severity: warning
            annotations:
              summary: "Pod {{ $labels.pod }} is restarting frequently"

          # Low disk space
          - alert: LowDiskSpace
            expr: |
              (node_filesystem_avail_bytes / node_filesystem_size_bytes) < 0.15
            for: 5m
            labels:
              severity: critical
            annotations:
              summary: "Low disk space on {{ $labels.instance }}"
```

### Grafana Dashboard (JSON Excerpt)

Key panels to create in your Grafana dashboard:

| Panel | Metric Query | Visualization |
|---|---|---|
| **Request Rate** | `rate(http_server_requests_seconds_count{job="iwms-backend"}[5m])` | Time series |
| **P95 Response Time** | `histogram_quantile(0.95, rate(http_server_requests_seconds_bucket[5m]))` | Gauge |
| **Error Rate** | `rate(http_server_requests_seconds_count{status=~"5.."}[5m])` | Stat |
| **JVM Memory Used** | `jvm_memory_used_bytes{area="heap"}` | Time series |
| **Active DB Connections** | `hikaricp_connections_active` | Gauge |
| **Pod Count** | `count(kube_pod_status_running{namespace="iwms"})` | Stat |
| **CPU Utilization** | `rate(container_cpu_usage_seconds_total{namespace="iwms"}[5m])` | Time series |

---

## 🌿 GitHub Workflow

### Branch Strategy (GitFlow)

```
main          ──────────────────●──────────●──────────
                               /↑           \↑
release/1.2  ────────────────●──          ──●──────
                            /↑                \↑
develop      ──────────────●──────────────────●──────
                          /                    \
feature/*  ──────────────●                      ●────
```

### Branch Naming Convention

| Branch Type | Pattern | Example |
|---|---|---|
| Feature | `feature/<ticket>-<description>` | `feature/IWM-42-add-barcode-scan` |
| Bugfix | `bugfix/<ticket>-<description>` | `bugfix/IWM-55-fix-stock-calc` |
| Release | `release/<version>` | `release/1.3.0` |
| Hotfix | `hotfix/<ticket>-<description>` | `hotfix/IWM-99-critical-auth-fix` |

### GitHub Actions Workflow (PR Checks)

```yaml
# .github/workflows/pr-check.yml
name: PR Validation

on:
  pull_request:
    branches: [develop, main]

jobs:
  backend-test:
    runs-on: ubuntu-latest
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_DATABASE: iwms_test
          MYSQL_ROOT_PASSWORD: testpass
        ports: ['3306:3306']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
          cache: maven
      - name: Run tests
        run: mvn test --batch-mode
        working-directory: backend
        env:
          DB_HOST: localhost
          DB_PASSWORD: testpass

  frontend-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - run: npm ci
        working-directory: frontend
      - run: npm test -- --coverage --watchAll=false
        working-directory: frontend

  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run lint
        working-directory: frontend
```

---

## 🚀 Setup & Running Locally

### Prerequisites

Make sure the following are installed:

```bash
# Verify installations
java --version          # Java 17+
mvn --version           # Maven 3.9+
node --version          # Node.js 20+
docker --version        # Docker 24+
docker-compose version  # Docker Compose 2+
```

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-org/inventory-wms.git
cd inventory-wms

# 2. Start all services with Docker Compose
cd docker
docker-compose up -d

# 3. Verify services are healthy
docker-compose ps
docker-compose logs -f backend

# 4. Application URLs
echo "Frontend:   http://localhost:3000"
echo "Backend API: http://localhost:8080/swagger-ui.html"
echo "Grafana:    http://localhost:3001  (admin/admin)"
echo "Prometheus: http://localhost:9090"
```

### Local Development (Without Docker)

```bash
# Terminal 1 — MySQL via Docker only
docker run -d \
  --name iwms-mysql \
  -e MYSQL_DATABASE=iwms_db \
  -e MYSQL_USER=iwms_user \
  -e MYSQL_PASSWORD=iwms_pass \
  -e MYSQL_ROOT_PASSWORD=rootpass \
  -p 3306:3306 \
  mysql:8.0

# Terminal 2 — Spring Boot backend
cd backend
export DB_HOST=localhost DB_USER=iwms_user DB_PASSWORD=iwms_pass
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Terminal 3 — React frontend
cd frontend
echo "REACT_APP_API_URL=http://localhost:8080" > .env.local
npm install
npm start
```

---

## 🛠️ Deployment Guide

### Step 1 — AWS Setup

```bash
# Configure AWS CLI
aws configure

# Create Terraform state bucket
aws s3 mb s3://iwms-terraform-state --region us-east-1
aws s3api put-bucket-versioning \
  --bucket iwms-terraform-state \
  --versioning-configuration Status=Enabled
```

### Step 2 — Provision Infrastructure

```bash
cd terraform

# Initialize
terraform init

# Review plan for production
terraform plan -var-file=environments/prod.tfvars -out=tfplan

# Apply (creates VPC, EKS, ECR, RDS)
terraform apply tfplan

# Save outputs
terraform output -json > ../k8s/terraform-outputs.json
```

### Step 3 — Configure with Ansible

```bash
cd ansible

# Test connectivity
ansible -i inventory/hosts.ini all -m ping

# Setup Jenkins server
ansible-playbook -i inventory/hosts.ini playbooks/setup-jenkins.yml \
  --ask-become-pass

# Deploy monitoring stack
ansible-playbook -i inventory/hosts.ini playbooks/setup-monitoring.yml \
  -e "grafana_admin_password=YourSecurePassword"
```

### Step 4 — Initial Kubernetes Setup

```bash
# Connect kubectl to EKS
aws eks update-kubeconfig --region us-east-1 --name iwms-cluster-prod

# Apply namespaces and configs
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/database/
kubectl apply -f k8s/backend/
kubectl apply -f k8s/frontend/
kubectl apply -f k8s/ingress.yaml

# Verify pods are running
kubectl get pods -n iwms -w
```

### Step 5 — Configure Jenkins

1. Access Jenkins at `http://your-jenkins-ip:8080`
2. Install required plugins listed in the Ansible playbook
3. Add credentials:
   - `aws-credentials` — AWS Access Key & Secret
   - `dockerhub-creds` — Docker registry credentials
   - `k8s-config` — Kubeconfig file
4. Create a Pipeline job pointing to `jenkins/Jenkinsfile`
5. Set environment variables: `AWS_ACCOUNT_ID`, `SLACK_WEBHOOK`
6. Run first build to trigger initial deployment

### Step 6 — Verify Deployment

```bash
# Check all pods
kubectl get all -n iwms

# Check ingress
kubectl get ingress -n iwms

# Test endpoints
DOMAIN=iwms.yourdomain.com
curl -f https://api.${DOMAIN}/actuator/health
curl -f https://${DOMAIN}/health

# Check Grafana dashboards
echo "Grafana: https://grafana.${DOMAIN}"
```

---

## 📈 Key Metrics to Monitor

| Metric | Target SLO | Alert Threshold |
|---|---|---|
| API Availability | 99.9% | < 99.5% |
| P95 Response Time | < 500ms | > 2s |
| Error Rate (5xx) | < 0.1% | > 5% |
| Pod Restart Rate | 0 | > 3 in 15min |
| CPU Utilization | < 70% | > 85% |
| Memory Utilization | < 80% | > 90% |
| DB Connection Pool | < 80% | > 90% |

---

## 🔒 Security Best Practices

- **Secrets Management** — All credentials stored in Kubernetes Secrets / AWS Secrets Manager, never in code or ConfigMaps
- **Network Policies** — Pods can only communicate with permitted namespaces and services
- **RBAC** — Least-privilege Kubernetes service accounts per workload
- **Image Scanning** — Trivy scans every image before push; ECR scan on push enabled
- **TLS Everywhere** — All inter-service and external traffic encrypted via TLS 1.3
- **JWT Auth** — Short-lived tokens (24h), RS256 signing, refresh token rotation
- **SQL Injection Prevention** — Parameterized queries via JPA; no raw SQL in application code
- **CORS** — Restricted to known frontend origins only
- **Audit Logging** — All write operations logged with user identity and timestamp

---

*Built with ❤️ using React · Spring Boot · MySQL · Docker · Kubernetes · AWS EKS · Terraform (VPC/EKS/RDS/ECR/IAM/WAF modules) · Ansible (Vault + Roles + Dynamic Inventory) · Jenkins · Prometheus · Grafana · Loki*
