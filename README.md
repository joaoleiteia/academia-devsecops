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
docker run -p 8080:8080 -v academia-data:/app/data -e APP_USER=joao -e APP_PASSWORD=muda-isto academia-devsecops
```

### Palavra-passe

Com `APP_PASSWORD` definida, o site inteiro pede utilizador e palavra-passe (autenticação básica HTTP; utilizador = `APP_USER`, por omissão `admin`). Sem `APP_PASSWORD` fica aberto, o que só serve para desenvolvimento local. `/actuator/health` fica sempre aberto para o healthcheck.

### Railway

1. Em [railway.com](https://railway.com), entrar com o GitHub, **New Project → Deploy from GitHub repo** e escolher este repositório. O `railway.json` já diz para usar o `Dockerfile` e o healthcheck.
2. No serviço, **Variables**: `APP_USER` e `APP_PASSWORD` (uma palavra-passe forte).
3. Clicar com o botão direito no serviço → **Attach Volume**, com mount path `/app/data` (sem isto o progresso perde-se em cada deploy).
4. **Settings → Networking → Generate Domain** para ter um endereço `*.up.railway.app`.

Cada `git push` para `main` volta a publicar. Para usar Postgres em vez de H2, definir `DB_URL`, `DB_USER` e `DB_PASSWORD` e acrescentar o driver ao `pom.xml`.
