package com.example.orderservice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record OrderRequest(
    @Size(max = 100, message = "Tên khách hàng tối đa 100 ký tự")
    String customerName,

    @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự")
    String customerPhone,

    @Size(max = 255, message = "Địa chỉ giao hàng tối đa 255 ký tự")
    String shippingAddress,

    String paymentMethod, // CASH, MOMO, VNPAY

    @Size(max = 1000, message = "Ghi chú tối đa 1000 ký tự")
    String note,

    @NotEmpty(message = "Đơn hàng phải có sản phẩm")
    List<@NotNull(message = "Mục sản phẩm không được null") @Valid OrderItemRequest> items
) {}
