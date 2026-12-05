package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.OrderEmailMessage;
import com.example.orderservice.service.EmailService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EmailConsumer {

    private final EmailService emailService;

    public EmailConsumer(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void receiveMessage(OrderEmailMessage emailMessage) throws InterruptedException {
        System.out.println("Consumer - Nhận Message JSON: " + emailMessage);
        System.out.println("Consumer Thread: " + Thread.currentThread().getName());
        System.out.println("Thông tin đơn hàng -> Mã: " + emailMessage.orderCode()
                + ", Khách hàng: " + emailMessage.customerName()
                + ", Email: " + emailMessage.customerEmail()
                + ", Tổng tiền: " + emailMessage.totalPrice()
                + ", Nội dung: " + emailMessage.message());
        emailService.sendEmail(emailMessage);
    }
}
