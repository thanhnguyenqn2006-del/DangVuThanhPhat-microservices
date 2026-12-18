package com.example.authservice.config;

import com.example.authservice.entity.AppUser;
import com.example.authservice.repository.AppUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initUsers(AppUserRepository repository, PasswordEncoder encoder) {
        return args -> {
            if (!repository.existsByUsername("admin")) {
                AppUser admin = new AppUser();
                admin.setUsername("admin");
                admin.setPassword(encoder.encode("admin123"));
                admin.setFullName("Quản trị viên");
                admin.setRole("ADMIN");
                repository.save(admin);
            }

            if (!repository.existsByUsername("user")) {
                AppUser user = new AppUser();
                user.setUsername("user");
                user.setPassword(encoder.encode("user123"));
                user.setFullName("Người dùng thử nghiệm");
                user.setRole("USER");
                repository.save(user);
            }
        };
    }
}
