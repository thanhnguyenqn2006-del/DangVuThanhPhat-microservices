package com.example.inventoryservice.service;

import com.example.inventoryservice.dto.IngredientRequest;
import com.example.inventoryservice.dto.IngredientResponse;
import com.example.inventoryservice.entity.Ingredient;
import com.example.inventoryservice.exception.ResourceNotFoundException;
import com.example.inventoryservice.repository.IngredientRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class IngredientService {

    private final IngredientRepository repository;

    public IngredientService(IngredientRepository repository) {
        this.repository = repository;
    }

    private IngredientResponse toResponse(Ingredient ingredient) {
        return new IngredientResponse(
                ingredient.getId(),
                ingredient.getCode(),
                ingredient.getName(),
                ingredient.getUnit(),
                ingredient.getQuantityInStock(),
                ingredient.getMinQuantity(),
                ingredient.getUnitPrice(),
                ingredient.getStatus()
        );
    }

    public List<IngredientResponse> getAll() {
        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public IngredientResponse getById(Long id) {
        Ingredient ingredient = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nguyên liệu có ID: " + id));
        return toResponse(ingredient);
    }

    public IngredientResponse getByCode(String code) {
        Ingredient ingredient = repository.findByCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nguyên liệu có mã: " + code));
        return toResponse(ingredient);
    }

    public List<IngredientResponse> getLowStock() {
        return repository.findLowStockIngredients()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public IngredientResponse create(IngredientRequest request) {
        String normalizedCode = request.code().trim().toUpperCase();
        if (repository.findByCode(normalizedCode).isPresent()) {
            throw new IllegalArgumentException("Mã nguyên liệu '" + normalizedCode + "' đã tồn tại");
        }

        Ingredient ingredient = new Ingredient();
        ingredient.setCode(normalizedCode);
        ingredient.setName(request.name().trim());
        ingredient.setUnit(request.unit().trim());
        ingredient.setQuantityInStock(request.quantityInStock() != null ? request.quantityInStock() : 0.0);
        ingredient.setMinQuantity(request.minQuantity() != null ? request.minQuantity() : 5.0);
        ingredient.setUnitPrice(request.unitPrice());
        ingredient.updateStatus();

        return toResponse(repository.save(ingredient));
    }

    public IngredientResponse update(Long id, IngredientRequest request) {
        Ingredient existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nguyên liệu có ID: " + id));

        String normalizedCode = request.code().trim().toUpperCase();
        if (!normalizedCode.equalsIgnoreCase(existing.getCode())
                && repository.findByCode(normalizedCode).isPresent()) {
            throw new IllegalArgumentException("Mã nguyên liệu '" + normalizedCode + "' đã tồn tại");
        }

        existing.setCode(normalizedCode);
        existing.setName(request.name().trim());
        existing.setUnit(request.unit().trim());
        if (request.quantityInStock() != null) {
            existing.setQuantityInStock(request.quantityInStock());
        }
        if (request.minQuantity() != null) {
            existing.setMinQuantity(request.minQuantity());
        }
        if (request.unitPrice() != null) {
            existing.setUnitPrice(request.unitPrice());
        }
        existing.updateStatus();

        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy nguyên liệu có ID: " + id);
        }
        repository.deleteById(id);
    }
}
