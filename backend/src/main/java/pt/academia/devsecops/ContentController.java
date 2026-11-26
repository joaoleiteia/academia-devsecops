package pt.academia.devsecops;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.Set;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ContentController {

    private final ContentService content;

    public ContentController(ContentService content) {
        this.content = content;
    }

    @GetMapping("/curriculum")
    public JsonNode curriculum() { return content.curriculum(); }

    @GetMapping("/videos")
    public JsonNode videos() { return content.videos(); }

    @GetMapping("/library")
    public JsonNode library() { return content.library(); }

    /** Ids das aulas que já têm conteúdo (por exemplo "0-0"). */
    @GetMapping("/lessons")
    public Set<String> lessons() { return content.lessonIds(); }

    @GetMapping("/lessons/{id}")
    public ResponseEntity<JsonNode> lesson(@PathVariable String id) {
        JsonNode l = content.lesson(id);
        return l == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(l);
    }
}
