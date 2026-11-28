package com.bananafood.demo.controller;

import com.bananafood.demo.model.Usuario;
import com.bananafood.demo.service.UsuarioService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Controller
public class UsuarioController {

    private static final int COOKIE_MAX_AGE_7_DIAS = 7 * 24 * 60 * 60;

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping({"/login-cadastro", "/login", "/cadastro"})
    public String loginCadastro(Model model) {
        if (!model.containsAttribute("usuario")) {
            model.addAttribute("usuario", new Usuario());
        }
        return "login-cadastro";
    }

    @PostMapping("/cadastrar-usuario")
    public String cadastrar(
            @Valid Usuario usuario,
            BindingResult result,
            HttpSession session,
            HttpServletResponse response,
            RedirectAttributes redirectAttributes) {
        if (!result.hasFieldErrors("email") && usuarioService.emailJaCadastrado(usuario.getEmail())) {
            result.rejectValue("email", "email.duplicado", "Este e-mail já está cadastrado");
        }

        if (result.hasErrors()) {
            return "login-cadastro";
        }

        Usuario usuarioSalvo = usuarioService.cadastrar(usuario);
        autenticarNaSessaoECookies(usuarioSalvo, true, session, response);

        redirectAttributes.addFlashAttribute("sucesso",
                "Conta criada com sucesso! Bem-vindo(a), " + usuarioSalvo.getNome() + " — você já está conectado(a).");
        return "redirect:/menu";
    }

    @PostMapping("/login")
    public String login(
            @RequestParam("email") String email,
            @RequestParam("senha") String senha,
            @RequestParam(name = "lembrar", defaultValue = "false") boolean lembrar,
            HttpSession session,
            HttpServletResponse response,
            RedirectAttributes redirectAttributes) {
        Usuario usuario = usuarioService.autenticarUsuario(email, senha);
        if (usuario == null) {
            redirectAttributes.addFlashAttribute("erro",
                    "E-mail ou senha incorretos. Verifique seus dados ou continue como convidado.");
            return "redirect:/login-cadastro?aba=login";
        }

        autenticarNaSessaoECookies(usuario, lembrar, session, response);
        redirectAttributes.addFlashAttribute("sucesso",
                "Login realizado com sucesso! Bem-vindo(a) de volta, " + usuario.getNome() + "!");
        return "redirect:/menu";
    }

    @PostMapping("/continuar-convidado")
    public String continuarComoConvidadoPost(
            HttpSession session,
            HttpServletResponse response,
            RedirectAttributes redirectAttributes) {
        ativarModoConvidado(session, response);
        redirectAttributes.addFlashAttribute("sucesso",
                "Você está navegando como Convidado. Faça login a qualquer momento para vincular suas ações à sua conta!");
        return "redirect:/menu";
    }

    @GetMapping("/continuar-convidado")
    public String continuarComoConvidadoGet(
            HttpSession session,
            HttpServletResponse response,
            RedirectAttributes redirectAttributes) {
        return continuarComoConvidadoPost(session, response, redirectAttributes);
    }

    @PostMapping("/logout")
    public String logoutPost(
            HttpSession session,
            HttpServletResponse response,
            RedirectAttributes redirectAttributes) {
        encerrarSessaoECookies(session, response);
        redirectAttributes.addFlashAttribute("sucesso", "Você saiu da sua conta com segurança.");
        return "redirect:/login-cadastro?aba=login";
    }

    @GetMapping("/logout")
    public String logoutGet(
            HttpSession session,
            HttpServletResponse response,
            RedirectAttributes redirectAttributes) {
        return logoutPost(session, response, redirectAttributes);
    }

    private void autenticarNaSessaoECookies(
            Usuario usuario,
            boolean lembrarNoNavegador,
            HttpSession session,
            HttpServletResponse response) {
        session.setAttribute(GlobalAuthAdvice.SESSION_USUARIO, usuario);
        session.removeAttribute(GlobalAuthAdvice.SESSION_CONVIDADO);

        int maxAge = lembrarNoNavegador ? COOKIE_MAX_AGE_7_DIAS : -1;

        Cookie cookieUid = new Cookie(GlobalAuthAdvice.COOKIE_UID, String.valueOf(usuario.getId()));
        cookieUid.setHttpOnly(true);
        cookieUid.setPath("/");
        cookieUid.setMaxAge(maxAge);
        response.addCookie(cookieUid);

        Cookie cookieToken = new Cookie(GlobalAuthAdvice.COOKIE_TOKEN, usuarioService.gerarTokenCookie(usuario));
        cookieToken.setHttpOnly(true);
        cookieToken.setPath("/");
        cookieToken.setMaxAge(maxAge);
        response.addCookie(cookieToken);

        String nomeCodificado = URLEncoder.encode(usuario.getNome(), StandardCharsets.UTF_8);
        Cookie cookieNome = new Cookie(GlobalAuthAdvice.COOKIE_USER_NOME, nomeCodificado);
        cookieNome.setHttpOnly(false);
        cookieNome.setPath("/");
        cookieNome.setMaxAge(maxAge);
        response.addCookie(cookieNome);

        removerCookie(response, GlobalAuthAdvice.COOKIE_CONVIDADO);
    }

    private void ativarModoConvidado(HttpSession session, HttpServletResponse response) {
        session.removeAttribute(GlobalAuthAdvice.SESSION_USUARIO);
        session.setAttribute(GlobalAuthAdvice.SESSION_CONVIDADO, true);

        removerCookie(response, GlobalAuthAdvice.COOKIE_UID);
        removerCookie(response, GlobalAuthAdvice.COOKIE_TOKEN);
        removerCookie(response, GlobalAuthAdvice.COOKIE_USER_NOME);

        Cookie cookieConvidado = new Cookie(GlobalAuthAdvice.COOKIE_CONVIDADO, "true");
        cookieConvidado.setHttpOnly(false);
        cookieConvidado.setPath("/");
        cookieConvidado.setMaxAge(COOKIE_MAX_AGE_7_DIAS);
        response.addCookie(cookieConvidado);
    }

    private void encerrarSessaoECookies(HttpSession session, HttpServletResponse response) {
        session.invalidate();
        removerCookie(response, GlobalAuthAdvice.COOKIE_UID);
        removerCookie(response, GlobalAuthAdvice.COOKIE_TOKEN);
        removerCookie(response, GlobalAuthAdvice.COOKIE_USER_NOME);
        removerCookie(response, GlobalAuthAdvice.COOKIE_CONVIDADO);
    }

    private void removerCookie(HttpServletResponse response, String nome) {
        Cookie cookie = new Cookie(nome, "");
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }
}
