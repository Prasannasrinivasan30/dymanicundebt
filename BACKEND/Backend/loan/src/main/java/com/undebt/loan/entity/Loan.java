package com.undebt.loan.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
@Table(name = "loans")
public class Loan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotBlank
    @Column(name = "debt_name")
    private String debtName;

    @NotNull
    @Column(name = "principal_amount")
    private Double principalAmount;

    @NotNull
    @Column(name = "interest_rate")
    private Double interestRate;

    @NotNull
    @Column(name = "loan_duration")
    private Integer loanDuration;

    @NotNull
    @Column(name = "minimum_payment")
    private Double minimumPayment;

    @Column(name = "loan_type")
    private String loanType;

    @Column(name = "payment_due_date")
    private LocalDate paymentDueDate;

    @Column(name = "remaining_balance")
    private Double remainingBalance;

    public Loan() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getDebtName() { return debtName; }
    public void setDebtName(String debtName) { this.debtName = debtName; }

    public Double getPrincipalAmount() { return principalAmount; }
    public void setPrincipalAmount(Double principalAmount) {
        this.principalAmount = principalAmount;
        this.remainingBalance = principalAmount;
    }

    public Double getInterestRate() { return interestRate; }
    public void setInterestRate(Double interestRate) { this.interestRate = interestRate; }

    public Integer getLoanDuration() { return loanDuration; }
    public void setLoanDuration(Integer loanDuration) { this.loanDuration = loanDuration; }

    public Double getMinimumPayment() { return minimumPayment; }
    public void setMinimumPayment(Double minimumPayment) { this.minimumPayment = minimumPayment; }

    public String getLoanType() { return loanType; }
    public void setLoanType(String loanType) { this.loanType = loanType; }

    public LocalDate getPaymentDueDate() { return paymentDueDate; }
    public void setPaymentDueDate(LocalDate paymentDueDate) { this.paymentDueDate = paymentDueDate; }

    public Double getRemainingBalance() { return remainingBalance; }
    public void setRemainingBalance(Double remainingBalance) { this.remainingBalance = remainingBalance; }
}