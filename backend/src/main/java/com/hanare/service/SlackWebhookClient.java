package com.hanare.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Component;

/** Sends a single webhook request without logging the destination or secret. */
@Component
public class SlackWebhookClient {
    public record Result(String status,String error,Integer httpCode) {}
    private final Environment environment;
    private final ObjectMapper json;
    private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
    public SlackWebhookClient(Environment environment,ObjectMapper json) { this.environment=environment;this.json=json; }
    public Result send(UUID workspace,String body) {
        String name="SLACK_WEBHOOK_"+workspace.toString().replace("-","").toUpperCase(java.util.Locale.ROOT);
        String webhook=environment.getProperty(name,"");
        if(webhook.isBlank()) return new Result("SKIPPED","WEBHOOK_NOT_CONFIGURED",null);
        try {
            URI uri=URI.create(webhook);
            boolean local=environment.acceptsProfiles(Profiles.of("dev","test"));
            if(uri.getHost()==null || uri.getUserInfo()!=null || uri.getFragment()!=null ||
                !("https".equalsIgnoreCase(uri.getScheme()) || local && "http".equalsIgnoreCase(uri.getScheme())))
                return new Result("FAILED","WEBHOOK_INVALID",null);
            var request=HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(5)).header("Content-Type","application/json")
              .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("text",body)))).build();
            int code=http.send(request,HttpResponse.BodyHandlers.discarding()).statusCode();
            if(code>=200 && code<300) return new Result("SENT",null,code);
            return new Result(code>=500?"UNKNOWN":"FAILED","HTTP_"+code,code);
        } catch(InterruptedException e) { Thread.currentThread().interrupt();return new Result("UNKNOWN","DELIVERY_OUTCOME_UNKNOWN",null); }
          catch(Exception e) { return new Result("UNKNOWN","DELIVERY_OUTCOME_UNKNOWN",null); }
    }
}
