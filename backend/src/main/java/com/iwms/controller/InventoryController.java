package com.iwms.controller;

import com.iwms.dto.StockMovementDTO;
import com.iwms.service.InventoryService;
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

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
@Tag(name = "Inventory", description = "Inventory and stock movement operations")
public class InventoryController {

    private final InventoryService inventoryService;

    @PostMapping("/movement")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @Operation(summary = "Record a new stock movement (IN, OUT, ADJUSTMENT)")
    public ResponseEntity<StockMovementDTO> recordMovement(@Valid @RequestBody StockMovementDTO movementDTO) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inventoryService.recordMovement(movementDTO));
    }

    @GetMapping("/product/{productId}/history")
    @Operation(summary = "Get stock movement history for a specific product")
    public ResponseEntity<Page<StockMovementDTO>> getProductHistory(@PathVariable Long productId, Pageable pageable) {
        return ResponseEntity.ok(inventoryService.getHistoryByProduct(productId, pageable));
    }

    @GetMapping("/recent-activity")
    @Operation(summary = "Get recent stock movements across all products")
    public ResponseEntity<List<StockMovementDTO>> getRecentActivity() {
        return ResponseEntity.ok(inventoryService.getRecentActivity());
    }
}
