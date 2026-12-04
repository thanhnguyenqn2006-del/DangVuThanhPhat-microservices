package com.example.inventoryservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record StockTransactionRequest(
    @NotNull(message = "Vui lòng chọn nguyên liệu")
    @Positive(message = "Mã nguyên liệu phải lớn hơn 0")
    Long ingredientId,

    @NotBlank(message = "Loại giao dịch không được để trống")
    String transactionType, // IMPORT hoặc EXPORT

    @NotNull(message = "Số lượng không được để trống")
    @Positive(message = "Số lượng giao dịch phải lớn hơn 0")
    Double quantity,

    @PositiveOrZero(message = "Đơn giá không được âm")
    BigDecimal unitPrice,

    @Size(max = 1000, message = "Ghi chú tối đa 1000 ký tự")
    String note
) {}

