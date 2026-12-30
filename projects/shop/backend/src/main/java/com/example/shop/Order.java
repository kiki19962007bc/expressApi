package com.example.shop;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "orders")
public class Order {

    /** 下單當時的名稱與單價，之後商品改價不影響舊訂單。 */
    @Embeddable
    public record Line(Long productId, String name, int price, int quantity) {}

    /** 隨機 UUID，訂單編號無法被猜到。 */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String customerName;

    @Column(nullable = false)
    private String address;

    @Column(nullable = false)
    private long total;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @ElementCollection
    @CollectionTable(name = "order_lines", joinColumns = @JoinColumn(name = "order_id"))
    @OrderColumn(name = "position")
    private List<Line> lines = new ArrayList<>();

    protected Order() {}

    public Order(String customerName, String address, List<Line> lines) {
        this.customerName = customerName;
        this.address = address;
        this.lines = new ArrayList<>(lines);
        this.total = lines.stream().mapToLong(l -> (long) l.price() * l.quantity()).sum();
    }

    public UUID getId() { return id; }
    public String getCustomerName() { return customerName; }
    public String getAddress() { return address; }
    public long getTotal() { return total; }
    public Instant getCreatedAt() { return createdAt; }
    public List<Line> getLines() { return lines; }
}
