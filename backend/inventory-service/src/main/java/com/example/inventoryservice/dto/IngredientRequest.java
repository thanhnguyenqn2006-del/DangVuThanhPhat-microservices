package com.example.inventoryservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record IngredientRequest(
    @NotBlank(message = "Mã nguyên liệu không được để trống")
    @Size(max = 50, message = "Mã nguyên liệu tối đa 50 ký tự")
    String code,

    @NotBlank(message = "Tên nguyên liệu không được để trống")
    @Size(max = 150, message = "Tên nguyên liệu tối đa 150 ký tự")
    String name,

    @NotBlank(message = "Đơn vị tính không được để trống")
    @Size(max = 30, message = "Đơn vị tính tối đa 30 ký tự")
    String unit,

    @PositiveOrZero(message = "Số lượng tồn kho không được âm")
    Double quantityInStock,

    @PositiveOrZero(message = "Ngưỡng cảnh báo tối thiểu không được âm")
    Double minQuantity,

    @PositiveOrZero(message = "Đơn giá nhập không được âm")
    BigDecimal unitPrice
) {}

