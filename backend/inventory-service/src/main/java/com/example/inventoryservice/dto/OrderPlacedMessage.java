package com.example.inventoryservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OrderPlacedMessage(
        Long orderId,
        String orderCode,
        String customerName,
        BigDecimal totalAmount,
        String status,
        Integer itemCount,
        LocalDateTime createdAt
) {}
