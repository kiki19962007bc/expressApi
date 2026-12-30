package com.example.shop;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    /** 只接受商品與數量；價格一律由後端決定。 */
    public record Item(
            @NotNull(message = "缺少商品") Long productId,
            @Min(value = 1, message = "數量至少為 1") @Max(value = 99, message = "每項商品最多 99 件") int quantity) {}

    public record OrderRequest(
            @NotBlank(message = "請輸入收件人") @Size(max = 50, message = "收件人最多 50 字") String customerName,
            @NotBlank(message = "請輸入地址") @Size(max = 200, message = "地址最多 200 字") String address,
            @NotEmpty(message = "購物車是空的") @Size(max = 100, message = "商品項目過多")
            List<@NotNull(message = "缺少商品") @Valid Item> items) {}

    private final ProductRepository products;
    private final OrderRepository orders;

    OrderService(ProductRepository products, OrderRepository orders) {
        this.products = products;
        this.orders = orders;
    }

    /** 任何一項庫存不足時整筆交易回復，不會只扣到一部分庫存。 */
    @Transactional
    public Order place(OrderRequest request) {
        // 合併重複商品，並依 id 排序以固定鎖定順序，避免兩筆訂單互相等待
        Map<Long, Integer> quantities = new TreeMap<>();
        request.items().forEach(i -> quantities.merge(i.productId(), i.quantity(), Integer::sum));

        List<Order.Line> lines = new ArrayList<>();
        quantities.forEach((id, quantity) -> {
            Product product = products.findById(id)
                    .orElseThrow(() -> new ShopException(HttpStatus.NOT_FOUND, "商品不存在或已下架"));
            if (products.takeStock(id, quantity) == 0) {
                throw new ShopException(HttpStatus.CONFLICT, "「" + product.getName() + "」庫存不足");
            }
            lines.add(new Order.Line(id, product.getName(), product.getPrice(), quantity));
        });
        return orders.save(new Order(request.customerName().strip(), request.address().strip(), lines));
    }
}
