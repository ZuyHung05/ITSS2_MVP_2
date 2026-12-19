package com.hanare;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hanare.service.SlackClient;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import static org.junit.jupiter.api.Assertions.*;

class SlackClientTest {
    @Test void sendsJsonAndChecksSlackOkField() throws Exception {
        var server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        var calls=new AtomicInteger();
        server.createContext("/api",exchange -> {
            calls.incrementAndGet();
            String auth=exchange.getRequestHeaders().getFirst("Authorization");
            assertEquals("Bearer xoxb-test",auth);
            String body=new String(exchange.getRequestBody().readAllBytes(),StandardCharsets.UTF_8);
            assertTrue(body.contains("\"channel\":\"C12345678\""));
            int call=calls.get();
            byte[] response=(call==2?"{\"ok\":false,\"error\":\"channel_not_found\"}":"{\"ok\":true}")
                .getBytes(StandardCharsets.UTF_8);
            if(call==3)exchange.getResponseHeaders().set("Retry-After","1");
            exchange.sendResponseHeaders(call==3?429:200,response.length);
            exchange.getResponseBody().write(response);
            exchange.close();
        });
        server.start();
        try {
            var client=new SlackClient(new ObjectMapper());
            ReflectionTestUtils.setField(client,"url","http://127.0.0.1:"+server.getAddress().getPort()+"/api");
            ReflectionTestUtils.setField(client,"enabled",true);
            ReflectionTestUtils.setField(client,"token","xoxb-test");
            assertEquals("SENT",client.postMessage("C12345678","Demo").status());
            assertEquals(1,calls.get());
            var rejected=client.postMessage("C12345678","Demo");
            assertEquals("FAILED",rejected.status());
            assertEquals("channel_not_found",rejected.error());
            assertEquals("FAILED",client.postMessage("C12345678","Demo").status());
            assertEquals("SKIPPED",client.postMessage("C12345678","Demo").status());
            assertEquals(3,calls.get());
            ReflectionTestUtils.setField(client,"token","");
            assertEquals("SKIPPED",client.postMessage("C12345678","Demo").status());
            assertEquals(3,calls.get());
        } finally { server.stop(0); }
    }
}
