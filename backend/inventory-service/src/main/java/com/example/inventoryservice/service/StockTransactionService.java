package com.example.inventoryservice.service;

import com.example.inventoryservice.dto.StockTransactionRequest;
import com.example.inventoryservice.dto.StockTransactionResponse;
import com.example.inventoryservice.entity.Ingredient;
import com.example.inventoryservice.entity.StockTransaction;
import com.example.inventoryservice.exception.ResourceNotFoundException;
import com.example.inventoryservice.repository.IngredientRepository;
import com.example.inventoryservice.repository.StockTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class StockTransactionService {

    private final StockTransactionRepository transactionRepository;
    private final IngredientRepository ingredientRepository;

    public StockTransactionService(StockTransactionRepository transactionRepository, IngredientRepository ingredientRepository) {
        this.transactionRepository = transactionRepository;
        this.ingredientRepository = ingredientRepository;
    }

    private StockTransactionResponse toResponse(StockTransaction tx) {
        Ingredient ing = tx.getIngredient();
        return new StockTransactionResponse(
                tx.getId(),
                ing != null ? ing.getId() : null,
                ing != null ? ing.getCode() : null,
                ing != null ? ing.getName() : null,
                ing != null ? ing.getUnit() : null,
                tx.getTransactionType(),
                tx.getQuantity(),
                tx.getUnitPrice(),
                tx.getNote(),
                tx.getCreatedAt()
        );
    }

    public List<StockTransactionResponse> getAll() {
        return transactionRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<StockTransactionResponse> getByIngredientId(Long ingredientId) {
        if (!ingredientRepository.existsById(ingredientId)) {
            throw new ResourceNotFoundException("Không tìm thấy nguyên liệu có ID: " + ingredientId);
        }
        return transactionRepository.findByIngredientIdOrderByCreatedAtDesc(ingredientId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public StockTransactionResponse createTransaction(StockTransactionRequest request) {
        Ingredient ingredient = ingredientRepository.findById(request.ingredientId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nguyên liệu có ID: " + request.ingredientId()));

        String type = request.transactionType().trim().toUpperCase();
        Double quantity = request.quantity();

        if ("IMPORT".equals(type)) {
            ingredient.setQuantityInStock(ingredient.getQuantityInStock() + quantity);
            if (request.unitPrice() != null) {
                ingredient.setUnitPrice(request.unitPrice());
            }
        } else if ("EXPORT".equals(type)) {
            if (ingredient.getQuantityInStock() < quantity) {
                throw new IllegalStateException("Tồn kho không đủ để xuất! Hiện còn: " + ingredient.getQuantityInStock() + " " + ingredient.getUnit());
            }
            ingredient.setQuantityInStock(ingredient.getQuantityInStock() - quantity);
        } else {
            throw new IllegalArgumentException("Loại giao dịch không hợp lệ (chỉ chấp nhận IMPORT hoặc EXPORT)");
        }

        ingredient.updateStatus();
        ingredientRepository.save(ingredient);

        StockTransaction transaction = new StockTransaction();
        transaction.setIngredient(ingredient);
        transaction.setTransactionType(type);
        transaction.setQuantity(quantity);
        transaction.setUnitPrice(request.unitPrice() != null ? request.unitPrice() : ingredient.getUnitPrice());
        transaction.setNote(request.note());
        transaction.setCreatedAt(LocalDateTime.now());

        return toResponse(transactionRepository.save(transaction));
    }
}
