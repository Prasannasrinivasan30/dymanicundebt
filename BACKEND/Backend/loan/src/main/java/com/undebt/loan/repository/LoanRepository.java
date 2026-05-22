package com.undebt.loan.repository;

import com.undebt.loan.entity.Loan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    List<Loan> findByUser_Id(Long userId);

    // Convenience alias used throughout controllers
    default List<Loan> findByUserId(Long userId) {
        return findByUser_Id(userId);
    }

    // FIX: deleteByUserId also needs to navigate the relationship
    @Query("DELETE FROM Loan l WHERE l.user.id = :userId")
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    void deleteByUserId(@Param("userId") Long userId);

    // Count loans for a user (used in LoanController response)
    long countByUser_Id(Long userId);

    default long countByUserId(Long userId) {
        return countByUser_Id(userId);
    }
}