package cl.minipedidos.kafka.usuario;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class UsuarioInicializador implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioInicializador(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        String username = System.getenv("MINIPEDIDOS_ADMIN_USERNAME");
        String password = System.getenv("MINIPEDIDOS_ADMIN_PASSWORD");

        if (username == null || username.isBlank()
                || password == null || password.isBlank()) {
            System.out.println("Usuario ADMIN inicial no creado: faltan variables de entorno.");
            return;
        }

        if (!usuarioRepository.existsByUsername(username)) {
            Usuario admin = new Usuario();
            admin.setUsername(username);
            admin.setPassword(passwordEncoder.encode(password));
            admin.setRol("ADMIN");
            admin.setEnabled(true);

            usuarioRepository.save(admin);

            System.out.println("Usuario ADMIN inicial creado correctamente.");
        } else {
            System.out.println("El usuario ADMIN ya existe; no se modificó.");
        }
    }
}
