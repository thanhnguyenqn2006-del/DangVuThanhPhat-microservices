package com.example.inventoryservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record StockTransactionResponse(
    Long id,
    Long ingredientId,
    String ingredientCode,
    String ingredientName,
    String ingredientUnit,
    String transactionType,
    Double quantity,
    BigDecimal unitPrice,
    String note,
    LocalDateTime createdAt
) {}

