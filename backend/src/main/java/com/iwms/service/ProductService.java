package com.iwms.service;

import com.iwms.dto.ProductDTO;
import com.iwms.exception.ResourceNotFoundException;
import com.iwms.exception.DuplicateSkuException;
import com.iwms.exception.InsufficientStockException;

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
