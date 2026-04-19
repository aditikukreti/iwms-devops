package com.iwms.repository;

import com.iwms.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    boolean existsBySku(String sku);

    @Query("SELECT p FROM Product p WHERE " +
           "(:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:category IS NULL OR LOWER(p.category) = LOWER(:category)) AND " +
           "(:stockStatus IS NULL OR " +
           "  (:stockStatus = 'out' AND p.stockLevel = 0) OR " +
           "  (:stockStatus = 'low' AND p.stockLevel <= p.reorderPoint AND p.stockLevel > 0) OR " +
           "  (:stockStatus = 'ok' AND p.stockLevel > p.reorderPoint))")
    Page<Product> findWithFilters(@Param("search") String search, 
                                  @Param("category") String category, 
                                  @Param("stockStatus") String stockStatus, 
                                  Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.stockLevel <= p.reorderPoint")
    Page<Product> findByStockLevelLessThanEqualReorderPoint(Pageable pageable);
}
