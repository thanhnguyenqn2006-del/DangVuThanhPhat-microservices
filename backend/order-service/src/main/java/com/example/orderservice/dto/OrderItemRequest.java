package com.example.orderservice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.List;

public record OrderItemRequest(
    @NotNull(message = "Mã sản phẩm không được để trống")
    @Positive(message = "Mã sản phẩm phải lớn hơn 0")
    Long productId,

    @NotNull(message = "Số lượng không được để trống")
    @Min(value = 1, message = "Số lượng phải lớn hơn 0")
    Integer quantity,

    String size,           // S, M, L (mặc định M)
    String sugarLevel,     // 0%, 30%, 50%, 70%, 100% (mặc định 100%)
    String iceLevel,       // HOT, NO_ICE, LESS_ICE, NORMAL (mặc định NORMAL)
    List<Long> toppingIds  // Danh sách ID topping chọn thêm (tùy chọn)
) {}
