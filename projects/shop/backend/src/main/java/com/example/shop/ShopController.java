package com.example.shop;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import com.example.shop.OrderService.OrderRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ShopController {
    private final ProductRepository products;
    private final OrderRepository orders;
    private final OrderService orderService;

    ShopController(ProductRepository products, OrderRepository orders, OrderService orderService) {
        this.products = products;
        this.orders = orders;
        this.orderService = orderService;
    }

    @GetMapping("/products")
    List<Product> products() {
        return products.findAll(Sort.by("id"));
    }

    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    Order place(@Valid @RequestBody OrderRequest request) {
        return orderService.place(request);
    }

    @GetMapping("/orders/{id}")
    Order order(@PathVariable UUID id) {
        return orders.findWithLinesById(id)
                .orElseThrow(() -> new ShopException(HttpStatus.NOT_FOUND, "找不到這筆訂單"));
    }
}
