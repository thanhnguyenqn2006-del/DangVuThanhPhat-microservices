package com.example.inventoryservice.messaging;

import com.example.inventoryservice.client.OrderClient;
import com.example.inventoryservice.config.RabbitMQConfig;
import com.example.inventoryservice.dto.OrderItemResponse;
import com.example.inventoryservice.dto.OrderPlacedMessage;
import com.example.inventoryservice.dto.OrderResponse;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;

@Component
public class OrderPlacedConsumer {

    private final OrderClient orderClient;

    public OrderPlacedConsumer(OrderClient orderClient) {
        this.orderClient = orderClient;
    }

    @RabbitListener(queues = RabbitMQConfig.INVENTORY_QUEUE)
    public void receiveOrderPlaced(OrderPlacedMessage message) {
        System.out.println("Consumer - Inventory nhận đơn hàng mới: " + message.orderCode());
        System.out.println("  Khách hàng: " + message.customerName());
        System.out.println("  Số dòng món: " + message.itemCount());
        System.out.println("  Tổng tiền: " + message.totalAmount());

        // Điểm tích hợp nghiệp vụ kho:
        // đối chiếu công thức nguyên liệu theo từng sản phẩm và tạo phiếu EXPORT.

        // Bước đồng bộ:
        // lấy chi tiết đơn hàng qua REST sau khi nhận sự kiện RabbitMQ
        try {
            OrderResponse order = orderClient.getById(message.orderId());
            if (order.items() == null) {
                System.out.println("  Không có dòng món trong chi tiết đơn hàng.");
                return;
            }

            for (OrderItemResponse item : order.items()) {
                System.out.println("  - Sản phẩm: " + item.productName()
                        + ", size=" + item.size()
                        + ", số lượng=" + item.quantity());
            }
        } catch (RestClientException ex) {
            // RabbitMQ đã giữ message; không xóa dữ liệu khi service đồng bộ tạm thời lỗi
            throw new IllegalStateException(
                    "Không thể đồng bộ chi tiết đơn hàng " + message.orderCode()
                            + " từ Order Service", ex);
        }
    }
}
