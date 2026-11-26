package pt.academia.devsecops;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.io.InputStream;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Service;

/** Carrega o conteúdo do curso (JSON em classpath:content) uma vez, no arranque. */
@Service
public class ContentService {

    private final ObjectMapper mapper;
    private final PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
    private final Map<String, JsonNode> lessons = new ConcurrentHashMap<>();
    private JsonNode curriculum;
    private JsonNode videos;
    private JsonNode library;

    public ContentService(ObjectMapper mapper) {
        this.mapper = mapper;
    }

    @PostConstruct
    void load() throws IOException {
        curriculum = read("content/curriculum.json");
        videos = read("content/videos.json");
        library = read("content/library.json");
        for (Resource r : resolver.getResources("classpath:content/lessons/*.json")) {
            String name = r.getFilename();
            if (name == null) continue;
            try (InputStream in = r.getInputStream()) {
                lessons.put(name.replace(".json", ""), mapper.readTree(in));
            }
        }
    }

    private JsonNode read(String path) throws IOException {
        try (InputStream in = resolver.getResource("classpath:" + path).getInputStream()) {
            return mapper.readTree(in);
        }
    }

    public JsonNode curriculum() { return curriculum; }
    public JsonNode videos() { return videos; }
    public JsonNode library() { return library; }
    public JsonNode lesson(String id) { return lessons.get(id); }
    public java.util.Set<String> lessonIds() { return lessons.keySet(); }
}
