package dev.xworkspace.server;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.Test;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(classes = ServerApplication.class, webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(HealthApiDownTest.DownConfiguration.class)
class HealthApiDownTest {
    @LocalServerPort int port;

    @TestConfiguration
    static class DownConfiguration {
        @Bean
        HealthIndicator forcedDown() {
            return () -> Health.down().build();
        }
    }

    @Test void apiHealthReturnsUnavailableWhenDown() throws Exception {
        try (var client = HttpClient.newHttpClient()) {
            var response = client.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/v1/health")).GET().build(), HttpResponse.BodyHandlers.ofString());
            assertThat(response.statusCode()).isEqualTo(503);
            assertThat(response.headers().firstValue("cache-control")).hasValue("no-store");
            assertThat(response.body()).isEqualTo("{\"status\":\"DOWN\"}");
        }
    }
}
