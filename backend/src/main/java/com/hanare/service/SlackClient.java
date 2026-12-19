package com.hanare.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class SlackClient {
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
    private final ObjectMapper json;
    @Value("${SLACK_BOT_TOKEN:}") private String token;
    @Value("${SLACK_ENABLED:false}") private boolean enabled;
    @Value("${slack.api-url:https://slack.com/api/chat.postMessage}") private String url;
    private volatile long limitedUntil;
    private final ConcurrentHashMap<String,AtomicLong> nextMessageAt=new ConcurrentHashMap<>();
    public SlackClient(ObjectMapper json) { this.json=json; }
    public boolean configured() { return enabled && token!=null && !token.isBlank(); }
    public Result postMessage(String channel,String text) {
        if (!configured()) return new Result("SKIPPED","SLACK_DISABLED");
        if(System.currentTimeMillis()<limitedUntil) return new Result("SKIPPED","RATE_LIMITED");
        try {
            long now=System.currentTimeMillis();
            long scheduled=nextMessageAt.computeIfAbsent(channel,ignored -> new AtomicLong())
                .updateAndGet(previous -> Math.max(now,previous)+1000);
            long delay=scheduled-now-1000;
            if(delay>0)Thread.sleep(delay);
            if(System.currentTimeMillis()<limitedUntil)return new Result("SKIPPED","RATE_LIMITED");
            String safe=text.replace("&","&amp;").replace("<","&lt;").replace(">","&gt;")
                .replace("@here","＠here")
                .replace("@channel","＠channel").replace("@everyone","＠everyone");
            var body=json.writeValueAsString(Map.of("channel",channel,"text",safe,"unfurl_links",false,"unfurl_media",false,"link_names",false));
            var request=HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(5))
                .header("Authorization","Bearer "+token).header("Content-Type","application/json; charset=utf-8")
                .POST(HttpRequest.BodyPublishers.ofString(body)).build();
            var response=http.send(request,HttpResponse.BodyHandlers.ofString());
            if(response.statusCode()==429) {
                long seconds;
                try { seconds=Long.parseLong(response.headers().firstValue("Retry-After").orElse("60")); }
                catch(NumberFormatException ex) { seconds=60; }
                limitedUntil=System.currentTimeMillis()+Math.max(1,Math.min(seconds,3600))*1000;
                return new Result("FAILED","RATE_LIMITED",Instant.ofEpochMilli(limitedUntil));
            }
            if(response.statusCode()>=500) return new Result("UNKNOWN","SLACK_SERVER_ERROR");
            if(response.statusCode()<200||response.statusCode()>=300) return new Result("FAILED","HTTP_"+response.statusCode());
            var result=json.readTree(response.body());
            if(result.path("ok").asBoolean(false)) return new Result("SENT",null);
            String error=result.path("error").asText("SLACK_ERROR");
            return new Result("FAILED",error.matches("[a-z_]{1,64}")?error:"SLACK_ERROR");
        } catch(InterruptedException ex) { Thread.currentThread().interrupt(); return new Result("UNKNOWN","DELIVERY_OUTCOME_UNKNOWN"); }
          catch(Exception ex) { return new Result("UNKNOWN","DELIVERY_OUTCOME_UNKNOWN"); }
    }
    public record Result(String status,String error,Instant retryAfterAt) {
        public Result(String status,String error) { this(status,error,null); }
    }
}
