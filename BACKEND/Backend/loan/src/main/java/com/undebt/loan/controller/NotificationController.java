package com.undebt.loan.controller;

import com.undebt.loan.entity.Notification;
import com.undebt.loan.entity.User;
import com.undebt.loan.repository.NotificationRepository;
import com.undebt.loan.repository.UserRepository;
import com.undebt.loan.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    // ─────────────────────────────────────────────────────────────────────────
    // SEND MANUAL EMAIL REMINDER
    // FIX: userId comes from JWT, not from request body.
    //      Old code: Long userId = Long.valueOf(request.get("userId")...)
    //      If frontend forgot to send userId → NPE / wrong user notified.
    // ─────────────────────────────────────────────────────────────────────────
    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> sendNotification(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody Map<String, Object> request) {

        Map<String, Object> response = new HashMap<>();

        // FIX: resolve user from token
        User user = getUserFromToken(authHeader);
        if (user == null) {
            response.put("success", false);
            response.put("message", "Invalid or missing token");
            return ResponseEntity.status(401).body(response);
        }

        String loanName = request.get("loanName") != null
                ? request.get("loanName").toString() : "your loan";
        String amount   = request.get("amount") != null
                ? request.get("amount").toString() : "0";
        String dueDate  = request.get("dueDate") != null
                ? request.get("dueDate").toString() : "upcoming";

        String message = "Dear " + user.getFullName() + ",\n\n"
                + "This is a reminder that your " + loanName + " payment of ₹"
                + amount + " is due on " + dueDate + ".\n\n"
                + "Please ensure timely payment to avoid penalties.\n\n"
                + "Best regards,\nUnDebt Team";

        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(fromEmail);
            mail.setTo(user.getEmail());
            mail.setSubject("UnDebt - Payment Reminder: " + loanName);
            mail.setText(message);
            mailSender.send(mail);

            Notification notification = new Notification();
            notification.setUser(user);
            notification.setMessage("Payment reminder sent for " + loanName
                    + " - ₹" + amount + " due on " + dueDate);
            notification.setSentAt(LocalDateTime.now());
            notification.setIsRead(false);
            notification.setType("PAYMENT_REMINDER");
            notificationRepository.save(notification);

            response.put("success", true);
            response.put("message", "Reminder sent successfully to " + user.getEmail());

        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to send email: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }

        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET UNREAD COUNT FOR CURRENT USER  (JWT-based)
    // FIX: Added JWT-based endpoint so frontend doesn't need to track userId.
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Object>> getMyUnreadCount(
            @RequestHeader("Authorization") String authHeader) {
        Map<String, Object> response = new HashMap<>();
        User user = getUserFromToken(authHeader);
        if (user == null) {
            response.put("success", false);
            response.put("message", "Invalid or missing token");
            return ResponseEntity.status(401).body(response);
        }
        long count = notificationRepository.countByUserIdAndIsRead(user.getId(), false);
        response.put("success", true);
        response.put("unreadCount", count);
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET ALL NOTIFICATIONS FOR CURRENT USER  (JWT-based)
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/my")
    public ResponseEntity<Map<String, Object>> getMyNotifications(
            @RequestHeader("Authorization") String authHeader) {
        Map<String, Object> response = new HashMap<>();
        User user = getUserFromToken(authHeader);
        if (user == null) {
            response.put("success", false);
            response.put("message", "Invalid or missing token");
            return ResponseEntity.status(401).body(response);
        }
        List<Notification> notifications =
                notificationRepository.findByUserIdOrderBySentAtDesc(user.getId());
        response.put("success", true);
        response.put("notifications", notifications);
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // KEPT: old /{userId} endpoints for backward compat with existing frontend
    // NOTE: /{userId}/unread-count MUST be declared before /{userId}
    //       so Spring doesn't try to parse "unread-count" as a Long userId.
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/{userId}/unread-count")
    public ResponseEntity<Map<String, Object>> getUnreadCount(
            @PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        long count = notificationRepository.countByUserIdAndIsRead(userId, false);
        response.put("success", true);
        response.put("unreadCount", count);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getNotifications(
            @PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        List<Notification> notifications =
                notificationRepository.findByUserIdOrderBySentAtDesc(userId);
        response.put("success", true);
        response.put("notifications", notifications);
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // MARK AS READ
    // ─────────────────────────────────────────────────────────────────────────
    @PutMapping("/read/{notificationId}")
    public ResponseEntity<Map<String, Object>> markAsRead(
            @PathVariable Long notificationId) {
        Map<String, Object> response = new HashMap<>();
        Optional<Notification> notifOpt = notificationRepository.findById(notificationId);
        if (notifOpt.isPresent()) {
            Notification notif = notifOpt.get();
            notif.setIsRead(true);
            notificationRepository.save(notif);
            response.put("success", true);
            response.put("message", "Marked as read");
        } else {
            response.put("success", false);
            response.put("message", "Notification not found");
        }
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{userId}/read-all")
    public ResponseEntity<Map<String, Object>> markAllAsRead(
            @PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        List<Notification> unread =
                notificationRepository.findByUserIdAndIsRead(userId, false);
        unread.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(unread);
        response.put("success", true);
        response.put("message", "All notifications marked as read");
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPER
    // ─────────────────────────────────────────────────────────────────────────
    private User getUserFromToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
        try {
            String token = authHeader.substring(7);
            String email = jwtUtil.extractEmail(token);
            return userRepository.findByEmail(email).orElse(null);
        } catch (Exception e) {
            return null;
        }
    }
}