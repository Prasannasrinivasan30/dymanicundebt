package com.undebt.loan.controller;

import com.undebt.loan.entity.Loan;
import com.undebt.loan.entity.RepaymentPlan;
import com.undebt.loan.entity.User;
import com.undebt.loan.repository.LoanRepository;
import com.undebt.loan.repository.RepaymentPlanRepository;
import com.undebt.loan.repository.UserRepository;
import com.undebt.loan.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/strategy")
public class StrategyController {

    @Autowired private LoanRepository loanRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private RepaymentPlanRepository repaymentPlanRepository;
    @Autowired private JwtUtil jwtUtil;                 // FIX: inject JwtUtil

    // ─────────────────────────────────────────────────────────────────────────
    // EMI formula
    // ─────────────────────────────────────────────────────────────────────────
    private double calculateEMI(double principal, double annualRate, int months) {
        if (annualRate == 0) return principal / months;
        double r = annualRate / 12.0 / 100.0;
        return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Mutable state per loan during simulation
    // ─────────────────────────────────────────────────────────────────────────
    static class LoanState {
        long   id;
        String debtName;
        String loanType;
        double balance;
        double interestRate;
        int    duration;
        double minimumPayment;
        Object paymentDueDate;

        LoanState(Loan loan) {
            this.id             = loan.getId();
            this.debtName       = loan.getDebtName();
            this.loanType       = loan.getLoanType();
            this.balance        = loan.getPrincipalAmount();   // simulate from full principal
            this.interestRate   = loan.getInterestRate();
            this.duration       = loan.getLoanDuration();
            this.minimumPayment = loan.getMinimumPayment();
            this.paymentDueDate = loan.getPaymentDueDate();
        }

        LoanState copy() {
            LoanState c = new LoanState();
            c.id = this.id; c.debtName = this.debtName; c.loanType = this.loanType;
            c.balance = this.balance; c.interestRate = this.interestRate;
            c.duration = this.duration; c.minimumPayment = this.minimumPayment;
            c.paymentDueDate = this.paymentDueDate;
            return c;
        }

        LoanState() {}
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Core simulation: month-by-month repayment
    // ─────────────────────────────────────────────────────────────────────────
    private Map<String, Object> simulate(
            List<Loan> loans, double extraPayment, String strategyType, String preference) {

        List<LoanState> states = new ArrayList<>();
        for (Loan loan : loans) states.add(new LoanState(loan));

        double totalInterest = 0;
        int month = 0;
        int maxMonths = 600;
        List<Map<String, Object>> schedule = new ArrayList<>();

        // Preference-based modifications ONLY for HYBRID.
        // Snowball and Avalanche remain standard (always cascade, standard extra).
        double effectiveExtra = extraPayment;
        boolean isHybrid = "HYBRID".equalsIgnoreCase(strategyType);
        
        if (isHybrid && "time".equalsIgnoreCase(preference)) {
            double totalMin = states.stream().mapToDouble(s -> s.minimumPayment).sum();
            effectiveExtra += totalMin * 0.1; // 10% boost ONLY for Hybrid-Time
        }

        while (month < maxMonths) {
            boolean allCleared = states.stream().allMatch(ls -> ls.balance <= 0.01);
            if (allCleared) break;
            month++;

            List<LoanState> active = new ArrayList<>();
            for (LoanState ls : states) { if (ls.balance > 0.01) active.add(ls); }

            // Sort active loans by strategy
            if (strategyType.equals("SNOWBALL")) {
                active.sort(Comparator.comparingDouble(ls -> ls.balance));
            } else if (strategyType.equals("AVALANCHE")) {
                active.sort((a, b) -> Double.compare(b.interestRate, a.interestRate));
            } else {
                // HYBRID: choose dynamically each month based on which saves more
                LoanState snowTop = active.stream()
                        .min(Comparator.comparingDouble(ls -> ls.balance)).orElse(null);
                LoanState avalTop = active.stream()
                        .max(Comparator.comparingDouble(ls -> ls.interestRate)).orElse(null);
                if (snowTop != null && avalTop != null) {
                    double snowInterest = snowTop.balance * (snowTop.interestRate / 12.0 / 100.0);
                    double avalInterest = avalTop.balance * (avalTop.interestRate / 12.0 / 100.0);
                    if (avalInterest > snowInterest * 1.1) {
                        active.sort((a, b) -> Double.compare(b.interestRate, a.interestRate));
                    } else {
                        active.sort(Comparator.comparingDouble(ls -> ls.balance));
                    }
                }
            }

            boolean extraGiven = false;
            for (LoanState ls : active) {
                if (ls.balance <= 0.01) continue;
                double r        = ls.interestRate / 12.0 / 100.0;
                double interest = ls.balance * r;
                double payment  = ls.minimumPayment;
                if (!extraGiven) { payment += effectiveExtra; extraGiven = true; }
                double maxPay = ls.balance + interest;
                if (payment > maxPay) payment = maxPay;
                double principalPaid = payment - interest;
                if (principalPaid < 0) principalPaid = 0;
                ls.balance -= principalPaid;
                if (ls.balance < 0.01) ls.balance = 0;
                totalInterest += interest;

                Map<String, Object> entry = new HashMap<>();
                entry.put("month",            month);
                entry.put("loanName",         ls.debtName);
                entry.put("loanType",         ls.loanType);
                entry.put("payment",          round(payment));
                entry.put("principal",        round(principalPaid));
                entry.put("interest",         round(interest));
                entry.put("remainingBalance", round(ls.balance));
                entry.put("paymentDueDate",
                        ls.paymentDueDate != null ? ls.paymentDueDate.toString() : null);
                schedule.add(entry);
            }

            // Roll freed-up minimum payments into extra (debt snowball/avalanche cascade)
            // Snowball/Avalanche ALWAYS cascade. Hybrid ONLY cascades if preference is NOT 'amount'.
            boolean shouldCascade = !isHybrid || !"amount".equalsIgnoreCase(preference);
            
            if (shouldCascade) {
                double freedUp = 0;
                for (LoanState ls : states) {
                    if (ls.balance <= 0.01 && ls.minimumPayment > 0) {
                        freedUp += ls.minimumPayment;
                        ls.minimumPayment = 0;
                    }
                }
                effectiveExtra += freedUp;
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("strategy",        strategyType);
        result.put("totalInterest",   round(totalInterest));
        result.put("monthsToPayoff",  month);
        result.put("yearsToPayoff",   month / 12);
        result.put("remainingMonths", month % 12);
        result.put("schedule",        schedule);
        return result;
    }

    private double round(double v) { return Math.round(v * 100.0) / 100.0; }

    // ─────────────────────────────────────────────────────────────────────────
    // CALCULATE ENDPOINT
    //
    // FIX (THE BIG ONE): userId is now extracted from the JWT Authorization
    // header — NOT from the request body.
    //
    // ROOT CAUSE of "dummy data" bug:
    //   Old code:  Long userId = Long.valueOf(request.get("userId").toString())
    //   If the frontend didn't pass userId, this threw NPE.
    //   If the frontend passed a stale/wrong userId, wrong loans were fetched.
    //   If the user had no loans yet, an empty list caused the response to look
    //   like all-zero dummy data.
    //
    // FIX: pull userId from the verified JWT token — always correct, always
    //      matches the logged-in user.
    //
    // FIX for monthlySalary: null-safe with default 0; dtiRatio shown as 0
    //   when salary not yet set (instead of crashing).
    // ─────────────────────────────────────────────────────────────────────────
    @PostMapping("/calculate")
    public ResponseEntity<Map<String, Object>> calculate(
            @RequestHeader("Authorization") String authHeader,   // FIX: add header
            @RequestBody Map<String, Object> request) {

        Map<String, Object> response = new HashMap<>();

        // FIX: get user from JWT — not from request body
        User user = getUserFromToken(authHeader);
        if (user == null) {
            response.put("success", false);
            response.put("message", "Invalid or missing token");
            return ResponseEntity.status(401).body(response);
        }
        Long userId = user.getId();

        // extraPayment is still accepted from body (optional, defaults to 0)
        double extraPayment = request.get("extraPayment") != null
                ? Double.parseDouble(request.get("extraPayment").toString()) : 0;

        // NEW: Get hybridPreference from request
        String hybridPref = request.get("hybridPreference") != null
                ? request.get("hybridPreference").toString() : "time";

        // FIX: fetch REAL loans using the verified userId
        List<Loan> loans = loanRepository.findByUserId(userId);
        if (loans.isEmpty()) {
            response.put("success", false);
            response.put("message", "No loans found. Please add your loans first.");
            return ResponseEntity.badRequest().body(response);
        }

        // ── Build per-loan EMI summary ────────────────────────────────────
        List<Map<String, Object>> loanSummary = new ArrayList<>();
        double totalEMI = 0, totalPrincipal = 0, totalNormalInterest = 0;

        for (Loan loan : loans) {
            double emi = calculateEMI(
                    loan.getPrincipalAmount(),
                    loan.getInterestRate(),
                    loan.getLoanDuration());
            double tp = emi * loan.getLoanDuration();
            double ti = tp - loan.getPrincipalAmount();
            totalEMI           += emi;
            totalPrincipal     += loan.getPrincipalAmount();
            totalNormalInterest += ti;

            Map<String, Object> s = new HashMap<>();
            s.put("loanId",        loan.getId());
            s.put("debtName",      loan.getDebtName());
            s.put("loanType",      loan.getLoanType());
            s.put("principal",     loan.getPrincipalAmount());
            s.put("interestRate",  loan.getInterestRate());
            s.put("duration",      loan.getLoanDuration());
            s.put("minimumPayment",loan.getMinimumPayment());
            s.put("paymentDueDate",loan.getPaymentDueDate() != null
                    ? loan.getPaymentDueDate().toString() : null);
            s.put("emi",           round(emi));
            s.put("totalPayment",  round(tp));
            s.put("totalInterest", round(ti));
            loanSummary.add(s);
        }

        // FIX: null-safe monthlySalary — was crashing when salary not set yet
        double monthlySalary = (user.getMonthlySalary() != null)
                ? user.getMonthlySalary() : 0.0;
        double dtiRatio = (monthlySalary > 0)
                ? (totalEMI / monthlySalary) * 100 : 0;

        String financialHealth; int healthScore;
        if      (dtiRatio == 0)   { financialHealth = "N/A";       healthScore = 0;  }
        else if (dtiRatio < 20)   { financialHealth = "Excellent";  healthScore = 100; }
        else if (dtiRatio < 36)   { financialHealth = "Good";       healthScore = 75; }
        else if (dtiRatio < 50)   { financialHealth = "Fair";       healthScore = 50; }
        else                      { financialHealth = "Poor";        healthScore = 25; }

        // ── Run all 3 strategy simulations ───────────────────────────────
        // Passing the hybridPreference to influence the simulation behavior
        Map<String, Object> snowball  = simulate(loans, extraPayment, "SNOWBALL", hybridPref);
        Map<String, Object> avalanche = simulate(loans, extraPayment, "AVALANCHE", hybridPref);
        Map<String, Object> hybrid    = simulate(loans, extraPayment, "HYBRID", hybridPref);

        double siSnow = (double) snowball.get("totalInterest");
        double siAval = (double) avalanche.get("totalInterest");
        double siHybr = (double) hybrid.get("totalInterest");

        // Pick optimal strategy (lowest total interest)
        String optimalStrategy; double optimalInterest;
        if      (siHybr <= siAval && siHybr <= siSnow) { optimalStrategy = "HYBRID";    optimalInterest = siHybr; }
        else if (siAval <= siHybr && siAval <= siSnow)  { optimalStrategy = "AVALANCHE"; optimalInterest = siAval; }
        else                                             { optimalStrategy = "SNOWBALL";  optimalInterest = siSnow; }

        snowball.put("savesVsNormal",  round(totalNormalInterest - siSnow));
        avalanche.put("savesVsNormal", round(totalNormalInterest - siAval));
        hybrid.put("savesVsNormal",    round(totalNormalInterest - siHybr));

        // ── Early payoff impact table ─────────────────────────────────────
        List<Map<String, Object>> earlyPayoffImpact = new ArrayList<>();
        for (double extra : new double[]{0, 5000, 10000, 15000, 20000}) {
            Map<String, Object> impact = simulate(loans, extra, optimalStrategy, hybridPref);
            Map<String, Object> entry  = new HashMap<>();
            entry.put("extraPayment",  extra);
            entry.put("months",        impact.get("monthsToPayoff"));
            entry.put("totalInterest", impact.get("totalInterest"));
            entry.put("interestSaved",
                    round(Math.abs((double) impact.get("totalInterest") - optimalInterest)));
            earlyPayoffImpact.add(entry);
        }

        // ── Persist repayment plans ───────────────────────────────────────
        repaymentPlanRepository.deleteByUserId(userId);
        for (Map<String, Object> plan : List.of(snowball, avalanche, hybrid)) {
            RepaymentPlan rp = new RepaymentPlan();
            rp.setUser(user);
            rp.setStrategy((String) plan.get("strategy"));
            rp.setTotalInterest((double) plan.get("totalInterest"));
            rp.setMonthsToPayoff((int) plan.get("monthsToPayoff"));
            repaymentPlanRepository.save(rp);
        }

        // ── Build response ────────────────────────────────────────────────
        response.put("success",             true);
        response.put("userId",              userId);
        response.put("fullName",            user.getFullName());
        response.put("loanSummary",         loanSummary);
        response.put("totalPrincipal",      round(totalPrincipal));
        response.put("totalEMI",            round(totalEMI));
        response.put("totalNormalInterest", round(totalNormalInterest));
        response.put("annualIncome",        monthlySalary * 12);
        response.put("monthlySalary",       monthlySalary);     // FIX: always a number, never null
        response.put("dtiRatio",            round(dtiRatio));
        response.put("financialHealth",     financialHealth);
        response.put("healthScore",         healthScore);
        response.put("optimalStrategy",     optimalStrategy);
        response.put("snowball",            snowball);
        response.put("avalanche",           avalanche);
        response.put("hybrid",              hybrid);
        response.put("earlyPayoffImpact",   earlyPayoffImpact);
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPER: resolve User from JWT Authorization header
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