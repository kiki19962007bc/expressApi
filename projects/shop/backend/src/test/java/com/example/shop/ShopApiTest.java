package com.example.shop;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;

import com.example.shop.OrderService.Item;
import com.example.shop.OrderService.OrderRequest;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:test")
@AutoConfigureMockMvc
class ShopApiTest {
    @Autowired
    MockMvc mvc;
    @Autowired
    ProductRepository products;
    @Autowired
    OrderService orders;

    @Test
    void placesOrderWithServerPriceAndTakesStock() throws Exception {
        long id = product(100, 5);
        String body = order("{\"productId\":%d,\"quantity\":2,\"price\":1}".formatted(id))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(200))
                .andReturn().getResponse().getContentAsString();
        assertThat(stock(id)).isEqualTo(3);

        String orderId = JsonPath.read(body, "$.id");
        mvc.perform(get("/api/orders/" + orderId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lines[0].quantity").value(2));
    }

    @Test
    void rollsBackWholeOrderWhenOneItemIsShort() throws Exception {
        long enough = product(100, 5);
        long scarce = product(100, 1);
        order("{\"productId\":%d,\"quantity\":1},{\"productId\":%d,\"quantity\":2}".formatted(enough, scarce))
                .andExpect(status().isConflict());
        assertThat(stock(enough)).isEqualTo(5);
        assertThat(stock(scarce)).isEqualTo(1);
    }

    @Test
    void rejectsInvalidOrders() throws Exception {
        long id = product(100, 5);
        order("").andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").value("購物車是空的"));
        order("{\"productId\":%d,\"quantity\":-1}".formatted(id)).andExpect(status().isBadRequest());
        order("{\"productId\":999999,\"quantity\":1}").andExpect(status().isNotFound());
    }

    @Test
    void neverOversells() throws Exception {
        long id = product(100, 3);
        var request = new OrderRequest("Amy", "台北", List.of(new Item(id, 1)));
        Callable<Boolean> attempt = () -> {
            try {
                orders.place(request);
                return true;
            } catch (ShopException e) {
                return false;
            }
        };
        var pool = Executors.newFixedThreadPool(8);
        try {
            int sold = 0;
            for (var result : pool.invokeAll(IntStream.range(0, 10).mapToObj(i -> attempt).toList())) {
                if (result.get()) sold++;
            }
            assertThat(sold).isEqualTo(3);
            assertThat(stock(id)).isZero();
        } finally {
            pool.shutdownNow();
        }
    }

    private long product(int price, int stock) {
        return products.save(new Product("測試", "", price, stock)).getId();
    }

    private int stock(long id) {
        return products.findById(id).orElseThrow().getStock();
    }

    private ResultActions order(String items) throws Exception {
        return mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON)
                .content("{\"customerName\":\"Amy\",\"address\":\"台北\",\"items\":[" + items + "]}"));
    }
}
