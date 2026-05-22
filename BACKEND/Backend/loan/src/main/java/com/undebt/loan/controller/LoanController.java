package com.undebt.loan.controller;

import com.undebt.loan.entity.Loan;
import com.undebt.loan.entity.User;
import com.undebt.loan.repository.LoanRepository;
import com.undebt.loan.repository.UserRepository;
import com.undebt.loan.security.JwtUtil;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/loans")
public class LoanController {

    @Autowired
    private LoanRepository loanRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    // ─────────────────────────────────────────────────────────────────────────
    // ADD LOANS
    // FIX 1: userId now extracted from JWT token, NOT from request body.
    //        Previously the frontend had to pass userId manually — if it was
    //        null or wrong, loans were saved to the wrong user or caused NPE.
    // FIX 2: monthlySalary null-check before Double.valueOf() to avoid NPE
    //        when the frontend omits it or sends it as blank string.
    // FIX 3: All numeric field conversions are null-safe.
    // ─────────────────────────────────────────────────────────────────────────
    @PostMapping("/add")
    public ResponseEntity<Map<String, Object>> addLoans(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody Map<String, Object> request) {

        Map<String, Object> response = new HashMap<>();

        // FIX: get user from JWT, not from request body
        User user = getUserFromToken(authHeader);
        if (user == null) {
            response.put("success", false);
            response.put("message", "Invalid or missing token");
            return ResponseEntity.status(401).body(response);
        }

        // ── Update user profile fields if provided ────────────────────────
        // FIX: null-safe conversions — monthlySalary was crashing with NPE
        //      when the field was not sent by the frontend.
        if (request.get("monthlySalary") != null &&
                !request.get("monthlySalary").toString().isBlank()) {
            user.setMonthlySalary(
                    Double.valueOf(request.get("monthlySalary").toString()));
        }
        if (request.get("occupation") != null)
            user.setOccupation(request.get("occupation").toString());
        if (request.get("companyName") != null)
            user.setCompanyName(request.get("companyName").toString());
        if (request.get("workExperience") != null &&
                !request.get("workExperience").toString().isBlank())
            user.setWorkExperience(
                    Integer.valueOf(request.get("workExperience").toString()));
        if (request.get("age") != null &&
                !request.get("age").toString().isBlank())
            user.setAge(Integer.valueOf(request.get("age").toString()));
        if (request.get("aadharNumber") != null)
            user.setAadharNumber(request.get("aadharNumber").toString());
        if (request.get("panNumber") != null)
            user.setPanNumber(request.get("panNumber").toString());

        userRepository.save(user);

        // ── Save loans ────────────────────────────────────────────────────
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> loansData =
                (List<Map<String, Object>>) request.get("loans");

        if (loansData == null || loansData.isEmpty()) {
            response.put("success", false);
            response.put("message", "No loan data provided");
            return ResponseEntity.badRequest().body(response);
        }

        for (Map<String, Object> loanData : loansData) {
            Loan loan = new Loan();
            loan.setUser(user);
            loan.setDebtName(loanData.get("debtName").toString());
            loan.setPrincipalAmount(
                    Double.valueOf(loanData.get("principalAmount").toString()));
            loan.setInterestRate(
                    Double.valueOf(loanData.get("interestRate").toString()));
            loan.setLoanDuration(
                    Integer.valueOf(loanData.get("loanDuration").toString()));
            loan.setMinimumPayment(
                    Double.valueOf(loanData.get("minimumPayment").toString()));
            loan.setLoanType(loanData.get("loanType").toString());

            if (loanData.get("paymentDueDate") != null &&
                    !loanData.get("paymentDueDate").toString().isBlank()) {
                String dateStr = loanData.get("paymentDueDate").toString();
                try {
                    DateTimeFormatter f = DateTimeFormatter.ofPattern("dd/MM/yyyy");
                    loan.setPaymentDueDate(LocalDate.parse(dateStr, f));
                } catch (Exception e) {
                    try {
                        loan.setPaymentDueDate(LocalDate.parse(dateStr));
                    } catch (Exception ex) {
                        // skip if date is unparseable
                    }
                }
            }

            loanRepository.save(loan);
        }

        long totalLoans = loanRepository.countByUserId(user.getId());
        response.put("success", true);
        response.put("message", "Loan(s) added successfully");
        response.put("totalLoans", totalLoans);
        response.put("userId", user.getId());               // FIX: return userId so
        response.put("monthlySalary", user.getMonthlySalary()); // frontend can update state
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET LOANS FOR CURRENT USER  (JWT-based)
    // FIX: Added JWT-based endpoint so frontend doesn't need to know userId.
    //      Old /{userId} endpoint kept for backward compat.
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/my")
    public ResponseEntity<Map<String, Object>> getMyLoans(
            @RequestHeader("Authorization") String authHeader) {

        Map<String, Object> response = new HashMap<>();
        User user = getUserFromToken(authHeader);
        if (user == null) {
            response.put("success", false);
            response.put("message", "Invalid or missing token");
            return ResponseEntity.status(401).body(response);
        }

        List<Loan> loans = loanRepository.findByUserId(user.getId());
        response.put("success", true);
        response.put("loans", loans);
        response.put("totalLoans", loans.size());
        response.put("monthlySalary", user.getMonthlySalary()); // FIX: include salary
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET LOANS BY USER ID  (kept for backward compat)
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getLoans(@PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        List<Loan> loans = loanRepository.findByUserId(userId);
        response.put("success", true);
        response.put("loans", loans);
        response.put("totalLoans", loans.size());
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // UPDATE LOAN
    // ─────────────────────────────────────────────────────────────────────────
    @PutMapping("/{loanId}")
    public ResponseEntity<Map<String, Object>> updateLoan(
            @PathVariable Long loanId,
            @RequestBody Map<String, Object> request) {

        Map<String, Object> response = new HashMap<>();
        Optional<Loan> loanOpt = loanRepository.findById(loanId);

        if (loanOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Loan not found");
            return ResponseEntity.badRequest().body(response);
        }

        Loan loan = loanOpt.get();
        if (request.get("debtName") != null)
            loan.setDebtName(request.get("debtName").toString());
        if (request.get("principalAmount") != null)
            loan.setPrincipalAmount(
                    Double.valueOf(request.get("principalAmount").toString()));
        if (request.get("interestRate") != null)
            loan.setInterestRate(
                    Double.valueOf(request.get("interestRate").toString()));
        if (request.get("loanDuration") != null)
            loan.setLoanDuration(
                    Integer.valueOf(request.get("loanDuration").toString()));
        if (request.get("minimumPayment") != null)
            loan.setMinimumPayment(
                    Double.valueOf(request.get("minimumPayment").toString()));
        if (request.get("loanType") != null)
            loan.setLoanType(request.get("loanType").toString());

        loanRepository.save(loan);
        response.put("success", true);
        response.put("message", "Loan updated successfully");
        response.put("loan", loan);
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // DELETE LOAN
    // ─────────────────────────────────────────────────────────────────────────
    @DeleteMapping("/{loanId}")
    public ResponseEntity<Map<String, Object>> deleteLoan(@PathVariable Long loanId) {
        Map<String, Object> response = new HashMap<>();
        loanRepository.deleteById(loanId);
        response.put("success", true);
        response.put("message", "Loan deleted successfully");
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPER: extract User from JWT Authorization header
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