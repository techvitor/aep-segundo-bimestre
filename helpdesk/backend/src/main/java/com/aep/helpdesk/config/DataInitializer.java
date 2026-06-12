package com.aep.helpdesk.config;

import com.aep.helpdesk.model.Papel;
import com.aep.helpdesk.model.Usuario;
import com.aep.helpdesk.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UsuarioRepository usuarioRepository,
                           PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        criarSeNaoExistir("Gestor Demo", "gestor", "gestor123", Papel.GESTOR);
        criarSeNaoExistir("Cliente Demo", "usuario", "usuario123", Papel.USUARIO);
    }

    private void criarSeNaoExistir(String nome, String login, String senha,
                                   Papel papel) {
        if (usuarioRepository.existsByLogin(login)) {
            return;
        }
        usuarioRepository.save(new Usuario(
                nome, login, passwordEncoder.encode(senha), papel));
    }
}
