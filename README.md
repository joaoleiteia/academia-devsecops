# Academia DevSecOps

Plataforma de estudo DevSecOps (aulas, laboratórios, testes e projetos).

- `backend/`: Spring Boot 3 (Java 21). API REST, conteúdo do curso em `src/main/resources/content/` (JSON) e progresso guardado em H2 (um só utilizador, sem login).
- `frontend/`: Angular 18 (standalone components).
- `index.html`: versão anterior, num único ficheiro (GitHub Pages).

## API

| Método | Caminho | Descrição |
|---|---|---|
| GET | `/api/curriculum` | módulos, projetos e data de início |
| GET | `/api/lessons` | ids das aulas com conteúdo |
| GET | `/api/lessons/{id}` | conteúdo de uma aula (ex.: `0-0`) |
| GET | `/api/videos`, `/api/library` | vídeos e biblioteca |
| GET/PUT | `/api/progress` | estado de progresso (JSON) |

Para acrescentar uma aula: criar `backend/src/main/resources/content/lessons/<modulo>-<indice>.json` com a mesma estrutura de `0-0.json`.

## Desenvolvimento

```bash
# terminal 1
cd backend && mvn spring-boot:run          # http://localhost:8080
# terminal 2
cd frontend && npm install && npm start    # http://localhost:4200 (proxy para /api)
```

## Produção (Docker / Railway)

```bash
docker build -t academia-devsecops .
docker run -p 8080:8080 -v academia-data:/app/data academia-devsecops
```

No Railway: novo serviço a partir deste repositório (deteta o `Dockerfile`) e um volume montado em `/app/data`. Para usar Postgres, definir `DB_URL`, `DB_USER` e `DB_PASSWORD` e acrescentar o driver ao `pom.xml`.
