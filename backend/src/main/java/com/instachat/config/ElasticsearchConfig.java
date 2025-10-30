package com.instachat.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.elasticsearch.client.ClientConfiguration;
import org.springframework.data.elasticsearch.client.elc.ElasticsearchConfiguration;
import org.springframework.data.elasticsearch.repository.config.EnableElasticsearchRepositories;
import javax.net.ssl.*;
import java.security.SecureRandom;
import java.security.cert.X509Certificate;

@Configuration
@ConditionalOnProperty(name = "spring.data.elasticsearch.repositories.enabled", havingValue = "true")
@EnableElasticsearchRepositories(basePackages = "com.instachat.repository")
public class ElasticsearchConfig extends ElasticsearchConfiguration {

    @Value("${spring.elasticsearch.uris:localhost:9200}")
    private String elasticsearchUri;

    @Value("${spring.elasticsearch.username:}")
    private String username;

    @Value("${spring.elasticsearch.password:}")
    private String password;

    @Override
    public ClientConfiguration clientConfiguration() {
        String uris = elasticsearchUri == null ? "localhost:9200" : elasticsearchUri;
        boolean useSsl = uris.startsWith("https://");
        String normalized = normalizeUris(uris);

        var builder = ClientConfiguration.builder()
                .connectedTo(normalized);

        if (useSsl) {
            try {
                SSLContext sslContext = trustAllSslContext();
                HostnameVerifier permissiveVerifier = (hostname, session) -> true;
                builder.usingSsl(sslContext, permissiveVerifier);
            } catch (Exception e) {
                builder.usingSsl();
            }
        }

        // Add authentication if username and password are provided
        if (username != null && !username.isEmpty() && password != null && !password.isEmpty()) {
            builder.withBasicAuth(username, password);
        }

        return builder.build();
    }

    private String normalizeUris(String raw) {
        String[] parts = raw.split(",");
        for (int i = 0; i < parts.length; i++) {
            String p = parts[i].trim();
            if (p.startsWith("http://")) {
                p = p.substring("http://".length());
            } else if (p.startsWith("https://")) {
                p = p.substring("https://".length());
            }
            // remove trailing slash/path if any
            int slash = p.indexOf('/');
            if (slash > -1) {
                p = p.substring(0, slash);
            }
            parts[i] = p;
        }
        return String.join(",", parts);
    }

    private SSLContext trustAllSslContext() throws Exception {
        TrustManager[] trustAllCerts = new TrustManager[]{
                new X509TrustManager() {
                    public void checkClientTrusted(X509Certificate[] chain, String authType) {}
                    public void checkServerTrusted(X509Certificate[] chain, String authType) {}
                    public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
                }
        };
        SSLContext sc = SSLContext.getInstance("TLS");
        sc.init(null, trustAllCerts, new SecureRandom());
        return sc;
    }
}
