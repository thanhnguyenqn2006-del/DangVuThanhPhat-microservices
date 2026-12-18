package com.example.inventoryservice.dto;

import java.time.LocalDateTime;

public record LowStockNotification(
        Long ingredientId,
        String code,
        String name,
        String unit,
        Double quantityInStock,
        Double minQuantity,
        String status,
        LocalDateTime notifiedAt
) {}
