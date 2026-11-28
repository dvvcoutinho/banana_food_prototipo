package com.bananafood.demo.service;

import com.bananafood.demo.model.Usuario;
import com.bananafood.demo.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;

@Service
public class UsuarioService {

    private static final String HASH_PREFIX = "sha256$";
    private static final String PASSWORD_SALT = "BananaFood#AuthSalt2026!";
    private static final String COOKIE_SECRET = "BananaFood#CookieTokenSecret2026!";

    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Usuario buscarPorId(Long id) {
        if (id == null) {
            return null;
        }
        return usuarioRepository.findById(id).orElse(null);
    }

    public boolean emailJaCadastrado(String email) {
        if (email == null) {
            return false;
        }
        return usuarioRepository.existsByEmail(email.trim().toLowerCase())
                || usuarioRepository.existsByEmail(email.trim());
    }

    public Usuario cadastrar(Usuario usuario) {
        if (usuario.getEmail() != null) {
            usuario.setEmail(usuario.getEmail().trim().toLowerCase());
        }
        if (usuario.getNome() != null) {
            usuario.setNome(usuario.getNome().trim());
        }
        if (usuario.getSenha() != null && !usuario.getSenha().startsWith(HASH_PREFIX)) {
            usuario.setSenha(gerarHashSenha(usuario.getSenha()));
        }
        return usuarioRepository.save(usuario);
    }

    public Usuario atualizar(Long id, Usuario dadosAtualizados) {
        Usuario usuarioExistente = buscarPorId(id);
        if (usuarioExistente == null) {
            return null;
        }
        usuarioExistente.setNome(dadosAtualizados.getNome());
        usuarioExistente.setEmail(dadosAtualizados.getEmail());
        String novaSenha = dadosAtualizados.getSenha();
        if (novaSenha != null && !novaSenha.startsWith(HASH_PREFIX)) {
            novaSenha = gerarHashSenha(novaSenha);
        }
        usuarioExistente.setSenha(novaSenha);
        return usuarioRepository.save(usuarioExistente);
    }

    public boolean excluir(Long id) {
        if (buscarPorId(id) == null) {
            return false;
        }
        usuarioRepository.deleteById(id);
        return true;
    }

    public Usuario autenticarUsuario(String email, String senha) {
        if (email == null || senha == null || email.isBlank() || senha.isBlank()) {
            return null;
        }
        String emailLimpo = email.trim();
        Usuario usuario = usuarioRepository.findByEmail(emailLimpo.toLowerCase())
                .orElseGet(() -> usuarioRepository.findByEmail(emailLimpo).orElse(null));
        if (usuario == null || usuario.getSenha() == null) {
            return null;
        }

        String senhaSalva = usuario.getSenha();
        if (senhaSalva.startsWith(HASH_PREFIX)) {
            String hashInformado = gerarHashSenha(senha);
            if (MessageDigest.isEqual(
                    senhaSalva.getBytes(StandardCharsets.UTF_8),
                    hashInformado.getBytes(StandardCharsets.UTF_8))) {
                return usuario;
            }
            return null;
        }

        if (senha.equals(senhaSalva)) {
            usuario.setSenha(gerarHashSenha(senha));
            return usuarioRepository.save(usuario);
        }
        return null;
    }

    public boolean autenticar(String email, String senha) {
        return autenticarUsuario(email, senha) != null;
    }

    public String gerarHashSenha(String senhaPura) {
        return HASH_PREFIX + sha256Hex(PASSWORD_SALT + ":" + senhaPura);
    }

    public String gerarTokenCookie(Usuario usuario) {
        if (usuario == null || usuario.getId() == null) {
            return "";
        }
        String payload = usuario.getId() + ":" + usuario.getEmail() + ":" + usuario.getSenha() + ":" + COOKIE_SECRET;
        return sha256Hex(payload);
    }

    public Usuario validarTokenCookie(Long usuarioId, String token) {
        if (usuarioId == null || token == null || token.isBlank()) {
            return null;
        }
        Usuario usuario = buscarPorId(usuarioId);
        if (usuario == null) {
            return null;
        }
        String tokenEsperado = gerarTokenCookie(usuario);
        boolean valido = MessageDigest.isEqual(
                tokenEsperado.getBytes(StandardCharsets.UTF_8),
                token.getBytes(StandardCharsets.UTF_8));
        return valido ? usuario : null;
    }

    private String sha256Hex(String valor) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(valor.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Algoritmo SHA-256 não disponível", e);
        }
    }
}
