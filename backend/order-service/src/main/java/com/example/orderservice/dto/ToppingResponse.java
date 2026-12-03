package com.example.orderservice.dto;

import java.math.BigDecimal;

public record ToppingResponse(
    Long id,
    String name,
    BigDecimal price,
    String status
) {}

