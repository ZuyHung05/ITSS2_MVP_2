package com.hanare.security;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.filter.OncePerRequestFilter;

@Configuration
public class SecurityConfig {
    @Value("${JWT_SECRET:}") String secret;
    @Value("${CORS_ALLOWED_ORIGINS:}") String additionalCorsOrigins;
    @org.springframework.beans.factory.annotation.Autowired org.springframework.core.env.Environment environment;
    private final SecretKey localKey = Jwts.SIG.HS256.key().build();
    SecretKey key() {
        String value=secret;
        if(value.isBlank() && environment.acceptsProfiles(org.springframework.core.env.Profiles.of("dev", "test"))) return localKey;
        if(value.getBytes(StandardCharsets.UTF_8).length < 32) throw new IllegalStateException("JWT_SECRET must contain at least 32 bytes");
        return Keys.hmacShaKeyFor(value.getBytes(StandardCharsets.UTF_8));
    }
    public String token(UUID id) { return Jwts.builder().subject(id.toString()).issuedAt(Date.from(Instant.now())).expiration(Date.from(Instant.now().plusSeconds(3600))).signWith(key()).compact(); }
    @Bean org.springframework.web.cors.CorsConfigurationSource corsConfigurationSource() {
        var config = new org.springframework.web.cors.CorsConfiguration();
        var origins = new java.util.LinkedHashSet<>(java.util.List.of(
            "http://127.0.0.1:4200", "http://localhost:4200", "https://hanare-frontend.vercel.app"));
        java.util.Arrays.stream(additionalCorsOrigins.split(","))
            .map(String::trim).filter(origin -> !origin.isEmpty()).forEach(origins::add);
        config.setAllowedOrigins(java.util.List.copyOf(origins));
        config.setAllowedMethods(java.util.List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(java.util.List.of("Authorization", "Content-Type", "Idempotency-Key"));
        var source = new org.springframework.web.cors.UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
    @Bean SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http.csrf(c -> c.disable()).cors(c -> {}).exceptionHandling(e -> e.authenticationEntryPoint((request,response,exception) -> {
            response.setStatus(401);
            response.setContentType("application/json");
            response.setCharacterEncoding("UTF-8");
            response.getWriter().write("{\"code\":\"UNAUTHENTICATED\",\"detail\":\"UNAUTHENTICATED\",\"fieldErrors\":[]}");
        })).sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/api/health", "/api/auth/register", "/api/auth/login", "/api/invitations/preview").permitAll()
                .anyRequest().authenticated())
            .addFilterBefore(new OncePerRequestFilter() {
                @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
                    String header = request.getHeader("Authorization");
                    if (header != null && header.startsWith("Bearer ")) {
                        try {
                            UUID id = UUID.fromString(Jwts.parser().verifyWith(key()).build().parseSignedClaims(header.substring(7)).getPayload().getSubject());
                            SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(id, null, java.util.List.of()));
                        } catch (Exception ignored) { SecurityContextHolder.clearContext(); }
                    }
                    chain.doFilter(request, response);
                }
            }, org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class)
            .build();
    }
}
