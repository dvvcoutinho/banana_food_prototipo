package com.bananafood.demo.controller;

import com.bananafood.demo.model.Usuario;
import com.bananafood.demo.service.UsuarioService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

@ControllerAdvice
public class GlobalAuthAdvice {

    public static final String SESSION_USUARIO = "usuarioLogado";
    public static final String SESSION_CONVIDADO = "modoConvidado";
    public static final String COOKIE_UID = "bf_usuario_id";
    public static final String COOKIE_TOKEN = "bf_auth_token";
    public static final String COOKIE_USER_NOME = "bf_usuario_nome";
    public static final String COOKIE_CONVIDADO = "bf_modo_convidado";

    private final UsuarioService usuarioService;

    public GlobalAuthAdvice(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @ModelAttribute("usuarioLogado")
    public Usuario obterUsuarioLogado(HttpServletRequest request, HttpSession session) {
        Object sessUser = session.getAttribute(SESSION_USUARIO);
        if (sessUser instanceof Usuario u && u.getId() != null) {
            return u;
        }

        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }

        Long uid = null;
        String token = null;
        for (Cookie cookie : cookies) {
            if (COOKIE_UID.equals(cookie.getName())) {
                try {
                    uid = Long.parseLong(cookie.getValue());
                } catch (NumberFormatException ignored) {
                }
            } else if (COOKIE_TOKEN.equals(cookie.getName())) {
                token = cookie.getValue();
            }
        }

        if (uid != null && token != null) {
            Usuario validado = usuarioService.validarTokenCookie(uid, token);
            if (validado != null) {
                session.setAttribute(SESSION_USUARIO, validado);
                session.removeAttribute(SESSION_CONVIDADO);
                return validado;
            }
        }
        return null;
    }

    @ModelAttribute("modoConvidado")
    public boolean obterModoConvidado(HttpServletRequest request, HttpSession session) {
        if (session.getAttribute(SESSION_USUARIO) != null) {
            return false;
        }
        if (Boolean.TRUE.equals(session.getAttribute(SESSION_CONVIDADO))) {
            return true;
        }
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (COOKIE_CONVIDADO.equals(cookie.getName()) && "true".equalsIgnoreCase(cookie.getValue())) {
                    session.setAttribute(SESSION_CONVIDADO, true);
                    return true;
                }
            }
        }
        return false;
    }
}
