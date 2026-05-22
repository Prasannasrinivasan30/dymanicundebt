package com.undebt.loan.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "repayment_plans")
public class RepaymentPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String strategy;

    @Column(name = "total_interest")
    private Double totalInterest;

    @Column(name = "months_to_payoff")
    private Integer monthsToPayoff;

    @Column(name = "total_payment")
    private Double totalPayment;

    @Column(name = "schedule_json", columnDefinition = "TEXT")
    private String scheduleJson;

    public RepaymentPlan() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getStrategy() { return strategy; }
    public void setStrategy(String strategy) { this.strategy = strategy; }

    public Double getTotalInterest() { return totalInterest; }
    public void setTotalInterest(Double totalInterest) { this.totalInterest = totalInterest; }

    public Integer getMonthsToPayoff() { return monthsToPayoff; }
    public void setMonthsToPayoff(Integer monthsToPayoff) { this.monthsToPayoff = monthsToPayoff; }

    public Double getTotalPayment() { return totalPayment; }
    public void setTotalPayment(Double totalPayment) { this.totalPayment = totalPayment; }

    public String getScheduleJson() { return scheduleJson; }
    public void setScheduleJson(String scheduleJson) { this.scheduleJson = scheduleJson; }
}
