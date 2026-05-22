package com.undebt.loan.controller;

import com.undebt.loan.entity.User;
import com.undebt.loan.repository.UserRepository;
import com.undebt.loan.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;

    // ─────────────────────────────────────────────────────────────────────────
    // REGISTER
    // Returns { success, token, user: { id, fullName, email, monthlySalary, ... } }
    // ─────────────────────────────────────────────────────────────────────────
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody User user) {
        Map<String, Object> response = new HashMap<>();

        if (userRepository.existsByEmail(user.getEmail())) {
            response.put("success", false);
            response.put("message", "Email already registered");
            return ResponseEntity.badRequest().body(response);
        }
        if (user.getAadharNumber() != null && userRepository.existsByAadharNumber(user.getAadharNumber())) {
            response.put("success", false);
            response.put("message", "Aadhar number already registered");
            return ResponseEntity.badRequest().body(response);
        }
        if (user.getPanNumber() != null && userRepository.existsByPanNumber(user.getPanNumber())) {
            response.put("success", false);
            response.put("message", "PAN number already registered");
            return ResponseEntity.badRequest().body(response);
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User saved = userRepository.save(user);
        String token = jwtUtil.generateToken(saved.getEmail());

        response.put("success", true);
        response.put("message", "Registration successful");
        response.put("token", token);
        response.put("user", buildUserMap(saved));
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // LOGIN
    // Returns { success, token, user: { id, fullName, email, monthlySalary, ... } }
    // ─────────────────────────────────────────────────────────────────────────
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();

        Optional<User> userOpt = userRepository.findByEmail(request.get("email"));
        if (userOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.badRequest().body(response);
        }

        User user = userOpt.get();
        if (!passwordEncoder.matches(request.get("password"), user.getPassword())) {
            response.put("success", false);
            response.put("message", "Invalid password");
            return ResponseEntity.badRequest().body(response);
        }

        String token = jwtUtil.generateToken(user.getEmail());
        response.put("success", true);
        response.put("message", "Login successful");
        response.put("token", token);
        response.put("user", buildUserMap(user));
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET CURRENT USER — /api/auth/me  (JWT-based, no userId in URL)
    // Returns { success, user: { id, fullName, email, monthlySalary, ... } }
    // FIX: Profile.jsx now calls this instead of /user/{id}.
    //      /user/{id} was returning the raw User @Entity including password hash.
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getMe(
            @RequestHeader("Authorization") String authHeader) {

        Map<String, Object> response = new HashMap<>();
        String email = extractEmail(authHeader);
        if (email == null) {
            response.put("success", false);
            response.put("message", "Invalid or missing token");
            return ResponseEntity.status(401).body(response);
        }

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.badRequest().body(response);
        }

        response.put("success", true);
        response.put("user", buildUserMap(userOpt.get()));
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CHANGE PASSWORD — /api/auth/change-password
    // Body: { currentPassword, newPassword }
    // FIX: Profile.jsx now calls this for password changes.
    // ─────────────────────────────────────────────────────────────────────────
    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody Map<String, String> request) {

        Map<String, Object> response = new HashMap<>();
        String email = extractEmail(authHeader);
        if (email == null) {
            response.put("success", false);
            response.put("message", "Invalid or missing token");
            return ResponseEntity.status(401).body(response);
        }

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.badRequest().body(response);
        }

        User user = userOpt.get();
        String currentPassword = request.get("currentPassword");
        String newPassword     = request.get("newPassword");

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            response.put("success", false);
            response.put("message", "Current password is incorrect");
            return ResponseEntity.badRequest().body(response);
        }
        if (newPassword == null || newPassword.length() < 8) {
            response.put("success", false);
            response.put("message", "New password must be at least 8 characters");
            return ResponseEntity.badRequest().body(response);
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        response.put("success", true);
        response.put("message", "Password changed successfully");
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // KEPT: /user/{id} — backward compat, now uses buildUserMap (no password leak)
    // ─────────────────────────────────────────────────────────────────────────
    @GetMapping("/user/{id}")
    public ResponseEntity<Map<String, Object>> getUser(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.badRequest().body(response);
        }
        response.put("success", true);
        response.put("user", buildUserMap(userOpt.get()));
        return ResponseEntity.ok(response);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────────────────────────────────

    /** Safe user map — NO password, NO raw entity serialization */
    private Map<String, Object> buildUserMap(User user) {
        Map<String, Object> u = new HashMap<>();
        u.put("id",             user.getId());
        u.put("fullName",       user.getFullName());
        u.put("email",          user.getEmail());
        u.put("occupation",     user.getOccupation());
        u.put("monthlySalary",  user.getMonthlySalary());
        u.put("companyName",    user.getCompanyName());
        u.put("workExperience", user.getWorkExperience());
        u.put("age",            user.getAge());
        // NOTE: aadharNumber and panNumber deliberately omitted from API response
        return u;
    }

    private String extractEmail(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
        try { return jwtUtil.extractEmail(authHeader.substring(7)); }
        catch (Exception e) { return null; }
    }
}