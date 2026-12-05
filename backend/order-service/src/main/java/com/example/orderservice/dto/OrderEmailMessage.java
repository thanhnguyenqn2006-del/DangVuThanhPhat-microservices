package com.example.orderservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public record OrderEmailMessage(
    @NotBlank(message = "Mã đơn hàng không được để trống")
    String orderCode,

    @NotBlank(message = "Tên khách hàng không được để trống")
    String customerName,

    @NotBlank(message = "Email khách hàng không được để trống")
    @Email(message = "Email không đúng định dạng")
    String customerEmail,

    BigDecimal totalPrice,

    String message
) {}

