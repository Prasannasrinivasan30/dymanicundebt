package com.undebt.loan.repository;

import com.undebt.loan.entity.RepaymentPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface RepaymentPlanRepository extends JpaRepository<RepaymentPlan, Long> {

    List<RepaymentPlan> findByUser_Id(Long userId);

    default List<RepaymentPlan> findByUserId(Long userId) {
        return findByUser_Id(userId);
    }

    // FIX: must navigate through User relationship
    @Modifying
    @Transactional
    @Query("DELETE FROM RepaymentPlan rp WHERE rp.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}