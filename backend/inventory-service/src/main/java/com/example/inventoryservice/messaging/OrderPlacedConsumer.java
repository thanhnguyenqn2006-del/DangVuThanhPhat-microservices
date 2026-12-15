package com.example.inventoryservice.messaging;

import com.example.inventoryservice.config.RabbitMQConfig;
import com.example.inventoryservice.dto.OrderPlacedMessage;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class OrderPlacedConsumer {

    @RabbitListener(queues = RabbitMQConfig.INVENTORY_QUEUE)
    public void receiveOrderPlaced(OrderPlacedMessage message) {
        System.out.println("Consumer - Inventory nhận đơn hàng mới: " + message.orderCode());
        System.out.println("  Khách hàng: " + message.customerName());
        System.out.println("  Số dòng món: " + message.itemCount());
        System.out.println("  Tổng tiền: " + message.totalAmount());

        // Điểm tích hợp nghiệp vụ kho:
        // đối chiếu công thức nguyên liệu theo từng sản phẩm và tạo phiếu EXPORT.
    }
}
