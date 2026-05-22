package com.undebt.loan.repository;

import com.undebt.loan.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUser_IdOrderBySentAtDesc(Long userId);

    default List<Notification> findByUserIdOrderBySentAtDesc(Long userId) {
        return findByUser_IdOrderBySentAtDesc(userId);
    }

    List<Notification> findByUser_IdAndIsRead(Long userId, Boolean isRead);

    default List<Notification> findByUserIdAndIsRead(Long userId, Boolean isRead) {
        return findByUser_IdAndIsRead(userId, isRead);
    }

    long countByUser_IdAndIsRead(Long userId, Boolean isRead);

    default long countByUserIdAndIsRead(Long userId, Boolean isRead) {
        return countByUser_IdAndIsRead(userId, isRead);
    }

    boolean existsByUser_IdAndMessageContainingAndSentAtAfter(
            Long userId, String message, LocalDateTime after);

    default boolean existsByUserIdAndMessageContainingAndSentAtAfter(
            Long userId, String message, LocalDateTime after) {
        return existsByUser_IdAndMessageContainingAndSentAtAfter(userId, message, after);
    }
}