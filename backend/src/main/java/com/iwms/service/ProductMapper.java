package com.iwms.service;

import com.iwms.dto.ProductDTO;
import com.iwms.model.Product;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface ProductMapper {

    @Mapping(source = "warehouse.id", target = "warehouseId")
    ProductDTO toDTO(Product entity);

    @Mapping(source = "warehouseId", target = "warehouse.id")
    Product toEntity(ProductDTO dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(source = "warehouseId", target = "warehouse.id")
    void updateFromDTO(ProductDTO dto, @MappingTarget Product entity);
}
