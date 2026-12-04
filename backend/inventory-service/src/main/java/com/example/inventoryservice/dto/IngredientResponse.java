package com.example.inventoryservice.dto;

import java.math.BigDecimal;

public record IngredientResponse(
    Long id,
    String code,
    String name,
    String unit,
    Double quantityInStock,
    Double minQuantity,
    BigDecimal unitPrice,
    String status
) {}

