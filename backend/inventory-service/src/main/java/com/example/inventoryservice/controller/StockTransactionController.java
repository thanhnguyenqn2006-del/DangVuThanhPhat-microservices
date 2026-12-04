package com.example.inventoryservice.controller;

import com.example.inventoryservice.dto.StockTransactionRequest;
import com.example.inventoryservice.dto.StockTransactionResponse;
import com.example.inventoryservice.service.StockTransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock-transactions")
public class StockTransactionController {

    private final StockTransactionService service;

    public StockTransactionController(StockTransactionService service) {
        this.service = service;
    }

    @GetMapping
    public List<StockTransactionResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/ingredient/{ingredientId}")
    public List<StockTransactionResponse> getByIngredient(@PathVariable Long ingredientId) {
        return service.getByIngredientId(ingredientId);
    }

    @PostMapping
    public ResponseEntity<StockTransactionResponse> createTransaction(@Valid @RequestBody StockTransactionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createTransaction(request));
    }
}
