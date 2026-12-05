package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.OrderEmailMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class EmailProducer {

    private final RabbitTemplate rabbitTemplate;

    public EmailProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendMessage(OrderEmailMessage emailMessage) {
        rabbitTemplate.convertAndSend(RabbitMQConfig.QUEUE_NAME, emailMessage);
        System.out.println("Producer - Đã gửi Message JSON: " + emailMessage);
    }
}
