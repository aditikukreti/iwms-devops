package com.iwms.service;

import com.iwms.dto.StockMovementDTO;
import com.iwms.exception.ResourceNotFoundException;
import com.iwms.model.Product;
import com.iwms.model.StockMovement;
import com.iwms.repository.ProductRepository;
import com.iwms.repository.StockMovementRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class InventoryService {

    private final StockMovementRepository stockMovementRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;

    public StockMovementDTO recordMovement(StockMovementDTO dto) {
        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        StockMovement.MovementType type = StockMovement.MovementType.valueOf(dto.getMovementType().toUpperCase());
        
        // Update product stock using existing ProductService logic
        try {
            switch (type) {
                case IN -> productService.updateStock(product.getId(), dto.getQuantity(), "ADD");
                case OUT -> productService.updateStock(product.getId(), dto.getQuantity(), "SUBTRACT");
                case ADJUSTMENT -> {
                    // For adjustments, if it's meant to set the stock or adjust by a delta,
                    // we'll interpret it as a delta (ADD or SUBTRACT internally if negative).
                    // In a real system, you might pass 'SET' and have quantity be the target,
                    // but we'll assume ADJUSTMENT means adding/subtracting the quantity appropriately.
                    productService.updateStock(product.getId(), dto.getQuantity(), "ADD");
                }
            }
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid stock movement: " + e.getMessage());
        }

        // Record the movement
        String username = "System";
        if (SecurityContextHolder.getContext().getAuthentication() != null) {
            username = SecurityContextHolder.getContext().getAuthentication().getName();
        }

        StockMovement movement = StockMovement.builder()
                .product(product)
                .movementType(type)
                .quantity(dto.getQuantity())
                .referenceNo(dto.getReferenceNo())
                .notes(dto.getNotes())
                .performedBy(dto.getPerformedBy() != null ? dto.getPerformedBy() : username)
                .build();

        return toDTO(stockMovementRepository.save(movement));
    }

    @Transactional(readOnly = true)
    public Page<StockMovementDTO> getHistoryByProduct(Long productId, Pageable pageable) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product not found");
        }
        return stockMovementRepository.findByProductIdOrderByCreatedAtDesc(productId, pageable)
                .map(this::toDTO);
    }

    @Transactional(readOnly = true)
    public List<StockMovementDTO> getRecentActivity() {
        return stockMovementRepository.findTop10ByOrderByCreatedAtDesc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private StockMovementDTO toDTO(StockMovement movement) {
        return StockMovementDTO.builder()
                .id(movement.getId())
                .productId(movement.getProduct().getId())
                .productName(movement.getProduct().getName())
                .productSku(movement.getProduct().getSku())
                .movementType(movement.getMovementType().name())
                .quantity(movement.getQuantity())
                .referenceNo(movement.getReferenceNo())
                .notes(movement.getNotes())
                .performedBy(movement.getPerformedBy())
                .createdAt(movement.getCreatedAt())
                .build();
    }
}
