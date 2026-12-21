package com.hanare.service;

import java.util.UUID;
import com.hanare.security.DemoTokenPolicy;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import jakarta.annotation.PreDestroy;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Component
public class SlackBusinessEvents {
    private final SlackNotificationDelivery delivery;
    private final ExecutorService executor=new ThreadPoolExecutor(2,2,0,TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(100),new ThreadPoolExecutor.AbortPolicy());
    public SlackBusinessEvents(SlackNotificationDelivery delivery) { this.delivery=delivery; }
    @PreDestroy public void shutdown() { executor.shutdown(); }
    public void publish(UUID workspace,UUID recipient,String event,String identity,String body) {
        if(DemoTokenPolicy.WORKSPACE.equals(workspace) || !TransactionSynchronizationManager.isSynchronizationActive()) return;
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() {
                try { executor.execute(() -> delivery.personal(workspace,recipient,event,identity,body,"EVENT")); }
                catch(RuntimeException ignored) {}
            }
        });
    }
}
