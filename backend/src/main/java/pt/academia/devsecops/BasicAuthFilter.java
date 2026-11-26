package pt.academia.devsecops;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Protege o site inteiro com autenticação básica HTTP quando APP_PASSWORD está definida.
 * Sem APP_PASSWORD (desenvolvimento local) o site fica aberto.
 * O healthcheck (/actuator/health) fica sempre aberto para o alojamento.
 */
@Component
public class BasicAuthFilter extends OncePerRequestFilter {

    private final String user;
    private final String password;

    public BasicAuthFilter(@Value("${app.auth.user:admin}") String user,
                           @Value("${app.auth.password:}") String password) {
        this.user = user;
        this.password = password;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest req) {
        return password.isEmpty() || req.getRequestURI().equals("/actuator/health");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        if (authorized(req.getHeader("Authorization"))) {
            chain.doFilter(req, res);
            return;
        }
        res.setHeader("WWW-Authenticate", "Basic realm=\"Academia DevSecOps\", charset=\"UTF-8\"");
        res.sendError(HttpServletResponse.SC_UNAUTHORIZED);
    }

    private boolean authorized(String header) {
        if (header == null || !header.regionMatches(true, 0, "Basic ", 0, 6)) {
            return false;
        }
        String decoded;
        try {
            decoded = new String(Base64.getDecoder().decode(header.substring(6).trim()), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException e) {
            return false;
        }
        int sep = decoded.indexOf(':');
        if (sep < 0) {
            return false;
        }
        boolean userOk = constantTimeEquals(decoded.substring(0, sep), user);
        boolean passOk = constantTimeEquals(decoded.substring(sep + 1), password);
        return userOk & passOk;
    }

    private static boolean constantTimeEquals(String a, String b) {
        return MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }
}
