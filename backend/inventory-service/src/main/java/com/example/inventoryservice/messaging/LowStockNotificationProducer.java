package com.example.inventoryservice.messaging;

import com.example.inventoryservice.config.RabbitMQConfig;
import com.example.inventoryservice.dto.LowStockNotification;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class LowStockNotificationProducer {

    private static final Logger log = LoggerFactory.getLogger(LowStockNotificationProducer.class);

    private final RabbitTemplate rabbitTemplate;

    public LowStockNotificationProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void send(LowStockNotification notification) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.NOTIFICATION_EXCHANGE,
                RabbitMQConfig.LOW_STOCK_ROUTING_KEY,
                notification
        );
        log.warn("Đã phát cảnh báo tồn kho qua RabbitMQ: {} ({})", notification.name(), notification.code());
    }
}
