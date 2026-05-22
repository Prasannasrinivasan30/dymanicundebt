package com.undebt.loan.security;

import com.undebt.loan.entity.Loan;
import com.undebt.loan.entity.Notification;
import com.undebt.loan.entity.User;
import com.undebt.loan.repository.LoanRepository;
import com.undebt.loan.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Component
public class NotificationScheduler {

    @Autowired
    private LoanRepository loanRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    private static final DateTimeFormatter DISPLAY_FORMAT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy");

    @Scheduled(cron = "0 0 9 * * *")
    public void sendDueDateReminders() {

        LocalDate today  = LocalDate.now();
        LocalDate target = today.plusDays(3);

        List<Loan> allLoans = loanRepository.findAll();

        for (Loan loan : allLoans) {

            if (loan.getPaymentDueDate() == null) continue;
            if (!loan.getPaymentDueDate().equals(target)) continue;

            User user = loan.getUser();
            if (user == null || user.getEmail() == null) continue;

            LocalDateTime startOfDay = LocalDateTime.now()
                    .withHour(0).withMinute(0).withSecond(0).withNano(0);

            boolean alreadySent = notificationRepository
                    .existsByUserIdAndMessageContainingAndSentAtAfter(
                            user.getId(), loan.getDebtName(), startOfDay);

            if (alreadySent) {
                System.out.println("[Scheduler] Already sent today for "
                        + loan.getDebtName() + " — skipping");
                continue;
            }

            String dueDateFormatted = loan.getPaymentDueDate().format(DISPLAY_FORMAT);
            String amount = String.format("%.0f", loan.getMinimumPayment());

            String emailBody = "Dear " + user.getFullName() + ",\n\n"
                    + "This is a reminder that your " + loan.getDebtName()
                    + " payment is due in 3 days.\n\n"
                    + "Payment Details:\n"
                    + "  Loan Name   : " + loan.getDebtName() + "\n"
                    + "  Loan Type   : " + loan.getLoanType() + "\n"
                    + "  Amount Due  : ₹" + amount + "\n"
                    + "  Due Date    : " + dueDateFormatted + "\n\n"
                    + "Please ensure timely payment to avoid penalties and "
                    + "maintain a healthy credit score.\n\n"
                    + "Best regards,\n"
                    + "UnDebt Team\n"
                    + "──────────────────────────────\n"
                    + "This is an automated reminder from UnDebt.\n"
                    + "Built at R.M.K Engineering College, Chennai.";

            try {
                SimpleMailMessage mail = new SimpleMailMessage();
                mail.setFrom(fromEmail);
                mail.setTo(user.getEmail());
                mail.setSubject("UnDebt - Payment Due in 3 Days: " + loan.getDebtName());
                mail.setText(emailBody);
                mailSender.send(mail);

                Notification notification = new Notification();
                notification.setUser(user);
                notification.setMessage(loan.getDebtName() + " payment of ₹"
                        + amount + " is due on " + dueDateFormatted
                        + " (3 days remaining)");
                notification.setSentAt(LocalDateTime.now());
                notification.setIsRead(false);
                notification.setType("PAYMENT_REMINDER");
                notificationRepository.save(notification);

                System.out.println("[Scheduler] Reminder sent → "
                        + user.getEmail() + " for " + loan.getDebtName());

            } catch (Exception e) {
                System.err.println("[Scheduler] Failed to send email to "
                        + user.getEmail() + " : " + e.getMessage());
            }
        }
    }
}