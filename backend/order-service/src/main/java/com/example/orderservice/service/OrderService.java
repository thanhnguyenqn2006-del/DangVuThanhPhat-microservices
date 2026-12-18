package com.example.orderservice.service;

import com.example.orderservice.client.ProductClient;
import com.example.orderservice.dto.OrderItemRequest;
import com.example.orderservice.dto.OrderItemResponse;
import com.example.orderservice.dto.OrderPlacedMessage;
import com.example.orderservice.dto.OrderRequest;
import com.example.orderservice.dto.OrderResponse;
import com.example.orderservice.dto.ProductResponse;
import com.example.orderservice.dto.ToppingResponse;
import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.messaging.OrderPlacedProducer;
import com.example.orderservice.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private static final BigDecimal SIZE_PRICE_STEP = new BigDecimal("5000");

    private final OrderRepository orderRepository;
    private final ProductClient productClient;
    private final OrderPlacedProducer orderPlacedProducer;

    public OrderService(OrderRepository orderRepository, ProductClient productClient, OrderPlacedProducer orderPlacedProducer) {
        this.orderRepository = orderRepository;
        this.productClient = productClient;
        this.orderPlacedProducer = orderPlacedProducer;
    }

    public ProductResponse getProduct(Long productId) {
        return productClient.getById(productId);
    }

    public ToppingResponse getTopping(Long toppingId) {
        return productClient.getToppingById(toppingId);
    }

    private OrderItemResponse toItemResponse(OrderItem item) {
        return new OrderItemResponse(
                item.getId(),
                item.getProductId(),
                item.getProductName(),
                item.getSize(),
                item.getSugarLevel(),
                item.getIceLevel(),
                item.getToppings(),
                item.getQuantity(),
                item.getUnitPrice(),
                item.getSubtotal()
        );
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems() == null
                ? List.of()
                : order.getItems().stream().map(this::toItemResponse).toList();

        return new OrderResponse(
                order.getId(),
                order.getOrderCode(),
                order.getCustomerName(),
                order.getCustomerPhone(),
                order.getShippingAddress(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getNote(),
                order.getCreatedAt(),
                itemResponses
        );
    }

    public List<OrderResponse> getAll() {
        return orderRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public OrderResponse getById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng có ID: " + id));
        return toResponse(order);
    }

    public OrderResponse getByOrderCode(String orderCode) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng có mã: " + orderCode));
        return toResponse(order);
    }

    /**
     * Quy trình nghiệp vụ liên Microservices (Lab 03 - Câu C):
     * 1. Tiếp nhận danh sách món trà sữa (kèm Size, Đường, Đá, Topping)
     * 2. Gọi Product Service qua RestClient để lấy thông tin & giá món, giá topping
     * 3. Kiểm tra trạng thái còn hàng (AVAILABLE)
     * 4. Tính giá theo Size (S/M/L) + Topping + Số lượng
     * 5. Tính tổng tiền và lưu Order + OrderItem vào SQL Server
     */
    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        Order order = new Order();
        order.setOrderCode("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setCustomerName(hasText(request.customerName()) ? request.customerName().trim() : "Khách lẻ tại quầy");
        order.setCustomerPhone(hasText(request.customerPhone()) ? request.customerPhone().trim() : "N/A");
        order.setShippingAddress(hasText(request.shippingAddress()) ? request.shippingAddress().trim() : "Nhận tại quán");
        String paymentMethod = hasText(request.paymentMethod()) ? request.paymentMethod().trim().toUpperCase() : "CASH";
        if (!List.of("CASH", "MOMO", "VNPAY").contains(paymentMethod)) {
            throw new IllegalArgumentException("Phương thức thanh toán không hợp lệ: " + paymentMethod
                    + " (CASH, MOMO, VNPAY)");
        }
        order.setPaymentMethod(paymentMethod);
        order.setPaymentStatus("UNPAID");
        order.setStatus("PENDING");
        order.setNote(request.note());
        order.setCreatedAt(LocalDateTime.now());

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderItemRequest itemReq : request.items()) {
            // 1. Gọi Product Service lấy thông tin món trà sữa
            ProductResponse product = productClient.getById(itemReq.productId());
            if (product == null) {
                throw new ResourceNotFoundException("Không tìm thấy món trà sữa có ID: " + itemReq.productId());
            }
            if ("OUT_OF_STOCK".equalsIgnoreCase(product.status())) {
                throw new IllegalArgumentException("Món '" + product.name() + "' hiện đang tạm hết hàng");
            }

            // 2. Tính giá theo Size (S, M, L) - giá niêm yết là Size M
            String size = hasText(itemReq.size()) ? itemReq.size().trim().toUpperCase() : "M";
            BigDecimal baseDrinkPrice = calculatePriceBySize(product.price(), size);

            // 3. Lấy giá và tên các Topping từ Product Service (nếu có chọn)
            BigDecimal toppingTotal = BigDecimal.ZERO;
            List<String> toppingNames = new ArrayList<>();
            if (itemReq.toppingIds() != null && !itemReq.toppingIds().isEmpty()) {
                for (Long toppingId : itemReq.toppingIds()) {
                    if (toppingId == null) {
                        continue;
                    }
                    ToppingResponse topping = productClient.getToppingById(toppingId);
                    if (topping == null) {
                        throw new ResourceNotFoundException("Không tìm thấy topping có ID: " + toppingId);
                    }
                    if ("OUT_OF_STOCK".equalsIgnoreCase(topping.status())) {
                        throw new IllegalArgumentException("Topping '" + topping.name() + "' hiện đang tạm hết");
                    }
                    toppingTotal = toppingTotal.add(topping.price());
                    toppingNames.add(topping.name());
                }
            }

            // 4. Tính đơn giá 1 ly và thành tiền theo số lượng
            BigDecimal unitPrice = baseDrinkPrice.add(toppingTotal);
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(itemReq.quantity()));
            totalAmount = totalAmount.add(subtotal);

            // 5. Tạo OrderItem tương ứng
            OrderItem orderItem = new OrderItem();
            orderItem.setProductId(product.id());
            orderItem.setProductName(product.name());
            orderItem.setSize(size);
            orderItem.setSugarLevel(hasText(itemReq.sugarLevel()) ? itemReq.sugarLevel().trim() : "100%");
            orderItem.setIceLevel(hasText(itemReq.iceLevel()) ? itemReq.iceLevel().trim().toUpperCase() : "NORMAL");
            orderItem.setToppings(toppingNames.isEmpty() ? null : String.join(", ", toppingNames));
            orderItem.setQuantity(itemReq.quantity());
            orderItem.setUnitPrice(unitPrice);
            orderItem.setSubtotal(subtotal);

            order.addItem(orderItem);
        }

        // 6. Cập nhật tổng tiền và lưu xuống SQL Server
        order.setTotalAmount(totalAmount);
        Order saved = orderRepository.save(order);
        orderPlacedProducer.sendOrderPlaced(new OrderPlacedMessage(
                saved.getId(),
                saved.getOrderCode(),
                saved.getCustomerName(),
                saved.getTotalAmount(),
                saved.getStatus(),
                saved.getItems() == null ? 0 : saved.getItems().size(),
                saved.getCreatedAt()
        ));
        return toResponse(saved);
    }

    private BigDecimal calculatePriceBySize(BigDecimal basePrice, String size) {
        return switch (size) {
            case "S" -> basePrice.compareTo(SIZE_PRICE_STEP) > 0
                    ? basePrice.subtract(SIZE_PRICE_STEP)
                    : basePrice;
            case "M" -> basePrice;
            case "L" -> basePrice.add(SIZE_PRICE_STEP);
            default -> throw new IllegalArgumentException("Size ly không hợp lệ: " + size + " (chỉ chấp nhận S, M, L)");
        };
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private void validateStatusTransition(String currentStatus, String nextStatus) {
        if (currentStatus.equals(nextStatus)) {
            return;
        }

        boolean allowed = switch (currentStatus) {
            case "PENDING" -> List.of("PREPARING", "CANCELLED").contains(nextStatus);
            case "PREPARING" -> List.of("SHIPPING", "CANCELLED").contains(nextStatus);
            case "SHIPPING" -> List.of("COMPLETED", "CANCELLED").contains(nextStatus);
            case "COMPLETED", "CANCELLED" -> false;
            default -> false;
        };

        if (!allowed) {
            throw new IllegalArgumentException("Chuyển trạng thái đơn hàng không hợp lệ: "
                    + currentStatus + " -> " + nextStatus);
        }
    }

    @Transactional
    public OrderResponse updateStatus(Long id, String status, String paymentStatus) {
        Order existing = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng có ID: " + id));
        if (hasText(status)) {
            String normalizedStatus = status.trim().toUpperCase();
            if (!List.of("PENDING", "PREPARING", "SHIPPING", "COMPLETED", "CANCELLED").contains(normalizedStatus)) {
                throw new IllegalArgumentException("Trạng thái đơn hàng không hợp lệ: " + normalizedStatus);
            }
            validateStatusTransition(existing.getStatus(), normalizedStatus);
            existing.setStatus(normalizedStatus);
        }
        if (hasText(paymentStatus)) {
            String normalizedPayment = paymentStatus.trim().toUpperCase();
            if (!List.of("UNPAID", "PAID", "REFUNDED").contains(normalizedPayment)) {
                throw new IllegalArgumentException("Trạng thái thanh toán không hợp lệ: " + normalizedPayment);
            }
            existing.setPaymentStatus(normalizedPayment);
        }
        return toResponse(orderRepository.save(existing));
    }

    @Transactional
    public OrderResponse update(Long id, OrderRequest request) {
        Order existing = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng có ID: " + id));
        if (hasText(request.customerName())) {
            existing.setCustomerName(request.customerName().trim());
        }
        if (hasText(request.customerPhone())) {
            existing.setCustomerPhone(request.customerPhone().trim());
        }
        if (hasText(request.shippingAddress())) {
            existing.setShippingAddress(request.shippingAddress().trim());
        }
        if (hasText(request.paymentMethod())) {
            String normalizedPaymentMethod = request.paymentMethod().trim().toUpperCase();
            if (!List.of("CASH", "MOMO", "VNPAY").contains(normalizedPaymentMethod)) {
                throw new IllegalArgumentException("Phương thức thanh toán không hợp lệ: " + normalizedPaymentMethod);
            }
            existing.setPaymentMethod(normalizedPaymentMethod);
        }
        if (request.note() != null) {
            existing.setNote(request.note());
        }
        return toResponse(orderRepository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        Order existing = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng có ID: " + id));
        if (!List.of("PENDING", "CANCELLED").contains(existing.getStatus())) {
            throw new IllegalStateException("Chỉ được xóa đơn ở trạng thái PENDING hoặc CANCELLED");
        }
        orderRepository.delete(existing);
    }
}
