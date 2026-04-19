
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
