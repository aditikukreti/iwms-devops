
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
