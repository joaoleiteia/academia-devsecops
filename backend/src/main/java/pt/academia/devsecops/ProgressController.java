package pt.academia.devsecops;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private static final int MAX_BYTES = 900_000;

    private final ProgressRepository repo;

    public ProgressController(ProgressRepository repo) {
        this.repo = repo;
    }

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> get() {
        String json = repo.findById(ProgressState.SINGLE_ID).map(ProgressState::getJson).orElse("{}");
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(json);
    }

    @PutMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Void> put(@RequestBody JsonNode body) {
        if (body == null || !body.isObject()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O progresso tem de ser um objeto JSON");
        }
        String json = body.toString();
        if (json.length() > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Progresso demasiado grande");
        }
        ProgressState s = repo.findById(ProgressState.SINGLE_ID).orElseGet(() -> new ProgressState(json));
        s.setJson(json);
        repo.save(s);
        return ResponseEntity.noContent().build();
    }
}
