package cl.minipedidos.kafka.controller;

import java.util.Map;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CsrfController {

    @GetMapping("/admin/csrf")
    public ResponseEntity<Map<String, String>> obtenerCsrf(CsrfToken csrfToken) {

        Map<String, String> respuesta = Map.of(
            "headerName", csrfToken.getHeaderName(),
            "parameterName", csrfToken.getParameterName(),
            "token", csrfToken.getToken()
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(respuesta);
    }

    @GetMapping("/admin/usuario")
    public Map<String, Object> obtenerUsuario(Authentication authentication) {

        return Map.of(
            "username", authentication.getName(),
            "roles", authentication.getAuthorities()
                    .stream()
                    .map(autoridad -> autoridad.getAuthority())
                    .toList()
        );
    }
}
