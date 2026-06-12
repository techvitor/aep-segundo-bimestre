package com.aep.helpdesk.controller;

import com.aep.helpdesk.dto.LoginRequest;
import com.aep.helpdesk.dto.LoginResponse;
import com.aep.helpdesk.dto.RegistroRequest;
import com.aep.helpdesk.model.Papel;
import com.aep.helpdesk.model.Usuario;
import com.aep.helpdesk.repository.UsuarioRepository;
import com.aep.helpdesk.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(AuthenticationManager authenticationManager,
                          UsuarioRepository usuarioRepository,
                          PasswordEncoder passwordEncoder,
                          JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getLogin(), request.getSenha()));

        Usuario usuario = usuarioRepository.findByLogin(request.getLogin())
                .orElseThrow();
        return montarResposta(usuario);
    }

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public LoginResponse registrar(@Valid @RequestBody RegistroRequest request) {
        if (usuarioRepository.existsByLogin(request.getLogin())) {
            throw new IllegalStateException(
                    "Ja existe um usuario com este login.");
        }

        Usuario novo = new Usuario(
                request.getNome(),
                request.getLogin(),
                passwordEncoder.encode(request.getSenha()),
                Papel.USUARIO);
        usuarioRepository.save(novo);

        return montarResposta(novo);
    }

    private LoginResponse montarResposta(Usuario usuario) {
        String token = jwtService.gerarToken(
                usuario.getLogin(), usuario.getPapel().name());
        return new LoginResponse(
                token, usuario.getNome(), usuario.getLogin(),
                usuario.getPapel().name());
    }
}
