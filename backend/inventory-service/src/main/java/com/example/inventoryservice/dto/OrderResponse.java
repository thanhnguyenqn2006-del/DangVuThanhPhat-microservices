package com.example.inventoryservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderCode,
        String customerName,
        String customerPhone,
        String shippingAddress,
        BigDecimal totalAmount,
        String status,
        String paymentMethod,
        String paymentStatus,
        String note,
        LocalDateTime createdAt,
        List<OrderItemResponse> items
) {}
