package com.example.orderservice.service;

import com.example.orderservice.dto.OrderEmailMessage;
// import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    // @Async // comment không được xóa
    public void sendEmail(OrderEmailMessage emailMessage) throws InterruptedException {
        System.out.println("Bắt đầu gửi Email đến: " + emailMessage.customerEmail());
        System.out.println("Email Thread: " + Thread.currentThread().getName());
        Thread.sleep(5000);
        System.out.println("Gửi Email xác nhận đơn hàng " + emailMessage.orderCode() + " thành công");
    }
}
