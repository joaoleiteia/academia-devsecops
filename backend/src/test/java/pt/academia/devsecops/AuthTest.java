package pt.academia.devsecops;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:authtest",
    "app.auth.user=joao",
    "app.auth.password=segredo"
})
@AutoConfigureMockMvc
class AuthTest {

    @Autowired MockMvc mvc;

    private static String basic(String u, String p) {
        return "Basic " + Base64.getEncoder().encodeToString((u + ":" + p).getBytes(StandardCharsets.UTF_8));
    }

    @Test
    void withoutCredentialsIs401() throws Exception {
        mvc.perform(get("/api/curriculum"))
            .andExpect(status().isUnauthorized())
            .andExpect(header().exists("WWW-Authenticate"));
    }

    @Test
    void wrongPasswordIs401() throws Exception {
        mvc.perform(get("/api/progress").header("Authorization", basic("joao", "errada")))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void rightCredentialsPass() throws Exception {
        mvc.perform(get("/api/curriculum").header("Authorization", basic("joao", "segredo")))
            .andExpect(status().isOk());
    }

    @Test
    void healthIsOpen() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isOk());
    }
}
