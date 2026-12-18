package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.LowStockNotification;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class LowStockNotificationConsumer {

    private static final Logger log = LoggerFactory.getLogger(LowStockNotificationConsumer.class);

    @RabbitListener(queues = RabbitMQConfig.LOW_STOCK_QUEUE)
    public void receiveLowStock(LowStockNotification notification) {
        log.warn("RabbitMQ cảnh báo tồn kho: {} ({}) - còn {}{}, mức tối thiểu {}{}, trạng thái {}",
                notification.name(),
                notification.code(),
                notification.quantityInStock(),
                notification.unit(),
                notification.minQuantity(),
                notification.unit(),
                notification.status());

        // Điểm kết nối với luồng thông báo quản trị hoặc gửi email nội bộ.
    }
}
