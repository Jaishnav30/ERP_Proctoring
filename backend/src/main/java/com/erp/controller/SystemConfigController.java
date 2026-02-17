package com.erp.controller;

import com.erp.model.SystemConfig;
import com.erp.repository.SystemConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/system-config")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class SystemConfigController {

    private final SystemConfigRepository systemConfigRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SystemConfig>> getAllConfigs() {
        return ResponseEntity.ok(systemConfigRepository.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemConfig> getConfigById(@PathVariable Long id) {
        return systemConfigRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/key/{key}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL')")
    public ResponseEntity<SystemConfig> getConfigByKey(@PathVariable String key) {
        return systemConfigRepository.findByConfigKey(key)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemConfig> createConfig(@RequestBody SystemConfig config) {
        // Check if config key already exists
        if (systemConfigRepository.findByConfigKey(config.getConfigKey()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        SystemConfig saved = systemConfigRepository.save(config);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemConfig> updateConfig(@PathVariable Long id,
            @RequestBody Map<String, String> updates) {
        return systemConfigRepository.findById(id)
                .map(existing -> {
                    if (updates.containsKey("configValue")) {
                        existing.setConfigValue(updates.get("configValue"));
                    }
                    if (updates.containsKey("description")) {
                        existing.setDescription(updates.get("description"));
                    }
                    return ResponseEntity.ok(systemConfigRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteConfig(@PathVariable Long id) {
        if (systemConfigRepository.existsById(id)) {
            systemConfigRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
