package com.queseria.service_auth.service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.queseria.service_auth.dto.AuthRequest;
import com.queseria.service_auth.model.Rol;
import com.queseria.service_auth.model.Usuario;
import com.queseria.service_auth.repository.RolRepository;
import com.queseria.service_auth.repository.UsuarioRepository;

@Service
public class AuthService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private RolRepository rolRepository;

    @org.springframework.beans.factory.annotation.Value("${jwt.secret}")
    private String secreto;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public String registrar(AuthRequest request) {

        if (usuarioRepository.findByNombreUsuario(request.getNombreUsuario()).isPresent()) {
            throw new RuntimeException("El nombre de usuario ya existe.");
        }

        Usuario nuevoUsuario = new Usuario();
        nuevoUsuario.setNombreUsuario(request.getNombreUsuario());
        nuevoUsuario.setCorreo(request.getCorreo());
        nuevoUsuario.setContrasena(passwordEncoder.encode(request.getContrasena()));

        // Por seguridad, el registro público solo asigna el rol CLIENTE.
        Rol rolPorDefecto = rolRepository.findByNombreRol("CLIENTE")
                .orElseThrow(() -> new RuntimeException("Error: El rol CLIENTE no existe en la DB."));

        nuevoUsuario.getRoles().add(rolPorDefecto);

        usuarioRepository.save(nuevoUsuario);

        return "Usuario Registrado";
    }

    @Transactional(readOnly = true)
    public String login(String nombreUsuario, String contrasena) {

        // 1. Buscar al usuario
        Usuario usuario = usuarioRepository.findByNombreUsuario(nombreUsuario)
                .orElseThrow(() -> new RuntimeException("Credenciales inválidas"));

        // 2. Verificar la contraseña
        if (!passwordEncoder.matches(contrasena, usuario.getContrasena())) {
            throw new RuntimeException("Credenciales inválidas");
        }

        // 3. Obtener los roles del usuario
        List<String> rolesList = usuario.getRoles().stream()
                .map(rol -> rol.getNombreRol())
                .collect(Collectors.toList());

        // 4. Configurar fechas
        java.util.Date ahora = new java.util.Date();
        java.util.Date expiracion = new java.util.Date(ahora.getTime() + 86400000);

        // 5. Generar el Token con los roles de la Base de Datos
        return Jwts.builder()
                .setSubject(usuario.getNombreUsuario())
                .claim("roles", rolesList)
                .setIssuedAt(ahora)
                .setExpiration(expiracion)
                .signWith(Keys.hmacShaKeyFor(secreto.getBytes(StandardCharsets.UTF_8)), SignatureAlgorithm.HS256)
                .compact();
    }
}