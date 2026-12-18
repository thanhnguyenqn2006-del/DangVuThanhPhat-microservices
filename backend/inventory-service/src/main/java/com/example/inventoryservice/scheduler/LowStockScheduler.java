package com.example.inventoryservice.scheduler;

import com.example.inventoryservice.dto.IngredientResponse;
import com.example.inventoryservice.dto.LowStockNotification;
import com.example.inventoryservice.messaging.LowStockNotificationProducer;
import com.example.inventoryservice.service.IngredientService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class LowStockScheduler {

    private static final Logger log = LoggerFactory.getLogger(LowStockScheduler.class);

    private final IngredientService ingredientService;
    private final LowStockNotificationProducer notificationProducer;

    public LowStockScheduler(IngredientService ingredientService,
                             LowStockNotificationProducer notificationProducer) {
        this.ingredientService = ingredientService;
        this.notificationProducer = notificationProducer;
    }

    @Scheduled(cron = "${inventory.low-stock.cron:0 */5 * * * *}")
    public void notifyLowStockIngredients() {
        List<IngredientResponse> lowStock = ingredientService.getLowStock();
        if (lowStock.isEmpty()) {
            log.info("Kiểm tra tồn kho: không có nguyên liệu sắp hết hoặc đã hết.");
            return;
        }

        LocalDateTime notifiedAt = LocalDateTime.now();
        lowStock.forEach(ingredient -> notificationProducer.send(new LowStockNotification(
                ingredient.id(),
                ingredient.code(),
                ingredient.name(),
                ingredient.unit(),
                ingredient.quantityInStock(),
                ingredient.minQuantity(),
                ingredient.status(),
                notifiedAt
        )));

        log.warn("Đã quét {} nguyên liệu cần nhập bổ sung.", lowStock.size());
    }
}
