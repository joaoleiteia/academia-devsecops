# 1) Angular
FROM node:22-alpine AS web
WORKDIR /web
COPY frontend/package.json ./
RUN npm install --no-audit --no-fund
COPY frontend/ ./
RUN npx ng build --configuration production

# 2) Spring Boot (com o Angular dentro de static/)
FROM maven:3.9-eclipse-temurin-21 AS api
WORKDIR /api
COPY backend/pom.xml ./
RUN mvn -q -B dependency:go-offline
COPY backend/src ./src
COPY --from=web /web/dist/academia/browser ./src/main/resources/static
RUN mvn -q -B package

# 3) Runtime
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=api /api/target/devsecops-1.0.0.jar app.jar
# Montar um volume em /app/data para o progresso sobreviver a redeploys
VOLUME /app/data
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
