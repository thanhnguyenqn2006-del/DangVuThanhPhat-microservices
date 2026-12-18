package com.example.inventoryservice.client;

import com.example.inventoryservice.dto.OrderResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class OrderClient {

    private final RestClient restClient;

    public OrderClient(RestClient.Builder builder,
                       @Value("${services.order.url:http://localhost:8082}") String orderUrl) {
        this.restClient = builder.baseUrl(orderUrl).build();
    }

    public OrderResponse getById(Long orderId) {
        return restClient.get()
                .uri("/api/orders/{id}", orderId)
                .retrieve()
                .body(OrderResponse.class);
    }
}
