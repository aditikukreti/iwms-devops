package com.iwms.service;

import com.iwms.dto.ProductDTO;
import com.iwms.model.Product;
import com.iwms.model.Warehouse;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-04-19T13:04:57+0530",
    comments = "version: 1.5.5.Final, compiler: Eclipse JDT (IDE) 3.46.0.v20260407-0427, environment: Java 21.0.10 (Eclipse Adoptium)"
)
@Component
public class ProductMapperImpl implements ProductMapper {

    @Override
    public ProductDTO toDTO(Product entity) {
        if ( entity == null ) {
            return null;
        }

        ProductDTO.ProductDTOBuilder productDTO = ProductDTO.builder();

        productDTO.warehouseId( entityWarehouseId( entity ) );
        productDTO.id( entity.getId() );
        productDTO.sku( entity.getSku() );
        productDTO.name( entity.getName() );
        productDTO.description( entity.getDescription() );
        productDTO.category( entity.getCategory() );
        productDTO.price( entity.getPrice() );
        productDTO.stockLevel( entity.getStockLevel() );
        productDTO.reorderPoint( entity.getReorderPoint() );
        productDTO.warehouseZone( entity.getWarehouseZone() );
        productDTO.unitOfMeasure( entity.getUnitOfMeasure() );
        productDTO.createdAt( entity.getCreatedAt() );
        productDTO.updatedAt( entity.getUpdatedAt() );

        return productDTO.build();
    }

    @Override
    public Product toEntity(ProductDTO dto) {
        if ( dto == null ) {
            return null;
        }

        Product.ProductBuilder product = Product.builder();

        product.warehouse( productDTOToWarehouse( dto ) );
        product.id( dto.getId() );
        product.sku( dto.getSku() );
        product.name( dto.getName() );
        product.description( dto.getDescription() );
        product.category( dto.getCategory() );
        product.price( dto.getPrice() );
        product.stockLevel( dto.getStockLevel() );
        product.reorderPoint( dto.getReorderPoint() );
        product.warehouseZone( dto.getWarehouseZone() );
        product.unitOfMeasure( dto.getUnitOfMeasure() );
        product.createdAt( dto.getCreatedAt() );
        product.updatedAt( dto.getUpdatedAt() );

        return product.build();
    }

    @Override
    public void updateFromDTO(ProductDTO dto, Product entity) {
        if ( dto == null ) {
            return;
        }

        if ( entity.getWarehouse() == null ) {
            entity.setWarehouse( Warehouse.builder().build() );
        }
        productDTOToWarehouse1( dto, entity.getWarehouse() );
        entity.setSku( dto.getSku() );
        entity.setName( dto.getName() );
        entity.setDescription( dto.getDescription() );
        entity.setCategory( dto.getCategory() );
        entity.setPrice( dto.getPrice() );
        entity.setStockLevel( dto.getStockLevel() );
        entity.setReorderPoint( dto.getReorderPoint() );
        entity.setWarehouseZone( dto.getWarehouseZone() );
        entity.setUnitOfMeasure( dto.getUnitOfMeasure() );
    }

    private Long entityWarehouseId(Product product) {
        if ( product == null ) {
            return null;
        }
        Warehouse warehouse = product.getWarehouse();
        if ( warehouse == null ) {
            return null;
        }
        Long id = warehouse.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }

    protected Warehouse productDTOToWarehouse(ProductDTO productDTO) {
        if ( productDTO == null ) {
            return null;
        }

        Warehouse.WarehouseBuilder warehouse = Warehouse.builder();

        warehouse.id( productDTO.getWarehouseId() );

        return warehouse.build();
    }

    protected void productDTOToWarehouse1(ProductDTO productDTO, Warehouse mappingTarget) {
        if ( productDTO == null ) {
            return;
        }

        mappingTarget.setId( productDTO.getWarehouseId() );
    }
}
