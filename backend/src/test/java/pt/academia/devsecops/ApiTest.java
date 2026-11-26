package pt.academia.devsecops;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:test")
@AutoConfigureMockMvc
class ApiTest {

    @Autowired MockMvc mvc;

    @Test
    void curriculumHas11Modules() throws Exception {
        mvc.perform(get("/api/curriculum"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.modules.length()").value(11));
    }

    @Test
    void lessonExistsAndUnknownIs404() throws Exception {
        mvc.perform(get("/api/lessons/0-0")).andExpect(status().isOk()).andExpect(jsonPath("$.quiz.length()").value(10));
        mvc.perform(get("/api/lessons/9-9")).andExpect(status().isNotFound());
    }

    @Test
    void progressRoundTrip() throws Exception {
        mvc.perform(put("/api/progress").contentType(MediaType.APPLICATION_JSON).content("{\"done\":{\"0-0\":1}}"))
            .andExpect(status().isNoContent());
        mvc.perform(get("/api/progress")).andExpect(status().isOk()).andExpect(jsonPath("$.done['0-0']").value(1));
    }
}
